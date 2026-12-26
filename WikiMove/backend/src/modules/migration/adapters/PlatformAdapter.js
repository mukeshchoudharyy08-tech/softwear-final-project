/**
 * Abstract interface for target knowledge-base platform adapters.
 * Keeps MigrationService decoupled from vendor-specific APIs.
 */
class PlatformAdapter {
  constructor(name) {
    this.name = name;
  }

  /**
   * @param {object} pagePayload
   * @returns {Promise<{success: boolean, targetExternalId?: string, targetUrl?: string, checksum?: string, errorMessage?: string}>}
   */
  async migratePage(pagePayload) {
    throw new Error('PlatformAdapter.migratePage must be implemented by subclass.');
  }

  async healthCheck() {
    return { adapter: this.name, mode: 'abstract', ready: false };
  }
}

module.exports = { PlatformAdapter };
