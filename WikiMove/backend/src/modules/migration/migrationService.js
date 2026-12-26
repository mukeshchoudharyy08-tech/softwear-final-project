const { AppError } = require('../../middleware/errorHandler');
const { withTransaction } = require('../../db/database');

class MigrationService {
  constructor(db, adapter, auditService) {
    this.db = db;
    this.adapter = adapter;
    this.auditService = auditService;
  }

  /**
   * FR-07: ONLY approved KEEP pages ('Approved Keep') can enter the migration queue.
   * Also supports retrying 'Migration Failed' pages.
   */
  enqueuePage(pageId, actor) {
    const page = this.db
      .prepare(`
        SELECT p.*, t.code AS team_code
        FROM wiki_pages p
        LEFT JOIN engineering_teams t ON t.id = p.team_id
        WHERE p.id = ?
      `)
      .get(pageId);

    if (!page) throw new AppError(404, 'Wiki page not found.');

    if (!['Approved Keep', 'Migration Failed'].includes(page.status)) {
      throw new AppError(
        409,
        `FR-07 Guard: Only 'Approved Keep' (or failed retry) pages may enter the migration queue. Current status: '${page.status}'.`
      );
    }

    if (!page.owner_id) {
      throw new AppError(
        409,
        'Ownership Guard: A permanent primary owner must be assigned before queuing a page for migration.'
      );
    }

    return withTransaction(this.db, () => {
      this.db
        .prepare("UPDATE wiki_pages SET status = 'Queued for Migration', updated_at = datetime('now') WHERE id = ?")
        .run(pageId);

      const jobRes = this.db
        .prepare(`
          INSERT INTO migration_jobs (page_id, adapter_name, status, attempt_count, queued_by)
          VALUES (?, ?, 'QUEUED', 0, ?)
        `)
        .run(pageId, this.adapter.name, actor ? actor.id : null);

      const jobId = Number(jobRes.lastInsertRowid);
      this.auditService.record({
        actor,
        module: 'MIGRATION',
        action: 'QUEUE_PAGE',
        entityType: 'migration_jobs',
        entityId: jobId,
        details: { pageId, previousStatus: page.status, adapter: this.adapter.name },
      });

      return this.db.prepare('SELECT * FROM migration_jobs WHERE id = ?').get(jobId);
    });
  }

  enqueueAllApprovedKeep(actor) {
    const eligible = this.db
      .prepare("SELECT id FROM wiki_pages WHERE status = 'Approved Keep' AND owner_id IS NOT NULL")
      .all();
    const jobs = [];
    for (const row of eligible) {
      jobs.push(this.enqueuePage(row.id, actor));
    }
    return { queuedCount: jobs.length, jobs };
  }

  async runMigrationJob(jobId, actor, options = {}) {
    const job = this.db.prepare('SELECT * FROM migration_jobs WHERE id = ?').get(jobId);
    if (!job) throw new AppError(404, 'Migration job not found.');
    if (!['QUEUED', 'FAILED'].includes(job.status)) {
      throw new AppError(409, `Job ${jobId} is in status '${job.status}' and cannot be executed.`);
    }

    const page = this.db
      .prepare(`
        SELECT p.*, t.code AS team_code
        FROM wiki_pages p
        LEFT JOIN engineering_teams t ON t.id = p.team_id
        WHERE p.id = ?
      `)
      .get(job.page_id);

    if (!page) throw new AppError(404, 'Associated wiki page not found.');

    // Mark Running / Migrating
    this.db
      .prepare(`
        UPDATE migration_jobs
        SET status = 'RUNNING', attempt_count = attempt_count + 1, started_at = datetime('now'), error_message = NULL
        WHERE id = ?
      `)
      .run(jobId);
    this.db
      .prepare("UPDATE wiki_pages SET status = 'Migrating', updated_at = datetime('now') WHERE id = ?")
      .run(page.id);

    const result = await this.adapter.migratePage(page, options);

    if (result.success) {
      withTransaction(this.db, () => {
        this.db
          .prepare(`
            UPDATE migration_jobs
            SET status = 'SUCCEEDED', target_url = ?, target_external_id = ?, payload_checksum = ?, completed_at = datetime('now')
            WHERE id = ?
          `)
          .run(result.targetUrl, result.targetExternalId, result.checksum, jobId);

        this.db
          .prepare("UPDATE wiki_pages SET status = 'Migrated', new_url = ?, updated_at = datetime('now') WHERE id = ?")
          .run(result.targetUrl, page.id);

        // Automatically update any link_records pointing to this page to REDIRECTED with mapped_new_url
        this.db
          .prepare(`
            UPDATE link_records
            SET status = 'REDIRECTED', mapped_new_url = ?, last_checked_at = datetime('now')
            WHERE target_page_id = ?
          `)
          .run(result.targetUrl, page.id);

        this.auditService.record({
          actor,
          module: 'MIGRATION',
          action: 'MIGRATE_SUCCEEDED',
          entityType: 'migration_jobs',
          entityId: jobId,
          details: { pageId: page.id, targetUrl: result.targetUrl, checksum: result.checksum },
        });
      });
    } else {
      withTransaction(this.db, () => {
        this.db
          .prepare(`
            UPDATE migration_jobs
            SET status = 'FAILED', error_message = ?, completed_at = datetime('now')
            WHERE id = ?
          `)
          .run(result.errorMessage || 'Unknown adapter error', jobId);

        this.db
          .prepare("UPDATE wiki_pages SET status = 'Migration Failed', updated_at = datetime('now') WHERE id = ?")
          .run(page.id);

        this.auditService.record({
          actor,
          module: 'MIGRATION',
          action: 'MIGRATE_FAILED',
          entityType: 'migration_jobs',
          entityId: jobId,
          details: { pageId: page.id, error: result.errorMessage },
        });
      });
    }

    return {
      job: this.db.prepare('SELECT * FROM migration_jobs WHERE id = ?').get(jobId),
      page: this.db.prepare('SELECT * FROM wiki_pages WHERE id = ?').get(page.id),
    };
  }

  async runAllQueued(actor) {
    const queued = this.db.prepare("SELECT id FROM migration_jobs WHERE status = 'QUEUED' ORDER BY id ASC").all();
    const results = [];
    for (const row of queued) {
      results.push(await this.runMigrationJob(row.id, actor));
    }
    return { processedCount: results.length, results };
  }

  listJobs({ status = '' } = {}) {
    const where = status ? 'WHERE j.status = ?' : '';
    const params = status ? [status] : [];
    return this.db
      .prepare(`
        SELECT j.*, p.title, p.external_page_id, p.old_url, p.status AS page_status,
               t.code AS team_code, o.full_name AS owner_name
        FROM migration_jobs j
        JOIN wiki_pages p ON p.id = j.page_id
        LEFT JOIN engineering_teams t ON t.id = p.team_id
        LEFT JOIN users o ON o.id = p.owner_id
        ${where}
        ORDER BY j.id DESC
      `)
      .all(...params);
  }

  listTargetStore() {
    return this.db.prepare('SELECT * FROM migrated_platform_store ORDER BY id DESC').all();
  }

  async getAdapterHealth() {
    return this.adapter.healthCheck();
  }
}

module.exports = { MigrationService };
