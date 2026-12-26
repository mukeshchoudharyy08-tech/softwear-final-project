class AuditService {
  constructor(db) {
    this.db = db;
  }

  record({ actor = null, module, action, entityType, entityId = null, details = {}, ipAddress = null }) {
    const stmt = this.db.prepare(`
      INSERT INTO audit_logs (actor_id, actor_email, actor_role, module, action, entity_type, entity_id, details_json, ip_address)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const res = stmt.run(
      actor ? actor.id : null,
      actor ? actor.email : 'system',
      actor ? actor.role : 'SYSTEM',
      module,
      action,
      entityType,
      entityId !== null && entityId !== undefined ? String(entityId) : null,
      JSON.stringify(details),
      ipAddress
    );
    return Number(res.lastInsertRowid);
  }

  list({ module, action, entityType, search, limit = 100, offset = 0 } = {}) {
    const clauses = [];
    const params = [];
    if (module) {
      clauses.push('module = ?');
      params.push(module);
    }
    if (action) {
      clauses.push('action = ?');
      params.push(action);
    }
    if (entityType) {
      clauses.push('entity_type = ?');
      params.push(entityType);
    }
    if (search) {
      clauses.push('(actor_email LIKE ? OR action LIKE ? OR details_json LIKE ? OR entity_id LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = this.db
      .prepare(`SELECT * FROM audit_logs ${where} ORDER BY id DESC LIMIT ? OFFSET ?`)
      .all(...params, Number(limit), Number(offset));
    const total = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM audit_logs ${where}`)
      .get(...params).cnt;
    return {
      items: rows.map((r) => ({
        ...r,
        details: safeJsonParse(r.details_json, {}),
      })),
      total,
    };
  }
}

function safeJsonParse(str, fallback) {
  try {
    return JSON.parse(str);
  } catch (_) {
    return fallback;
  }
}

module.exports = { AuditService };
