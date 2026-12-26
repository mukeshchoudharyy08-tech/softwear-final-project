const { CASE_STUDY_BASELINE } = require('../../config/env');
const { AppError } = require('../../middleware/errorHandler');

class ReportingService {
  constructor(db, auditService) {
    this.db = db;
    this.auditService = auditService;
  }

  getDashboardSummary({ dataSourceFilter = '' } = {}) {
    const whereClause = dataSourceFilter ? 'WHERE data_source = ?' : '';
    const params = dataSourceFilter ? [dataSourceFilter] : [];

    const counts = this.db
      .prepare(`
        SELECT
          COUNT(*) AS total_pages,
          SUM(CASE WHEN data_source = 'SYNTHETIC_DEMO' THEN 1 ELSE 0 END) AS synthetic_demo_pages,
          SUM(CASE WHEN data_source IN ('IMPORTED_CSV', 'IMPORTED_JSON') THEN 1 ELSE 0 END) AS imported_pages,
          SUM(CASE WHEN status IN ('Imported', 'Pending Review', 'Under Review', 'Needs Re-review') THEN 1 ELSE 0 END) AS pending_pages,
          SUM(CASE WHEN status IN ('Approved Keep', 'Approved Archive', 'Approved Delete', 'Queued for Migration', 'Migrating', 'Migrated', 'Migration Failed', 'Archived', 'Deleted') THEN 1 ELSE 0 END) AS reviewed_pages,
          SUM(CASE WHEN status IN ('Approved Keep', 'Queued for Migration', 'Migrating', 'Migrated', 'Migration Failed') THEN 1 ELSE 0 END) AS pages_kept,
          SUM(CASE WHEN status IN ('Approved Archive', 'Archived') THEN 1 ELSE 0 END) AS pages_archived,
          SUM(CASE WHEN status IN ('Approved Delete', 'Deleted') THEN 1 ELSE 0 END) AS pages_deleted,
          SUM(CASE WHEN status = 'Migrated' THEN 1 ELSE 0 END) AS pages_migrated,
          SUM(CASE WHEN status = 'Migration Failed' THEN 1 ELSE 0 END) AS failed_migrations,
          SUM(CASE WHEN status = 'Queued for Migration' THEN 1 ELSE 0 END) AS queued_for_migration,
          SUM(CASE WHEN owner_id IS NULL THEN 1 ELSE 0 END) AS unowned_pages
        FROM wiki_pages
        ${whereClause}
      `)
      .get(...params);

    const totalPages = Number(counts.total_pages || 0);
    const pendingPages = Number(counts.pending_pages || 0);
    const reviewedPages = Number(counts.reviewed_pages || 0);
    const pagesKept = Number(counts.pages_kept || 0);
    const pagesArchived = Number(counts.pages_archived || 0);
    const pagesDeleted = Number(counts.pages_deleted || 0);
    const pagesMigrated = Number(counts.pages_migrated || 0);
    const failedMigrations = Number(counts.failed_migrations || 0);
    const queuedForMigration = Number(counts.queued_for_migration || 0);

    const linkStats = this.db
      .prepare(`
        SELECT
          COUNT(*) AS total_links,
          SUM(CASE WHEN status = 'BROKEN' THEN 1 ELSE 0 END) AS broken_links,
          SUM(CASE WHEN status = 'REDIRECTED' THEN 1 ELSE 0 END) AS redirected_links,
          SUM(CASE WHEN status = 'VALID' THEN 1 ELSE 0 END) AS valid_links
        FROM link_records
      `)
      .get();

    const brokenLinks = Number(linkStats.broken_links || 0);

    // Remaining effort calculated directly from live database workspace counts
    const remainingTriageDays = Number((pendingPages / CASE_STUDY_BASELINE.triageRatePerDay).toFixed(2));
    const unmigratedKeepPages = Math.max(0, pagesKept - pagesMigrated);
    const remainingMigrationDays = Number(
      (unmigratedKeepPages / CASE_STUDY_BASELINE.migrationRatePerDay).toFixed(2)
    );
    const estimatedRemainingEffortDays = Number((remainingTriageDays + remainingMigrationDays).toFixed(2));

    // Completion percentage: both triage & disposition/migration weighted
    const completedWorkUnits = reviewedPages + pagesMigrated + pagesArchived + pagesDeleted;
    const totalExpectedWorkUnits = totalPages + pagesKept;
    const completionPercentage =
      totalPages > 0 && totalExpectedWorkUnits > 0
        ? Number(((completedWorkUnits / totalExpectedWorkUnits) * 100).toFixed(1))
        : 0;

    // Licence expiry countdown from project_settings
    const expiryRow = this.db
      .prepare("SELECT value FROM project_settings WHERE key = 'licence_expiry_date'")
      .get();
    const expiryDateStr = expiryRow ? expiryRow.value : '2027-06-16';
    const expiryMs = new Date(`${expiryDateStr}T00:00:00Z`).getTime();
    const daysUntilLicenceExpiry = Math.max(0, Math.ceil((expiryMs - Date.now()) / 86400000));
    const weeksUntilLicenceExpiry = Number((daysUntilLicenceExpiry / 7).toFixed(1));

    const teamProgress = this.db
      .prepare(`
        SELECT
          t.id, t.code, t.name, t.weekly_capacity_days,
          COUNT(p.id) AS total_pages,
          SUM(CASE WHEN p.status IN ('Imported', 'Pending Review', 'Under Review', 'Needs Re-review') THEN 1 ELSE 0 END) AS pending_pages,
          SUM(CASE WHEN p.status IN ('Approved Keep', 'Approved Archive', 'Approved Delete', 'Queued for Migration', 'Migrating', 'Migrated', 'Migration Failed', 'Archived', 'Deleted') THEN 1 ELSE 0 END) AS reviewed_pages,
          SUM(CASE WHEN p.status = 'Migrated' THEN 1 ELSE 0 END) AS migrated_pages
        FROM engineering_teams t
        LEFT JOIN wiki_pages p ON p.team_id = t.id
        GROUP BY t.id
        ORDER BY t.code ASC
      `)
      .all()
      .map((t) => ({
        ...t,
        total_pages: Number(t.total_pages || 0),
        pending_pages: Number(t.pending_pages || 0),
        reviewed_pages: Number(t.reviewed_pages || 0),
        migrated_pages: Number(t.migrated_pages || 0),
        progress_pct:
          t.total_pages > 0
            ? Number((((t.total_pages - t.pending_pages) / t.total_pages) * 100).toFixed(1))
            : 0,
      }));

    const statusBreakdown = this.db
      .prepare('SELECT status, COUNT(*) AS count FROM wiki_pages GROUP BY status ORDER BY count DESC')
      .all();

    const categoryBreakdown = this.db
      .prepare('SELECT category, COUNT(*) AS count FROM wiki_pages GROUP BY category ORDER BY count DESC')
      .all();

    const topRisks = this.db
      .prepare('SELECT * FROM risks ORDER BY exposure DESC, priority_rank ASC LIMIT 6')
      .all();

    const fallbackMilestones = this.db
      .prepare('SELECT * FROM fallback_milestones ORDER BY due_week ASC')
      .all();

    const recentActivity = this.db
      .prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 12')
      .all();

    const settingsRows = this.db.prepare('SELECT * FROM project_settings ORDER BY key ASC').all();
    const settings = Object.fromEntries(settingsRows.map((s) => [s.key, s.value]));

    return {
      caseStudyBaseline: {
        ...CASE_STUDY_BASELINE,
        disclaimer:
          '42 weeks is a workload-based estimate using stated capacity (15 person-days/week), not a guaranteed delivery date. Overhead, approvals, integration, and contingency are not quantified in the source data.',
      },
      liveWorkspaceMetrics: {
        totalPages,
        syntheticDemoPages: Number(counts.synthetic_demo_pages || 0),
        importedPages: Number(counts.imported_pages || 0),
        reviewedPages,
        pendingPages,
        pagesKept,
        pagesArchived,
        pagesDeleted,
        pagesMigrated,
        failedMigrations,
        queuedForMigration,
        unownedPages: Number(counts.unowned_pages || 0),
        brokenLinks,
        totalLinks: Number(linkStats.total_links || 0),
        redirectedLinks: Number(linkStats.redirected_links || 0),
        validLinks: Number(linkStats.valid_links || 0),
        completionPercentage,
        estimatedRemainingEffortDays,
        remainingTriageDays,
        remainingMigrationDays,
      },
      licenceCountdown: {
        licenceExpiryDate: expiryDateStr,
        daysUntilLicenceExpiry,
        weeksUntilLicenceExpiry,
        baselineDeadlineWeeks: CASE_STUDY_BASELINE.licenceDeadlineWeeks,
        baselineEstimatedWeeks: CASE_STUDY_BASELINE.estimatedDurationWeeks,
        baselineDelayWeeks: CASE_STUDY_BASELINE.scheduleDelayWeeks,
        baselineShortfallDays: CASE_STUDY_BASELINE.effortShortfallDays,
        exceedsLicenceDeadline: true,
      },
      teamProgress,
      statusBreakdown,
      categoryBreakdown,
      topRisks,
      fallbackMilestones,
      recentActivity,
      settings,
    };
  }

  getSettings() {
    return this.db.prepare('SELECT * FROM project_settings ORDER BY key ASC').all();
  }

  updateSetting(key, value, actor) {
    const existing = this.db.prepare('SELECT * FROM project_settings WHERE key = ?').get(key);
    if (!existing) throw new AppError(404, `Setting '${key}' not found.`);
    if (value === undefined || value === null || String(value).trim() === '') {
      throw new AppError(400, 'Setting value cannot be empty.');
    }

    if (key === 'outdated_age_threshold_days') {
      const num = Number(value);
      if (!Number.isInteger(num) || num < 1 || num > 36500) {
        throw new AppError(400, 'outdated_age_threshold_days must be an integer between 1 and 36500.');
      }
    }

    this.db
      .prepare("UPDATE project_settings SET value = ?, updated_by = ?, updated_at = datetime('now') WHERE key = ?")
      .run(String(value).trim(), actor ? actor.id : null, key);

    this.auditService.record({
      actor,
      module: 'SETTINGS',
      action: 'UPDATE_SETTING',
      entityType: 'project_settings',
      entityId: key,
      details: { previous: existing.value, current: String(value).trim() },
    });

    return this.db.prepare('SELECT * FROM project_settings WHERE key = ?').get(key);
  }

  exportVerifiedSnapshot(actor) {
    const pages = this.db.prepare('SELECT * FROM wiki_pages ORDER BY id ASC').all();
    const links = this.db.prepare('SELECT * FROM link_records ORDER BY id ASC').all();
    const migratedStore = this.db.prepare('SELECT * FROM migrated_platform_store ORDER BY id ASC').all();

    this.auditService.record({
      actor,
      module: 'REPORTING',
      action: 'EXPORT_VERIFIED_SNAPSHOT',
      entityType: 'wiki_pages',
      details: { pageCount: pages.length, linkCount: links.length, migratedCount: migratedStore.length },
    });

    return {
      exportedAt: new Date().toISOString(),
      caseStudyBaseline: CASE_STUDY_BASELINE,
      counts: {
        totalPages: pages.length,
        totalLinks: links.length,
        migratedPages: migratedStore.length,
      },
      pages,
      links,
      migratedStore,
    };
  }
}

module.exports = { ReportingService };
