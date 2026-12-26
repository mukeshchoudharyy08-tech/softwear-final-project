const { AppError } = require('../../middleware/errorHandler');
const { VALID_PAGE_STATUSES, VALID_TRANSITIONS, config } = require('../../config/env');

/**
 * Evaluates a page's last_updated_at date against the configurable outdated threshold T.
 * Supports Boundary Value Analysis (T-1, T, T+1) and Equivalence Partitioning
 * (Valid Recent, Valid Outdated, Missing, Invalid).
 */
function evaluatePageDate(dateInput, thresholdDays = 365, referenceDate = new Date()) {
  if (dateInput === null || dateInput === undefined || String(dateInput).trim() === '') {
    return {
      normalizedDate: null,
      dateStatus: 'MISSING',
      ageDays: null,
      isOutdated: null,
      partition: 'MISSING_DATE',
    };
  }

  const raw = String(dateInput).trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!isoMatch) {
    return {
      normalizedDate: null,
      dateStatus: 'INVALID',
      ageDays: null,
      isOutdated: null,
      partition: 'INVALID_DATE',
    };
  }

  const year = Number(isoMatch[1]);
  const month = Number(isoMatch[2]);
  const day = Number(isoMatch[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  // Verify calendar validity (rejects e.g. 2026-02-30 or month 13)
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return {
      normalizedDate: null,
      dateStatus: 'INVALID',
      ageDays: null,
      isOutdated: null,
      partition: 'INVALID_DATE',
    };
  }

  const refUtcMidnight = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  );
  const ageDays = Math.floor((refUtcMidnight - parsed.getTime()) / 86400000);

  // Future dates are treated as invalid timestamps
  if (ageDays < 0) {
    return {
      normalizedDate: null,
      dateStatus: 'INVALID',
      ageDays: null,
      isOutdated: null,
      partition: 'INVALID_DATE',
    };
  }

  const isOutdated = ageDays >= thresholdDays;
  return {
    normalizedDate: raw,
    dateStatus: 'VALID',
    ageDays,
    isOutdated,
    partition: isOutdated ? 'VALID_OUTDATED' : 'VALID_RECENT',
  };
}

class PageService {
  constructor(db, auditService) {
    this.db = db;
    this.auditService = auditService;
  }

  getOutdatedThresholdDays() {
    const row = this.db
      .prepare("SELECT value FROM project_settings WHERE key = 'outdated_age_threshold_days'")
      .get();
    const parsed = row ? Number(row.value) : config.defaultOutdatedAgeDays;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : config.defaultOutdatedAgeDays;
  }

  searchPages({
    search = '',
    status = '',
    teamId = '',
    ownerId = '',
    category = '',
    ageFilter = '',
    dataSource = '',
    isCritical = '',
    limit = 50,
    offset = 0,
  } = {}) {
    const threshold = this.getOutdatedThresholdDays();
    const cutoffDate = new Date(Date.now() - threshold * 86400000).toISOString().slice(0, 10);

    const clauses = [];
    const params = [];

    if (search && search.trim()) {
      const q = `%${search.trim()}%`;
      clauses.push('(p.title LIKE ? OR p.content LIKE ? OR p.old_url LIKE ? OR p.external_page_id LIKE ? OR p.tags_json LIKE ?)');
      params.push(q, q, q, q, q);
    }
    if (status) {
      clauses.push('p.status = ?');
      params.push(status);
    }
    if (teamId) {
      clauses.push('p.team_id = ?');
      params.push(Number(teamId));
    }
    if (ownerId) {
      if (ownerId === 'UNASSIGNED') {
        clauses.push('p.owner_id IS NULL');
      } else {
        clauses.push('p.owner_id = ?');
        params.push(Number(ownerId));
      }
    }
    if (category) {
      clauses.push('p.category = ?');
      params.push(category);
    }
    if (dataSource) {
      clauses.push('p.data_source = ?');
      params.push(dataSource);
    }
    if (isCritical === 'true' || isCritical === '1') {
      clauses.push('p.is_critical = 1');
    }
    if (ageFilter === 'outdated') {
      clauses.push("p.date_status = 'VALID' AND p.last_updated_at <= ?");
      params.push(cutoffDate);
    } else if (ageFilter === 'recent') {
      clauses.push("p.date_status = 'VALID' AND p.last_updated_at > ?");
      params.push(cutoffDate);
    } else if (ageFilter === 'missing') {
      clauses.push("p.date_status = 'MISSING'");
    } else if (ageFilter === 'invalid') {
      clauses.push("p.date_status = 'INVALID'");
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const t0 = Date.now();

    const rows = this.db
      .prepare(`
        SELECT p.*,
               t.code AS team_code, t.name AS team_name,
               o.full_name AS owner_name, o.email AS owner_email,
               b.full_name AS backup_owner_name
        FROM wiki_pages p
        LEFT JOIN engineering_teams t ON t.id = p.team_id
        LEFT JOIN users o ON o.id = p.owner_id
        LEFT JOIN users b ON b.id = p.backup_owner_id
        ${where}
        ORDER BY p.is_critical DESC, p.id DESC
        LIMIT ? OFFSET ?
      `)
      .all(...params, Number(limit), Number(offset));

    const total = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM wiki_pages p ${where}`)
      .get(...params).cnt;

    const queryMs = Date.now() - t0;
    const now = new Date();

    const items = rows.map((row) => {
      const dateEval = evaluatePageDate(row.last_updated_at, threshold, now);
      return {
        ...row,
        tags: safeJson(row.tags_json, []),
        attachments: safeJson(row.attachments_json, []),
        age_days: dateEval.ageDays,
        is_outdated: row.date_status === 'VALID' ? dateEval.isOutdated : null,
      };
    });

    return {
      items,
      total,
      thresholdDays: threshold,
      queryMs,
    };
  }

  getPageById(id) {
    const threshold = this.getOutdatedThresholdDays();
    const page = this.db
      .prepare(`
        SELECT p.*,
               t.code AS team_code, t.name AS team_name,
               o.full_name AS owner_name, o.email AS owner_email,
               b.full_name AS backup_owner_name, b.email AS backup_owner_email
        FROM wiki_pages p
        LEFT JOIN engineering_teams t ON t.id = p.team_id
        LEFT JOIN users o ON o.id = p.owner_id
        LEFT JOIN users b ON b.id = p.backup_owner_id
        WHERE p.id = ?
      `)
      .get(id);

    if (!page) throw new AppError(404, 'Wiki page not found.');

    const reviews = this.db
      .prepare(`
        SELECT r.*, u.full_name AS reviewer_name, u.email AS reviewer_email
        FROM reviews r
        LEFT JOIN users u ON u.id = r.reviewer_id
        WHERE r.page_id = ?
        ORDER BY r.id DESC
      `)
      .all(id);

    const decisions = this.db
      .prepare(`
        SELECT td.*, tr.rule_code, tr.name AS rule_name,
               d.full_name AS decided_by_name, a.full_name AS approved_by_name
        FROM triage_decisions td
        LEFT JOIN triage_rules tr ON tr.id = td.rule_id
        LEFT JOIN users d ON d.id = td.decided_by
        LEFT JOIN users a ON a.id = td.approved_by
        WHERE td.page_id = ?
        ORDER BY td.id DESC
      `)
      .all(id);

    const migrationJobs = this.db
      .prepare('SELECT * FROM migration_jobs WHERE page_id = ? ORDER BY id DESC')
      .all(id);

    const links = this.db
      .prepare(`
        SELECT l.*, tp.title AS target_title, tp.status AS target_status, tp.new_url AS target_new_url
        FROM link_records l
        LEFT JOIN wiki_pages tp ON tp.id = l.target_page_id
        WHERE l.source_page_id = ?
        ORDER BY l.id ASC
      `)
      .all(id);

    const ownershipHistory = this.db
      .prepare(`
        SELECT h.*, o.full_name AS owner_name, b.full_name AS backup_owner_name, t.name AS team_name
        FROM page_ownership_history h
        LEFT JOIN users o ON o.id = h.owner_id
        LEFT JOIN users b ON b.id = h.backup_owner_id
        LEFT JOIN engineering_teams t ON t.id = h.team_id
        WHERE h.page_id = ?
        ORDER BY h.id DESC
      `)
      .all(id);

    const dateEval = evaluatePageDate(page.last_updated_at, threshold, new Date());

    return {
      ...page,
      tags: safeJson(page.tags_json, []),
      attachments: safeJson(page.attachments_json, []),
      age_days: dateEval.ageDays,
      is_outdated: page.date_status === 'VALID' ? dateEval.isOutdated : null,
      thresholdDays: threshold,
      reviews,
      decisions,
      migrationJobs,
      links,
      ownershipHistory,
    };
  }

  updatePageMetadata(id, payload, actor) {
    const existing = this.db.prepare('SELECT * FROM wiki_pages WHERE id = ?').get(id);
    if (!existing) throw new AppError(404, 'Wiki page not found.');

    const title = payload.title !== undefined ? String(payload.title).trim() : existing.title;
    if (!title) throw new AppError(400, 'Page title cannot be empty.');

    const content = payload.content !== undefined ? String(payload.content) : existing.content;
    const category = payload.category !== undefined ? String(payload.category).trim() : existing.category;
    const tagsJson =
      payload.tags !== undefined ? JSON.stringify(Array.isArray(payload.tags) ? payload.tags : []) : existing.tags_json;
    const isCritical = payload.isCritical !== undefined ? (payload.isCritical ? 1 : 0) : existing.is_critical;
    const nextReviewDue = payload.nextReviewDueAt !== undefined ? payload.nextReviewDueAt : existing.next_review_due_at;

    let lastUpdatedAt = existing.last_updated_at;
    let dateStatus = existing.date_status;
    if (payload.lastUpdatedAt !== undefined) {
      const dateEval = evaluatePageDate(payload.lastUpdatedAt, this.getOutdatedThresholdDays());
      lastUpdatedAt = dateEval.normalizedDate;
      dateStatus = dateEval.dateStatus;
    }

    this.db
      .prepare(`
        UPDATE wiki_pages
        SET title = ?, content = ?, category = ?, tags_json = ?, is_critical = ?,
            last_updated_at = ?, date_status = ?, next_review_due_at = ?, updated_at = datetime('now')
        WHERE id = ?
      `)
      .run(title, content, category, tagsJson, isCritical, lastUpdatedAt, dateStatus, nextReviewDue, id);

    this.auditService.record({
      actor,
      module: 'PAGES',
      action: 'UPDATE_PAGE_METADATA',
      entityType: 'wiki_pages',
      entityId: id,
      details: { title, category, isCritical, dateStatus },
    });

    return this.getPageById(id);
  }

  transitionStatus(id, targetStatus, actor, reason = '') {
    if (!VALID_PAGE_STATUSES.includes(targetStatus)) {
      throw new AppError(400, `Invalid target status: ${targetStatus}`);
    }
    const existing = this.db.prepare('SELECT * FROM wiki_pages WHERE id = ?').get(id);
    if (!existing) throw new AppError(404, 'Wiki page not found.');

    if (existing.status === targetStatus) return existing;
    const allowed = VALID_TRANSITIONS[existing.status] || [];
    if (!allowed.includes(targetStatus)) {
      throw new AppError(
        409,
        `Invalid state transition from '${existing.status}' to '${targetStatus}'. Allowed: ${allowed.join(', ') || 'none'}.`
      );
    }

    this.db
      .prepare("UPDATE wiki_pages SET status = ?, updated_at = datetime('now') WHERE id = ?")
      .run(targetStatus, id);

    this.auditService.record({
      actor,
      module: 'PAGES',
      action: 'STATE_TRANSITION',
      entityType: 'wiki_pages',
      entityId: id,
      details: { from: existing.status, to: targetStatus, reason },
    });

    return this.db.prepare('SELECT * FROM wiki_pages WHERE id = ?').get(id);
  }

  getCategories() {
    return this.db
      .prepare('SELECT DISTINCT category FROM wiki_pages ORDER BY category ASC')
      .all()
      .map((r) => r.category);
  }
}

function safeJson(str, fallback) {
  try {
    return JSON.parse(str);
  } catch (_) {
    return fallback;
  }
}

module.exports = { PageService, evaluatePageDate };
