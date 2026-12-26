const crypto = require('crypto');
const { PlatformAdapter } = require('./PlatformAdapter');

/**
 * Local demonstrable platform adapter.
 * Used when external platform credentials/APIs are not configured; persists migrated
 * pages into `migrated_platform_store` locally rather than claiming external cloud integration.
 */
class LocalDemoPlatformAdapter extends PlatformAdapter {
  constructor(db, newBaseUrl) {
    super('local-demo');
    this.db = db;
    this.newBaseUrl = newBaseUrl;
  }

  async migratePage(pagePayload, options = {}) {
    if (options.simulateFailure) {
      return {
        success: false,
        errorMessage: 'Simulated adapter failure for QA retry/recovery verification.',
      };
    }

    if (!pagePayload || !pagePayload.title || !pagePayload.external_page_id) {
      return {
        success: false,
        errorMessage: 'Invalid migration payload: missing title or external_page_id.',
      };
    }

    const teamSlug = (pagePayload.team_code || 'unassigned').toLowerCase();
    const pageSlug = pagePayload.external_page_id.toLowerCase().replace(/[^a-z0-9-_]/g, '-');
    const targetExternalId = `NEW-${pagePayload.external_page_id}`;
    const targetUrl = `${this.newBaseUrl}/${teamSlug}/${pageSlug}`;
    const metadata = {
      teamId: pagePayload.team_id,
      ownerId: pagePayload.owner_id,
      backupOwnerId: pagePayload.backup_owner_id,
      category: pagePayload.category,
      tags: pagePayload.tags_json,
      originalUrl: pagePayload.old_url,
      lastUpdatedAt: pagePayload.last_updated_at,
    };

    const checksum = crypto
      .createHash('sha256')
      .update(`${pagePayload.title}|${pagePayload.content}|${JSON.stringify(metadata)}`)
      .digest('hex');

    this.db
      .prepare(`
        INSERT INTO migrated_platform_store (source_page_id, target_external_id, target_url, title, content, metadata_json, attachments_json, migrated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
        ON CONFLICT(source_page_id) DO UPDATE SET
          target_external_id = excluded.target_external_id,
          target_url = excluded.target_url,
          title = excluded.title,
          content = excluded.content,
          metadata_json = excluded.metadata_json,
          attachments_json = excluded.attachments_json,
          migrated_at = datetime('now')
      `)
      .run(
        pagePayload.id,
        targetExternalId,
        targetUrl,
        pagePayload.title,
        pagePayload.content || '',
        JSON.stringify(metadata),
        pagePayload.attachments_json || '[]'
      );

    return {
      success: true,
      targetExternalId,
      targetUrl,
      checksum,
    };
  }

  async healthCheck() {
    return {
      adapter: this.name,
      mode: 'local-demonstration',
      ready: true,
      note: 'Persists migrated records to local SQLite migrated_platform_store (external credentials not configured).',
    };
  }
}

module.exports = { LocalDemoPlatformAdapter };
