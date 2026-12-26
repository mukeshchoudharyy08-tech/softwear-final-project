const { AppError } = require('../../middleware/errorHandler');
const { withTransaction } = require('../../db/database');

class TeamService {
  constructor(db, auditService) {
    this.db = db;
    this.auditService = auditService;
  }

  listTeamsWithWorkload() {
    const teams = this.db
      .prepare(`
        SELECT
          t.*,
          u.full_name AS lead_name,
          u.email AS lead_email,
          COUNT(p.id) AS total_pages,
          SUM(CASE WHEN p.status IN ('Imported', 'Pending Review', 'Under Review', 'Needs Re-review') THEN 1 ELSE 0 END) AS pending_pages,
          SUM(CASE WHEN p.status IN ('Approved Keep', 'Approved Archive', 'Approved Delete', 'Queued for Migration', 'Migrating', 'Migrated', 'Migration Failed', 'Archived', 'Deleted') THEN 1 ELSE 0 END) AS reviewed_pages,
          SUM(CASE WHEN p.status IN ('Approved Keep', 'Queued for Migration', 'Migrating', 'Migrated', 'Migration Failed') THEN 1 ELSE 0 END) AS kept_pages,
          SUM(CASE WHEN p.status = 'Migrated' THEN 1 ELSE 0 END) AS migrated_pages,
          SUM(CASE WHEN p.owner_id IS NULL THEN 1 ELSE 0 END) AS unowned_pages
        FROM engineering_teams t
        LEFT JOIN users u ON u.id = t.lead_user_id
        LEFT JOIN wiki_pages p ON p.team_id = t.id
        GROUP BY t.id
        ORDER BY t.code ASC
      `)
      .all();

    return teams.map((t) => ({
      ...t,
      total_pages: Number(t.total_pages || 0),
      pending_pages: Number(t.pending_pages || 0),
      reviewed_pages: Number(t.reviewed_pages || 0),
      kept_pages: Number(t.kept_pages || 0),
      migrated_pages: Number(t.migrated_pages || 0),
      unowned_pages: Number(t.unowned_pages || 0),
      completion_pct:
        t.total_pages > 0
          ? Number((((t.total_pages - t.pending_pages) / t.total_pages) * 100).toFixed(1))
          : 0,
    }));
  }

  assignPageOwnership(pageId, { teamId, ownerId, backupOwnerId, reason = 'Manual assignment' }, actor) {
    const page = this.db.prepare('SELECT * FROM wiki_pages WHERE id = ?').get(pageId);
    if (!page) throw new AppError(404, 'Wiki page not found.');

    const resolvedTeamId = teamId !== undefined ? teamId : page.team_id;
    const resolvedOwnerId = ownerId !== undefined ? ownerId : page.owner_id;
    const resolvedBackupId = backupOwnerId !== undefined ? backupOwnerId : page.backup_owner_id;

    if (resolvedTeamId !== null) {
      const team = this.db.prepare('SELECT id FROM engineering_teams WHERE id = ?').get(resolvedTeamId);
      if (!team) throw new AppError(400, 'Invalid teamId.');
    }
    if (resolvedOwnerId !== null) {
      const owner = this.db.prepare('SELECT id FROM users WHERE id = ?').get(resolvedOwnerId);
      if (!owner) throw new AppError(400, 'Invalid ownerId.');
    }
    if (resolvedBackupId !== null) {
      const backup = this.db.prepare('SELECT id FROM users WHERE id = ?').get(resolvedBackupId);
      if (!backup) throw new AppError(400, 'Invalid backupOwnerId.');
    }

    withTransaction(this.db, () => {
      const nextStatus = page.status === 'Imported' && resolvedTeamId ? 'Pending Review' : page.status;
      this.db
        .prepare(`
          UPDATE wiki_pages
          SET team_id = ?, owner_id = ?, backup_owner_id = ?, status = ?, updated_at = datetime('now')
          WHERE id = ?
        `)
        .run(resolvedTeamId, resolvedOwnerId, resolvedBackupId, nextStatus, pageId);

      this.db
        .prepare(`
          UPDATE page_ownership_history
          SET effective_to = datetime('now')
          WHERE page_id = ? AND effective_to IS NULL
        `)
        .run(pageId);

      this.db
        .prepare(`
          INSERT INTO page_ownership_history (page_id, owner_id, backup_owner_id, team_id, assigned_by, reason)
          VALUES (?, ?, ?, ?, ?, ?)
        `)
        .run(pageId, resolvedOwnerId, resolvedBackupId, resolvedTeamId, actor ? actor.id : null, reason);

      this.auditService.record({
        actor,
        module: 'TEAMS',
        action: 'ASSIGN_OWNERSHIP',
        entityType: 'wiki_pages',
        entityId: pageId,
        details: {
          previous: { teamId: page.team_id, ownerId: page.owner_id, backupOwnerId: page.backup_owner_id },
          current: { teamId: resolvedTeamId, ownerId: resolvedOwnerId, backupOwnerId: resolvedBackupId },
          reason,
        },
      });
    });

    return this.db.prepare('SELECT * FROM wiki_pages WHERE id = ?').get(pageId);
  }

  bulkAssignTeam(pageIds, { teamId, ownerId = null, backupOwnerId = null, reason = 'Bulk assignment' }, actor) {
    if (!Array.isArray(pageIds) || pageIds.length === 0) {
      throw new AppError(400, 'pageIds must be a non-empty array.');
    }
    const updated = [];
    for (const id of pageIds) {
      updated.push(this.assignPageOwnership(Number(id), { teamId, ownerId, backupOwnerId, reason }, actor));
    }
    return { updatedCount: updated.length };
  }

  getOwnershipHistory(pageId) {
    return this.db
      .prepare(`
        SELECT h.*,
               o.full_name AS owner_name, o.email AS owner_email,
               b.full_name AS backup_owner_name, b.email AS backup_owner_email,
               t.code AS team_code, t.name AS team_name,
               a.full_name AS assigned_by_name
        FROM page_ownership_history h
        LEFT JOIN users o ON o.id = h.owner_id
        LEFT JOIN users b ON b.id = h.backup_owner_id
        LEFT JOIN engineering_teams t ON t.id = h.team_id
        LEFT JOIN users a ON a.id = h.assigned_by
        WHERE h.page_id = ?
        ORDER BY h.id DESC
      `)
      .all(pageId);
  }
}

module.exports = { TeamService };
