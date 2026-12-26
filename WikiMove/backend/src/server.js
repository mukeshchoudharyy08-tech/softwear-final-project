const { createApp } = require('./app');
const { config } = require('./config/env');
const { seedDatabase } = require('../../database/seed');

const { app, db } = createApp();

// Auto-seed if database has zero teams (fresh setup)
seedDatabase(db, { demoPageCount: 120 });

app.listen(config.port, () => {
  console.log(`WikiMove backend listening on http://localhost:${config.port}`);
  console.log(`API docs available at http://localhost:${config.port}/api/docs`);
});
