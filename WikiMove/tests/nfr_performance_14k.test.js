const test = require('node:test');
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const { seedDatabase } = require('../database/seed');
const { PageService } = require('../backend/src/modules/pages/pageService');
const { AuditService } = require('../backend/src/modules/audit/auditService');

test('NFR-02: 95% of search requests complete within 2000ms on a 14,000-page dataset', () => {
  const db = new DatabaseSync(':memory:');
  const tSeed = Date.now();
  seedDatabase(db, { demoPageCount: 14000, force: true });
  const seedMs = Date.now() - tSeed;

  const pageCount = db.prepare('SELECT COUNT(*) AS cnt FROM wiki_pages').get().cnt;
  assert.equal(pageCount, 14000);

  const pageService = new PageService(db, new AuditService(db));
  const queries = [
    { search: 'Architecture' },
    { search: 'Runbooks', teamId: '1' },
    { status: 'Pending Review' },
    { status: 'Migrated', teamId: '6' },
    { ageFilter: 'outdated' },
    { ageFilter: 'recent', category: 'Security' },
    { ageFilter: 'missing' },
    { search: 'Guide #7500' },
    { category: 'Compliance', status: 'Archived' },
    { isCritical: '1' },
    { search: 'TEAM-05', ageFilter: 'outdated' },
    { search: 'Postmortems', status: 'Under Review' },
    { teamId: '12', ageFilter: 'recent' },
    { search: 'synthetic-demo', limit: 50, offset: 500 },
    { search: '09999' },
    { status: 'Approved Keep' },
    { status: 'Needs Re-review' },
    { ownerId: '5', category: 'API Docs' },
    { dataSource: 'SYNTHETIC_DEMO', status: 'Deleted' },
    { search: 'Onboarding', teamId: '3' },
  ];

  const durations = queries.map((q) => {
    const start = performance.now();
    const res = pageService.searchPages(q);
    const elapsed = performance.now() - start;
    assert.ok(Array.isArray(res.items));
    return elapsed;
  });

  const sorted = [...durations].sort((a, b) => a - b);
  const p95 = sorted[Math.floor(sorted.length * 0.95) - 1];
  const maxMs = sorted[sorted.length - 1];
  const withinBudget = durations.filter((ms) => ms <= 2000).length;
  const passPct = (withinBudget / durations.length) * 100;

  console.log(
    `NFR-02 14k benchmark -> seed=${seedMs}ms, queries=${durations.length}, p95=${p95.toFixed(2)}ms, max=${maxMs.toFixed(2)}ms, <=2000ms=${passPct}%`
  );

  assert.ok(passPct >= 95, `Expected >=95% under 2000ms, got ${passPct}%`);
  db.close();
});
