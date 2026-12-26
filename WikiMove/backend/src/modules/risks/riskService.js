const { AppError } = require('../../middleware/errorHandler');

class RiskService {
  constructor(db, auditService) {
    this.db = db;
    this.auditService = auditService;
  }

  listRisks() {
    return this.db
      .prepare('SELECT * FROM risks ORDER BY exposure DESC, priority_rank ASC, id ASC')
      .all();
  }

  createRisk({ riskCode, title, description, probability, impact, ownerRole, mitigationPlan, monitoringPlan, managementContingency }, actor) {
    const p = Number(probability);
    const i = Number(impact);
    if (!riskCode || !title || !description || !ownerRole) {
      throw new AppError(400, 'riskCode, title, description, and ownerRole are required.');
    }
    if (!Number.isFinite(p) || p < 0 || p > 1) {
      throw new AppError(400, 'Probability must be between 0 and 1.');
    }
    if (!Number.isInteger(i) || i < 1 || i > 10) {
      throw new AppError(400, 'Impact must be an integer between 1 and 10.');
    }
    const exposure = Number((p * i).toFixed(2));

    const res = this.db
      .prepare(`
        INSERT INTO risks (risk_code, title, description, probability, impact, exposure, priority_rank, owner_role, status, mitigation_plan, monitoring_plan, management_contingency, is_baseline_risk)
        VALUES (?, ?, ?, ?, ?, ?, 99, ?, 'OPEN', ?, ?, ?, 0)
      `)
      .run(
        riskCode.trim(),
        title.trim(),
        description.trim(),
        p,
        i,
        exposure,
        ownerRole.trim(),
        mitigationPlan || '',
        monitoringPlan || '',
        managementContingency || ''
      );

    this._recomputeRanks();
    const id = Number(res.lastInsertRowid);
    this.auditService.record({
      actor,
      module: 'RISKS',
      action: 'CREATE_RISK',
      entityType: 'risks',
      entityId: id,
      details: { riskCode, probability: p, impact: i, exposure },
    });
    return this.db.prepare('SELECT * FROM risks WHERE id = ?').get(id);
  }

  updateRisk(id, { status, mitigationPlan, monitoringPlan, managementContingency, ownerRole }, actor) {
    const existing = this.db.prepare('SELECT * FROM risks WHERE id = ?').get(id);
    if (!existing) throw new AppError(404, 'Risk not found.');

    this.db
      .prepare(`
        UPDATE risks
        SET status = ?, mitigation_plan = ?, monitoring_plan = ?, management_contingency = ?,
            owner_role = ?, updated_at = datetime('now')
        WHERE id = ?
      `)
      .run(
        status ?? existing.status,
        mitigationPlan ?? existing.mitigation_plan,
        monitoringPlan ?? existing.monitoring_plan,
        managementContingency ?? existing.management_contingency,
        ownerRole ?? existing.owner_role,
        id
      );

    this.auditService.record({
      actor,
      module: 'RISKS',
      action: 'UPDATE_RISK',
      entityType: 'risks',
      entityId: id,
      details: { status: status ?? existing.status },
    });

    return this.db.prepare('SELECT * FROM risks WHERE id = ?').get(id);
  }

  _recomputeRanks() {
    const all = this.db.prepare('SELECT id FROM risks ORDER BY exposure DESC, id ASC').all();
    const stmt = this.db.prepare('UPDATE risks SET priority_rank = ? WHERE id = ?');
    all.forEach((row, idx) => stmt.run(idx + 1, row.id));
  }

  listIssues() {
    return this.db
      .prepare(`
        SELECT * FROM issues
        ORDER BY CASE severity WHEN 'CRITICAL' THEN 1 WHEN 'HIGH' THEN 2 WHEN 'MEDIUM' THEN 3 ELSE 4 END, id DESC
      `)
      .all();
  }

  createIssue({ issueCode, title, description, severity, ownerRole, resolutionNotes = '' }, actor) {
    if (!issueCode || !title || !description || !severity || !ownerRole) {
      throw new AppError(400, 'issueCode, title, description, severity, and ownerRole are required.');
    }
    const res = this.db
      .prepare(`
        INSERT INTO issues (issue_code, title, description, severity, status, owner_role, resolution_notes)
        VALUES (?, ?, ?, ?, 'OPEN', ?, ?)
      `)
      .run(issueCode.trim(), title.trim(), description.trim(), severity, ownerRole.trim(), resolutionNotes);

    const id = Number(res.lastInsertRowid);
    this.auditService.record({
      actor,
      module: 'RISKS',
      action: 'CREATE_ISSUE',
      entityType: 'issues',
      entityId: id,
      details: { issueCode, severity },
    });
    return this.db.prepare('SELECT * FROM issues WHERE id = ?').get(id);
  }

  updateIssue(id, { status, resolutionNotes }, actor) {
    const existing = this.db.prepare('SELECT * FROM issues WHERE id = ?').get(id);
    if (!existing) throw new AppError(404, 'Issue not found.');

    const nextStatus = status ?? existing.status;
    const resolvedAt = nextStatus === 'RESOLVED' ? new Date().toISOString() : existing.resolved_at;

    this.db
      .prepare('UPDATE issues SET status = ?, resolution_notes = ?, resolved_at = ? WHERE id = ?')
      .run(nextStatus, resolutionNotes ?? existing.resolution_notes, resolvedAt, id);

    this.auditService.record({
      actor,
      module: 'RISKS',
      action: 'UPDATE_ISSUE',
      entityType: 'issues',
      entityId: id,
      details: { status: nextStatus },
    });
    return this.db.prepare('SELECT * FROM issues WHERE id = ?').get(id);
  }

  listFallbackMilestones() {
    return this.db.prepare('SELECT * FROM fallback_milestones ORDER BY due_week ASC').all();
  }

  updateFallbackMilestone(id, { status, notes }, actor) {
    const existing = this.db.prepare('SELECT * FROM fallback_milestones WHERE id = ?').get(id);
    if (!existing) throw new AppError(404, 'Fallback milestone not found.');

    this.db
      .prepare("UPDATE fallback_milestones SET status = ?, notes = ?, updated_at = datetime('now') WHERE id = ?")
      .run(status ?? existing.status, notes ?? existing.notes, id);

    this.auditService.record({
      actor,
      module: 'RISKS',
      action: 'UPDATE_FALLBACK_MILESTONE',
      entityType: 'fallback_milestones',
      entityId: id,
      details: { code: existing.code, status: status ?? existing.status },
    });
    return this.db.prepare('SELECT * FROM fallback_milestones WHERE id = ?').get(id);
  }
}

module.exports = { RiskService };
