const { AppError } = require('../../middleware/errorHandler');
const { withTransaction } = require('../../db/database');
const { evaluatePageDate } = require('../pages/pageService');

/**
 * Pure Decision Table evaluator for KEEP / ARCHIVE / DELETE / MANUAL_REVIEW.
 * Rule invariant: Age (isOutdated) ALONE NEVER triggers DELETE.
 */
function evaluateTriageDecisionTable({
  isUseful,
  isOutdated,
  hasHistoricalValue = false,
  isDuplicateOrObsolete = false,
  legalRetentionRequired = false,
  dateStatus = 'VALID',
}) {
  // Insufficient information (missing usefulness flag or missing/invalid date when no explicit usefulness override)
  if (isUseful === null || isUseful === undefined || dateStatus === 'MISSING' || dateStatus === 'INVALID') {
    // Legal retention still guarantees non-deletion
    if (legalRetentionRequired && isUseful === false) {
      return {
        recommendation: 'ARCHIVE',
        ruleCode: 'RULE-01',
        rationale: 'Legal retention required; archived despite incomplete date metadata.',
      };
    }
    if (isUseful === null || isUseful === undefined || (isOutdated === null && !isDuplicateOrObsolete)) {
      return {
        recommendation: 'MANUAL_REVIEW',
        ruleCode: 'RULE-05',
        rationale: 'Insufficient metadata (usefulness or valid date missing); manual SME review required.',
      };
    }
  }

  if (isUseful === true) {
    if (isDuplicateOrObsolete) {
      return {
        recommendation: 'MANUAL_REVIEW',
        ruleCode: 'RULE-05',
        rationale: 'Conflicting flags (useful and duplicate/obsolete); manual review required.',
      };
    }
    return {
      recommendation: 'KEEP',
      ruleCode: 'RULE-02',
      rationale: isOutdated
        ? 'Useful content (outdated timestamp noted for post-migration refresh). Age alone never discards useful content.'
        : 'Active and useful content confirmed for migration.',
    };
  }

  // From here: isUseful === false
  if (legalRetentionRequired) {
    return {
      recommendation: 'ARCHIVE',
      ruleCode: 'RULE-01',
      rationale: 'Subject to legal retention requirement; preserved in archive instead of deletion.',
    };
  }

  if (hasHistoricalValue) {
    return {
      recommendation: 'ARCHIVE',
      ruleCode: 'RULE-03',
      rationale: 'Not operationally active, but carries historical/audit reference value.',
    };
  }

  if (isDuplicateOrObsolete) {
    return {
      recommendation: 'DELETE',
      ruleCode: 'RULE-04',
      rationale: 'Confirmed duplicate/obsolete with no usefulness, no historical value, and no legal retention.',
    };
  }

  return {
    recommendation: 'MANUAL_REVIEW',
    ruleCode: 'RULE-05',
    rationale: 'Not marked useful, but neither historical value nor duplicate/obsolete status confirmed. Age alone never triggers deletion.',
  };
}

class TriageService {
  constructor(db, auditService) {
    this.db = db;
    this.auditService = auditService;
  }

  listRules() {
    return this.db.prepare('SELECT * FROM triage_rules ORDER BY priority ASC').all();
  }

  updateRule(ruleId, { name, description, priority, isActive, recommendedDecision }, actor) {
    const existing = this.db.prepare('SELECT * FROM triage_rules WHERE id = ?').get(ruleId);
    if (!existing) throw new AppError(404, 'Triage rule not found.');

    this.db
      .prepare(`
        UPDATE triage_rules
        SET name = ?, description = ?, priority = ?, is_active = ?, recommended_decision = ?,
            updated_by = ?, updated_at = datetime('now')
        WHERE id = ?
      `)
      .run(
        name ?? existing.name,
        description ?? existing.description,
        priority ?? existing.priority,
        isActive !== undefined ? (isActive ? 1 : 0) : existing.is_active,
        recommendedDecision ?? existing.recommended_decision,
        actor ? actor.id : null,
        ruleId
      );

    this.auditService.record({
      actor,
      module: 'TRIAGE',
      action: 'UPDATE_TRIAGE_RULE',
      entityType: 'triage_rules',
      entityId: ruleId,
      details: { name, priority, isActive, recommendedDecision },
    });

    return this.db.prepare('SELECT * FROM triage_rules WHERE id = ?').get(ruleId);
  }

  evaluatePageRecommendation(pageId) {
    const page = this.db.prepare('SELECT * FROM wiki_pages WHERE id = ?').get(pageId);
    if (!page) throw new AppError(404, 'Wiki page not found.');

    const thresholdRow = this.db
      .prepare("SELECT value FROM project_settings WHERE key = 'outdated_age_threshold_days'")
      .get();
    const threshold = thresholdRow ? Number(thresholdRow.value) : 365;
    const dateEval = evaluatePageDate(page.last_updated_at, threshold, new Date());

    const result = evaluateTriageDecisionTable({
      isUseful: page.is_useful === null ? null : Boolean(page.is_useful),
      isOutdated: dateEval.isOutdated,
      hasHistoricalValue: Boolean(page.has_historical_value),
      isDuplicateOrObsolete: Boolean(page.is_duplicate_or_obsolete),
      legalRetentionRequired: Boolean(page.legal_retention_required),
      dateStatus: page.date_status,
    });

    return {
      pageId,
      dateEvaluation: dateEval,
      thresholdDays: threshold,
      ...result,
    };
  }

  startReview(pageId, actor) {
    const page = this.db.prepare('SELECT * FROM wiki_pages WHERE id = ?').get(pageId);
    if (!page) throw new AppError(404, 'Wiki page not found.');
    if (!['Imported', 'Pending Review', 'Needs Re-review', 'Under Review'].includes(page.status)) {
      throw new AppError(409, `Page in status '${page.status}' cannot enter Under Review.`);
    }

    if (page.status !== 'Under Review') {
      this.db
        .prepare("UPDATE wiki_pages SET status = 'Under Review', updated_at = datetime('now') WHERE id = ?")
        .run(pageId);
      this.auditService.record({
        actor,
        module: 'TRIAGE',
        action: 'START_REVIEW',
        entityType: 'wiki_pages',
        entityId: pageId,
        details: { from: page.status, to: 'Under Review' },
      });
    }
    return this.db.prepare('SELECT * FROM wiki_pages WHERE id = ?').get(pageId);
  }

  submitTriageDecision(
    pageId,
    {
      decision,
      rationale,
      comments = '',
      isUseful,
      hasHistoricalValue = false,
      isDuplicateOrObsolete = false,
      legalRetentionRequired = false,
      autoApprove = false,
    },
    actor
  ) {
    if (!['KEEP', 'ARCHIVE', 'DELETE'].includes(decision)) {
      throw new AppError(400, "Decision must be 'KEEP', 'ARCHIVE', or 'DELETE'.");
    }
    if (!rationale || !String(rationale).trim()) {
      throw new AppError(400, 'A written rationale is required for every triage decision.');
    }

    const page = this.db.prepare('SELECT * FROM wiki_pages WHERE id = ?').get(pageId);
    if (!page) throw new AppError(404, 'Wiki page not found.');

    // Enforce safeguard: never DELETE if legal retention is required
    if (decision === 'DELETE' && legalRetentionRequired) {
      throw new AppError(400, 'Policy violation: Pages with legal retention requirements cannot be marked DELETE.');
    }
    // Enforce safeguard: cannot DELETE without confirming non-usefulness and duplicate/obsolete status (age alone never deletes)
    if (decision === 'DELETE' && (isUseful === true || !isDuplicateOrObsolete)) {
      throw new AppError(
        400,
        'Policy violation: DELETE requires confirming the page is not useful and is duplicate/obsolete. Age alone never triggers deletion.'
      );
    }

    return withTransaction(this.db, () => {
      const usefulVal = isUseful === undefined || isUseful === null ? null : isUseful ? 1 : 0;
      this.db
        .prepare(`
          UPDATE wiki_pages
          SET is_useful = ?, has_historical_value = ?, is_duplicate_or_obsolete = ?,
              legal_retention_required = ?, status = 'Under Review', updated_at = datetime('now')
          WHERE id = ?
        `)
        .run(
          usefulVal,
          hasHistoricalValue ? 1 : 0,
          isDuplicateOrObsolete ? 1 : 0,
          legalRetentionRequired ? 1 : 0,
          pageId
        );

      const ruleCode = decision === 'KEEP' ? 'RULE-02' : decision === 'ARCHIVE' ? 'RULE-03' : 'RULE-04';
      const rule = this.db.prepare('SELECT id FROM triage_rules WHERE rule_code = ?').get(ruleCode);

      const approvalStatus = autoApprove ? 'APPROVED' : 'PENDING';
      const approvedBy = autoApprove && actor ? actor.id : null;
      const approvedAt = autoApprove ? new Date().toISOString() : null;

      const decRes = this.db
        .prepare(`
          INSERT INTO triage_decisions (page_id, decision, rule_id, rationale, decided_by, approval_status, approved_by, approved_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .run(
          pageId,
          decision,
          rule ? rule.id : null,
          String(rationale).trim(),
          actor ? actor.id : null,
          approvalStatus,
          approvedBy,
          approvedAt
        );
      const decisionId = Number(decRes.lastInsertRowid);

      this.db
        .prepare(`
          INSERT INTO reviews (page_id, reviewer_id, outcome, recommended_decision, comments, checklist_json)
          VALUES (?, ?, ?, ?, ?, ?)
        `)
        .run(
          pageId,
          actor ? actor.id : null,
          autoApprove ? 'APPROVED' : 'COMMENT',
          decision,
          comments || rationale,
          JSON.stringify({ isUseful, hasHistoricalValue, isDuplicateOrObsolete, legalRetentionRequired })
        );

      if (autoApprove) {
        this._applyApprovedStatus(pageId, decision);
      }

      this.auditService.record({
        actor,
        module: 'TRIAGE',
        action: 'SUBMIT_TRIAGE_DECISION',
        entityType: 'triage_decisions',
        entityId: decisionId,
        details: { pageId, decision, approvalStatus, rationale },
      });

      return {
        decisionId,
        page: this.db.prepare('SELECT * FROM wiki_pages WHERE id = ?').get(pageId),
      };
    });
  }

  approveOrRejectDecision(decisionId, { outcome, comments = '' }, actor) {
    if (!['APPROVED', 'REJECTED'].includes(outcome)) {
      throw new AppError(400, "outcome must be 'APPROVED' or 'REJECTED'.");
    }
    const dec = this.db.prepare('SELECT * FROM triage_decisions WHERE id = ?').get(decisionId);
    if (!dec) throw new AppError(404, 'Triage decision not found.');

    return withTransaction(this.db, () => {
      this.db
        .prepare(`
          UPDATE triage_decisions
          SET approval_status = ?, approved_by = ?, approved_at = datetime('now')
          WHERE id = ?
        `)
        .run(outcome, actor ? actor.id : null, decisionId);

      this.db
        .prepare(`
          INSERT INTO reviews (page_id, reviewer_id, outcome, recommended_decision, comments)
          VALUES (?, ?, ?, ?, ?)
        `)
        .run(
          dec.page_id,
          actor ? actor.id : null,
          outcome === 'APPROVED' ? 'APPROVED' : 'REJECTED',
          dec.decision,
          comments || `Decision ${outcome.toLowerCase()} by reviewer.`
        );

      if (outcome === 'APPROVED') {
        this._applyApprovedStatus(dec.page_id, dec.decision);
      } else {
        this.db
          .prepare("UPDATE wiki_pages SET status = 'Needs Re-review', updated_at = datetime('now') WHERE id = ?")
          .run(dec.page_id);
      }

      this.auditService.record({
        actor,
        module: 'TRIAGE',
        action: `DECISION_${outcome}`,
        entityType: 'triage_decisions',
        entityId: decisionId,
        details: { pageId: dec.page_id, decision: dec.decision, comments },
      });

      return {
        decision: this.db.prepare('SELECT * FROM triage_decisions WHERE id = ?').get(decisionId),
        page: this.db.prepare('SELECT * FROM wiki_pages WHERE id = ?').get(dec.page_id),
      };
    });
  }

  executeArchiveOrDelete(pageId, actor) {
    const page = this.db.prepare('SELECT * FROM wiki_pages WHERE id = ?').get(pageId);
    if (!page) throw new AppError(404, 'Wiki page not found.');

    if (page.status === 'Approved Archive') {
      this.db.prepare("UPDATE wiki_pages SET status = 'Archived', updated_at = datetime('now') WHERE id = ?").run(pageId);
      this.auditService.record({
        actor,
        module: 'TRIAGE',
        action: 'ARCHIVE_PAGE',
        entityType: 'wiki_pages',
        entityId: pageId,
      });
    } else if (page.status === 'Approved Delete') {
      if (page.legal_retention_required) {
        throw new AppError(409, 'Cannot delete page flagged with legal retention.');
      }
      this.db.prepare("UPDATE wiki_pages SET status = 'Deleted', updated_at = datetime('now') WHERE id = ?").run(pageId);
      // Mark incoming links to deleted page as BROKEN
      this.db.prepare("UPDATE link_records SET status = 'BROKEN', last_checked_at = datetime('now') WHERE target_page_id = ?").run(pageId);
      this.auditService.record({
        actor,
        module: 'TRIAGE',
        action: 'DELETE_PAGE',
        entityType: 'wiki_pages',
        entityId: pageId,
      });
    } else {
      throw new AppError(409, `Page must be in 'Approved Archive' or 'Approved Delete' status (current: '${page.status}').`);
    }
    return this.db.prepare('SELECT * FROM wiki_pages WHERE id = ?').get(pageId);
  }

  listReviewQueue({ status = '', teamId = '' } = {}) {
    const clauses = [];
    const params = [];
    if (status) {
      clauses.push('p.status = ?');
      params.push(status);
    } else {
      clauses.push("p.status IN ('Pending Review', 'Under Review', 'Needs Re-review', 'Approved Archive', 'Approved Delete')");
    }
    if (teamId) {
      clauses.push('p.team_id = ?');
      params.push(Number(teamId));
    }
    const where = `WHERE ${clauses.join(' AND ')}`;
    return this.db
      .prepare(`
        SELECT p.*, t.code AS team_code, t.name AS team_name, o.full_name AS owner_name,
               (SELECT td.id FROM triage_decisions td WHERE td.page_id = p.id ORDER BY td.id DESC LIMIT 1) AS latest_decision_id,
               (SELECT td.decision FROM triage_decisions td WHERE td.page_id = p.id ORDER BY td.id DESC LIMIT 1) AS latest_decision,
               (SELECT td.approval_status FROM triage_decisions td WHERE td.page_id = p.id ORDER BY td.id DESC LIMIT 1) AS latest_approval_status,
               (SELECT td.rationale FROM triage_decisions td WHERE td.page_id = p.id ORDER BY td.id DESC LIMIT 1) AS latest_rationale
        FROM wiki_pages p
        LEFT JOIN engineering_teams t ON t.id = p.team_id
        LEFT JOIN users o ON o.id = p.owner_id
        ${where}
        ORDER BY p.is_critical DESC, p.id ASC
      `)
      .all(...params);
  }

  addReviewComment(pageId, { comments, outcome = 'COMMENT' }, actor) {
    const page = this.db.prepare('SELECT * FROM wiki_pages WHERE id = ?').get(pageId);
    if (!page) throw new AppError(404, 'Wiki page not found.');
    if (!comments || !String(comments).trim()) {
      throw new AppError(400, 'Comment text is required.');
    }
    const res = this.db
      .prepare(`
        INSERT INTO reviews (page_id, reviewer_id, outcome, comments)
        VALUES (?, ?, ?, ?)
      `)
      .run(pageId, actor ? actor.id : null, outcome, String(comments).trim());

    this.auditService.record({
      actor,
      module: 'TRIAGE',
      action: 'ADD_REVIEW_COMMENT',
      entityType: 'reviews',
      entityId: Number(res.lastInsertRowid),
      details: { pageId, outcome },
    });

    return this.db.prepare('SELECT * FROM reviews WHERE id = ?').get(Number(res.lastInsertRowid));
  }

  _applyApprovedStatus(pageId, decision) {
    const targetStatus =
      decision === 'KEEP'
        ? 'Approved Keep'
        : decision === 'ARCHIVE'
        ? 'Approved Archive'
        : 'Approved Delete';
    this.db
      .prepare("UPDATE wiki_pages SET status = ?, updated_at = datetime('now') WHERE id = ?")
      .run(targetStatus, pageId);
  }
}

module.exports = { TriageService, evaluateTriageDecisionTable };
