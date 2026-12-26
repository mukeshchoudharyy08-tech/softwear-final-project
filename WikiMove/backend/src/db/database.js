const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const { config } = require('../config/env');

let dbInstance = null;

/**
 * Opens or returns the singleton SQLite database connection.
 * @param {string} [customPath] Optional DB path (e.g. ':memory:' or test file)
 * @returns {DatabaseSync}
 */
function getDb(customPath) {
  if (customPath) {
    const db = new DatabaseSync(customPath);
    db.exec('PRAGMA foreign_keys = ON;');
    db.exec('PRAGMA journal_mode = WAL;');
    return db;
  }
  if (!dbInstance) {
    const dir = path.dirname(config.dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    dbInstance = new DatabaseSync(config.dbPath);
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    dbInstance.exec('PRAGMA journal_mode = WAL;');
  }
  return dbInstance;
}

/**
 * Applies the relational schema from database/schema.sql.
 * @param {DatabaseSync} [db]
 */
function initializeSchema(db = getDb()) {
  const schemaSql = fs.readFileSync(config.schemaPath, 'utf8');
  db.exec(schemaSql);
  return db;
}

/**
 * Runs a callback inside an explicit SQLite transaction.
 * @template T
 * @param {DatabaseSync} db
 * @param {() => T} fn
 * @returns {T}
 */
function withTransaction(db, fn) {
  db.exec('BEGIN IMMEDIATE;');
  try {
    const result = fn();
    db.exec('COMMIT;');
    return result;
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch (_) {
      // ignore rollback errors
    }
    throw err;
  }
}

function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

module.exports = {
  getDb,
  initializeSchema,
  withTransaction,
  closeDb,
};
