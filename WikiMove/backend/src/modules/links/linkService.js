const { AppError } = require('../../middleware/errorHandler');
const { withTransaction } = require('../../db/database');
const { extractInternalLinks } = require('../importer/importService');
const { config } = require('../../config/env');

class LinkService {
  constructor(db, auditService) {
    this.db = db;
    this.auditService = auditService;
  }

  listLinks({ status = '', search = '', limit = 200, offset = 0 } = {}) {
    const clauses = [];
    const params = [];
    if (status) {
      clauses.push('l.status = ?');
      params.push(status);
    }
    if (search) {
      const q = `%${search}%`;
      clauses.push('(l.raw_href LIKE ? OR l.mapped_new_url LIKE ? OR sp.title LIKE ?)');
      params.push(q, q, q);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const items = this.db
      .prepare(`
        SELECT l.*,
               sp.title AS source_title, sp.old_url AS source_old_url, sp.status AS source_status,
               tp.title AS target_title, tp.old_url AS target_old_url, tp.new_url AS target_new_url, tp.status AS target_status
        FROM link_records l
        JOIN wiki_pages sp ON sp.id = l.source_page_id
        LEFT JOIN wiki_pages tp ON tp.id = l.target_page_id
        ${where}
        ORDER BY CASE l.status WHEN 'BROKEN' THEN 1 WHEN 'PENDING' THEN 2 WHEN 'REDIRECTED' THEN 3 ELSE 4 END, l.id DESC
        LIMIT ? OFFSET ?
      `)
      .all(...params, Number(limit), Number(offset));

    const summary = this.db
      .prepare(`
        SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN status = 'VALID' THEN 1 ELSE 0 END) AS valid_count,
          SUM(CASE WHEN status = 'REDIRECTED' THEN 1 ELSE 0 END) AS redirected_count,
          SUM(CASE WHEN status = 'BROKEN' THEN 1 ELSE 0 END) AS broken_count,
          SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) AS pending_count
        FROM link_records
      `)
      .get();

    return { items, summary };
  }

  scanAllPages(actor) {
    const pages = this.db.prepare('SELECT id, content, old_url, new_url, status FROM wiki_pages').all();
    const urlToPage = new Map();
    for (const p of pages) {
      urlToPage.set(p.old_url.toLowerCase(), p);
    }

    let checkedCount = 0;
    let brokenCount = 0;
    let redirectedCount = 0;

    withTransaction(this.db, () => {
      for (const page of pages) {
        const hrefs = extractInternalLinks(page.content, config.oldPlatformBaseUrl);
        for (const href of hrefs) {
          const existing = this.db
            .prepare('SELECT id FROM link_records WHERE source_page_id = ? AND raw_href = ?')
            .get(page.id, href);
          const target = urlToPage.get(href.toLowerCase()) || null;

          let status = 'BROKEN';
          let mappedUrl = null;
          if (target) {
            if (target.status === 'Deleted') {
              status = 'BROKEN';
            } else if (target.new_url) {
              status = 'REDIRECTED';
              mappedUrl = target.new_url;
              redirectedCount++;
            } else {
              status = 'VALID';
            }
          }
          if (status === 'BROKEN') brokenCount++;

          if (existing) {
            this.db
              .prepare(`
                UPDATE link_records
                SET target_page_id = ?, status = ?, mapped_new_url = COALESCE(mapped_new_url, ?), last_checked_at = datetime('now')
                WHERE id = ?
              `)
              .run(target ? target.id : null, status, mappedUrl, existing.id);
          } else {
            this.db
              .prepare(`
                INSERT INTO link_records (source_page_id, raw_href, target_page_id, status, mapped_new_url)
                VALUES (?, ?, ?, ?, ?)
              `)
              .run(page.id, href, target ? target.id : null, status, mappedUrl);
          }
          checkedCount++;
        }
      }

      this.auditService.record({
        actor,
        module: 'LINKS',
        action: 'SCAN_INTERNAL_LINKS',
        entityType: 'link_records',
        details: { checkedCount, brokenCount, redirectedCount },
      });
    });

    return { checkedCount, brokenCount, redirectedCount };
  }

  repairLink(linkId, { mappedNewUrl, targetPageId = null, status = 'REDIRECTED' }, actor) {
    const link = this.db.prepare('SELECT * FROM link_records WHERE id = ?').get(linkId);
    if (!link) throw new AppError(404, 'Link record not found.');
    if (!mappedNewUrl || !String(mappedNewUrl).trim()) {
      throw new AppError(400, 'mappedNewUrl is required to repair a link.');
    }
    if (!['VALID', 'REDIRECTED'].includes(status)) {
      throw new AppError(400, "Repaired link status must be 'VALID' or 'REDIRECTED'.");
    }

    this.db
      .prepare(`
        UPDATE link_records
        SET mapped_new_url = ?, target_page_id = COALESCE(?, target_page_id),
            status = ?, repaired_by = ?, repaired_at = datetime('now'), last_checked_at = datetime('now')
        WHERE id = ?
      `)
      .run(String(mappedNewUrl).trim(), targetPageId, status, actor ? actor.id : null, linkId);

    this.auditService.record({
      actor,
      module: 'LINKS',
      action: 'REPAIR_LINK',
      entityType: 'link_records',
      entityId: linkId,
      details: { rawHref: link.raw_href, mappedNewUrl, status },
    });

    return this.db.prepare('SELECT * FROM link_records WHERE id = ?').get(linkId);
  }
}

module.exports = { LinkService };
