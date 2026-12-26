const { getDb, initializeSchema, closeDb } = require('../backend/src/db/database');

function main() {
  const db = getDb();
  initializeSchema(db);
  console.log('WikiMove database schema initialized successfully.');
  closeDb();
}

if (require.main === module) {
  main();
}
