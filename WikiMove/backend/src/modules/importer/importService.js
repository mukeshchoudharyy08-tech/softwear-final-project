const { AppError } = require('../../middleware/errorHandler');
const { withTransaction } = require('../../db/database');
const { evaluatePageDate } = require('../pages/pageService');
const { config } = require('../../config/env');

/**
 * RFC-4180 compliant lightweight CSV parser handling quoted fields, commas, and newlines.
 */
function parseCsv(csvText) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const text = String(csvText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell !== '')) rows.push(row);
  }
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  return rows.slice(1).map((cols) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] !== undefined ? cols[idx] : '';
    });
    return obj;
  });
}

function extractInternalLinks(content, oldBaseUrl) {
  if (!content) return [];
  const matches = new Set();
  const urlRegex = /https?:\/\/[^\s"'<>)]+|\/wiki\/[^\s"'<>)]+/gi;
  let m;
  while ((m = urlRegex.exec(content)) !== null) {
    const url = m[0].replace(/[.,;]+$/, '');
    if (url.startsWith(oldBaseUrl) || url.startsWith('/wiki/')) {
      matches.add(url);
    }
  }
  return Array.from(matches);
}

class ImportService {
  constructor(db, auditService) {
    this.db = db;
    this.auditService = auditService;
  }

  importRecords({ format, filename = 'manual_import', payload }, actor) {
    const fmt = String(format || '').toUpperCase();
    if (!['CSV', 'JSON'].includes(fmt)) {
      throw new AppError(400, "format must be 'CSV' or 'JSON'.");
    }

    let records = [];
    if (fmt === 'CSV') {
      if (typeof payload !== 'string') {
        throw new AppError(400, 'CSV import payload must be a CSV text string.');
      }
      records = parseCsv(payload);
    } else {
      if (typeof payload === 'string') {
        try {
          records = JSON.parse(payload);
        } catch (err) {
          throw new AppError(400, `Invalid JSON import payload: ${err.message}`);
        }
      } else if (Array.isArray(payload)) {
        records = payload;
      } else if (payload && Array.isArray(payload.pages)) {
        records = payload.pages;
      } else {
        throw new AppError(400, 'JSON import payload must be an array of page objects or { pages: [...] }.');
      }
    }

    if (!Array.isArray(records) || records.length === 0) {
      throw new AppError(400, 'No valid page records found in import payload.');
    }

    const dataSource = fmt === 'CSV' ? 'IMPORTED_CSV' : 'IMPORTED_JSON';
    const thresholdRow = this.db
      .prepare("SELECT value FROM project_settings WHERE key = 'outdated_age_threshold_days'")
      .get();
    const threshold = thresholdRow ? Number(thresholdRow.value) : config.defaultOutdatedAgeDays;

    const teams = this.db.prepare('SELECT id, code, name FROM engineering_teams').all();
    const teamLookup = new Map();
    for (const t of teams) {
      teamLookup.set(t.code.toLowerCase(), t.id);
      teamLookup.set(t.name.toLowerCase(), t.id);
    }

    const users = this.db.prepare('SELECT id, email FROM users').all();
    const userLookup = new Map(users.map((u) => [u.email.toLowerCase(), u.id]));

    const errors = [];
    let importedCount = 0;

    const batchId = withTransaction(this.db, () => {
      const batchRes = this.db
        .prepare(`
          INSERT INTO import_batches (source_format, data_source, filename, total_records, imported_count, failed_count, imported_by)
          VALUES (?, ?, ?, ?, 0, 0, ?)
        `)
        .run(fmt, dataSource, filename, records.length, actor ? actor.id : null);
      const bId = Number(batchRes.lastInsertRowid);

      const insertPage = this.db.prepare(`
        INSERT INTO wiki_pages (
          external_page_id, title, content, old_url, last_updated_at, date_status,
          team_id, owner_id, category, tags_json, attachments_json, status,
          data_source, import_batch_id, is_critical, monthly_views
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const insertLink = this.db.prepare(`
        INSERT INTO link_records (source_page_id, raw_href, target_page_id, status, mapped_new_url)
        VALUES (?, ?, ?, ?, ?)
      `);

      records.forEach((raw, idx) => {
        const title = String(raw.title || '').trim();
        const oldUrl = String(raw.old_url || raw.url || '').trim();
        if (!title || !oldUrl) {
          errors.push({ row: idx + 1, reason: 'Missing required title or old_url/url.' });
          return;
        }

        const extId =
          String(raw.external_page_id || raw.id || '').trim() ||
          `IMP-${bId}-${String(idx + 1).padStart(4, '0')}`;

        const dup = this.db
          .prepare('SELECT id FROM wiki_pages WHERE external_page_id = ? OR old_url = ?')
          .get(extId, oldUrl);
        if (dup) {
          errors.push({ row: idx + 1, external_page_id: extId, reason: 'Duplicate external_page_id or old_url.' });
          return;
        }

        const dateVal = raw.last_updated_at ?? raw.lastUpdatedAt ?? raw.last_updated ?? null;
        const dateEval = evaluatePageDate(dateVal, threshold);

        const teamKey = String(raw.team_code || raw.team || '').trim().toLowerCase();
        const teamId = teamLookup.get(teamKey) || null;
        const ownerEmail = String(raw.owner_email || raw.owner || '').trim().toLowerCase();
        const ownerId = userLookup.get(ownerEmail) || null;

        const tagsArr = Array.isArray(raw.tags)
          ? raw.tags
          : String(raw.tags || '')
              .split(/[;|,]/)
              .map((s) => s.trim())
              .filter(Boolean);

        const attachArr = Array.isArray(raw.attachments)
          ? raw.attachments
          : String(raw.attachments || '')
              .split(/[;|,]/)
              .map((s) => s.trim())
              .filter(Boolean);

        const initialStatus = teamId ? 'Pending Review' : 'Imported';
        const isCritical = raw.is_critical === true || raw.is_critical === 'true' || raw.is_critical === 1 ? 1 : 0;
        const monthlyViews = Number(raw.monthly_views || 0) || 0;
        const content = String(raw.content || '');
        const category = String(raw.category || 'General').trim() || 'General';

        const res = insertPage.run(
          extId,
          title,
          content,
          oldUrl,
          dateEval.normalizedDate,
          dateEval.dateStatus,
          teamId,
          ownerId,
          category,
          JSON.stringify(tagsArr),
          JSON.stringify(attachArr),
          initialStatus,
          dataSource,
          bId,
          isCritical,
          monthlyViews
        );
        const pageId = Number(res.lastInsertRowid);
        importedCount++;

        if (ownerId || teamId) {
          this.db
            .prepare(`
              INSERT INTO page_ownership_history (page_id, owner_id, team_id, assigned_by, reason)
              VALUES (?, ?, ?, ?, ?)
            `)
            .run(pageId, ownerId, teamId, actor ? actor.id : null, `Imported via ${fmt}`);
        }

        const links = extractInternalLinks(content, config.oldPlatformBaseUrl);
        for (const href of links) {
          const target = this.db.prepare('SELECT id, new_url, status FROM wiki_pages WHERE old_url = ?').get(href);
          let linkStatus = 'BROKEN';
          let mappedUrl = null;
          if (target) {
            if (target.status === 'Deleted') {
              linkStatus = 'BROKEN';
            } else if (target.new_url) {
              linkStatus = 'REDIRECTED';
              mappedUrl = target.new_url;
            } else {
              linkStatus = 'VALID';
            }
          }
          insertLink.run(pageId, href, target ? target.id : null, linkStatus, mappedUrl);
        }
      });

      this.db
        .prepare(`
          UPDATE import_batches
          SET imported_count = ?, failed_count = ?, error_summary_json = ?
          WHERE id = ?
        `)
        .run(importedCount, errors.length, JSON.stringify(errors.slice(0, 50)), bId);

      this.auditService.record({
        actor,
        module: 'IMPORT',
        action: `BULK_IMPORT_${fmt}`,
        entityType: 'import_batches',
        entityId: bId,
        details: { filename, totalRecords: records.length, importedCount, failedCount: errors.length, dataSource },
      });

      return bId;
    });

    return {
      batchId,
      format: fmt,
      dataSource,
      totalRecords: records.length,
      importedCount,
      failedCount: errors.length,
      errors,
    };
  }

  listBatches() {
    return this.db
      .prepare(`
        SELECT b.*, u.full_name AS imported_by_name, u.email AS imported_by_email
        FROM import_batches b
        LEFT JOIN users u ON u.id = b.imported_by
        ORDER BY b.id DESC
      `)
      .all();
  }
}

module.exports = { ImportService, parseCsv, extractInternalLinks };
