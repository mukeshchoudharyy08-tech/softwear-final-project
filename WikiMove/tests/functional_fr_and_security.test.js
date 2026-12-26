const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { DatabaseSync } = require('node:sqlite');
const { createApp } = require('../backend/src/app');
const { seedDatabase } = require('../database/seed');

function startTestServer() {
  process.env.NODE_ENV = 'test';
  const db = new DatabaseSync(':memory:');
  seedDatabase(db, { demoPageCount: 24 });
  const { app } = createApp(db);

  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        db,
        baseUrl: `http://127.0.0.1:${addr.port}`,
      });
    });
  });
}

async function reqJson(baseUrl, path, { method = 'GET', token = '', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

test('Full E2E API Verification (FR-01 through FR-11, NFR-04 Security, Baseline Numbers)', async () => {
  const { server, db, baseUrl } = await startTestServer();

  try {
    // NFR-04: Reject unauthenticated access
    const unauth = await reqJson(baseUrl, '/api/pages');
    assert.equal(unauth.status, 401);

    // Login as Project Manager
    const loginRes = await reqJson(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: 'pm@wikimove.local', password: 'WikiMove@2026' },
    });
    assert.equal(loginRes.status, 200);
    const pmToken = loginRes.data.token;

    // Login as Team Reviewer (lower privileges)
    const revLogin = await reqJson(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: 'reviewer.team01@wikimove.local', password: 'WikiMove@2026' },
    });
    const revToken = revLogin.data.token;

    // NFR-04: Reviewer cannot import bulk company batches or create users
    const forbiddenUserCreate = await reqJson(baseUrl, '/api/auth/users', {
      method: 'POST',
      token: revToken,
      body: { email: 'x@wikimove.local', password: 'pw', fullName: 'X', role: 'ADMIN' },
    });
    assert.equal(forbiddenUserCreate.status, 403);

    // FR-01: Bulk CSV import with internal link + missing date
    const csvPayload = [
      'external_page_id,title,old_url,last_updated_at,team_code,owner_email,category,content',
      'TEST-101,Keep Target Page,https://legacy-wiki.company.local/pages/test-101,2026-10-01,TEAM-01,reviewer.team01@wikimove.local,Runbooks,Active runbook linking https://legacy-wiki.company.local/pages/test-missing',
      'TEST-102,Age Only Page,https://legacy-wiki.company.local/pages/test-102,2015-01-01,TEAM-01,reviewer.team01@wikimove.local,Architecture,Old but not duplicate',
    ].join('\n');

    const impRes = await reqJson(baseUrl, '/api/import', {
      method: 'POST',
      token: pmToken,
      body: { format: 'CSV', filename: 'test.csv', payload: csvPayload },
    });
    assert.equal(impRes.status, 201);
    assert.equal(impRes.data.importedCount, 2);
    assert.equal(impRes.data.dataSource, 'IMPORTED_CSV');

    // FR-02 & FR-03: Search & filter
    const searchRes = await reqJson(baseUrl, '/api/pages?search=Keep+Target+Page&dataSource=IMPORTED_CSV', { token: pmToken });
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.data.items.length, 1);
    const keepPage = searchRes.data.items[0];

    const ageOnlyRes = await reqJson(baseUrl, '/api/pages?search=Age+Only+Page', { token: pmToken });
    const ageOnlyPage = ageOnlyRes.data.items[0];

    // FR-04: Reassign team & backup owner
    const assignRes = await reqJson(baseUrl, `/api/teams/assign/${keepPage.id}`, {
      method: 'POST',
      token: pmToken,
      body: { teamId: 2, ownerId: keepPage.owner_id, backupOwnerId: 2, reason: 'QA ownership test' },
    });
    assert.equal(assignRes.status, 200);
    assert.equal(assignRes.data.page.team_id, 2);

    // FR-05 Safeguard: Reject DELETE when page is not marked duplicate/obsolete
    const badDelete = await reqJson(baseUrl, `/api/triage/decide/${ageOnlyPage.id}`, {
      method: 'POST',
      token: pmToken,
      body: {
        decision: 'DELETE',
        rationale: 'Trying to delete by age alone',
        isUseful: false,
        hasHistoricalValue: false,
        isDuplicateOrObsolete: false,
        legalRetentionRequired: false,
      },
    });
    assert.equal(badDelete.status, 400);

    // FR-07 Guard: Unapproved page CANNOT enter migration queue
    const blockedQueue = await reqJson(baseUrl, `/api/migration/queue/${keepPage.id}`, {
      method: 'POST',
      token: pmToken,
    });
    assert.equal(blockedQueue.status, 409);

    // FR-05 & FR-06: Submit KEEP decision (pending approval) -> Approve
    const startRev = await reqJson(baseUrl, `/api/triage/start-review/${keepPage.id}`, {
      method: 'POST',
      token: revToken,
    });
    assert.equal(startRev.status, 200);
    assert.equal(startRev.data.page.status, 'Under Review');

    const decRes = await reqJson(baseUrl, `/api/triage/decide/${keepPage.id}`, {
      method: 'POST',
      token: revToken,
      body: {
        decision: 'KEEP',
        rationale: 'Critical active runbook',
        isUseful: true,
        autoApprove: false,
      },
    });
    assert.equal(decRes.status, 201);

    const approveRes = await reqJson(baseUrl, `/api/triage/decisions/${decRes.data.decisionId}/review`, {
      method: 'POST',
      token: pmToken,
      body: { outcome: 'APPROVED', comments: 'Approved by PM' },
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.data.page.status, 'Approved Keep');

    // FR-07 & FR-08: Now enqueue and simulate failure -> retry -> succeed
    const queueRes = await reqJson(baseUrl, `/api/migration/queue/${keepPage.id}`, {
      method: 'POST',
      token: pmToken,
    });
    assert.equal(queueRes.status, 201);
    const jobId = queueRes.data.job.id;

    const failRun = await reqJson(baseUrl, `/api/migration/run/${jobId}`, {
      method: 'POST',
      token: pmToken,
      body: { simulateFailure: true },
    });
    assert.equal(failRun.status, 200);
    assert.equal(failRun.data.job.status, 'FAILED');
    assert.equal(failRun.data.page.status, 'Migration Failed');

    const retryRun = await reqJson(baseUrl, `/api/migration/run/${jobId}`, {
      method: 'POST',
      token: pmToken,
      body: { simulateFailure: false },
    });
    assert.equal(retryRun.status, 200);
    assert.equal(retryRun.data.job.status, 'SUCCEEDED');
    assert.equal(retryRun.data.page.status, 'Migrated');
    assert.ok(retryRun.data.page.new_url.includes('test-101'));

    // FR-09: Scan & repair broken link
    const linkList = await reqJson(baseUrl, '/api/links?status=BROKEN', { token: pmToken });
    assert.equal(linkList.status, 200);
    const broken = linkList.data.items.find((l) => l.raw_href.includes('test-missing'));
    assert.ok(broken);

    const repairRes = await reqJson(baseUrl, `/api/links/${broken.id}/repair`, {
      method: 'POST',
      token: pmToken,
      body: { mappedNewUrl: 'https://knowledge.company.local/wiki/repaired-target', status: 'REDIRECTED' },
    });
    assert.equal(repairRes.status, 200);
    assert.equal(repairRes.data.link.status, 'REDIRECTED');

    // FR-10: Dashboard & Fixed Case Study Baseline consistency
    const dashRes = await reqJson(baseUrl, '/api/reporting/dashboard', { token: pmToken });
    assert.equal(dashRes.status, 200);
    const b = dashRes.data.caseStudyBaseline;
    assert.equal(b.existingPages, 14000);
    assert.equal(b.pagesToKeep, 7000);
    assert.equal(b.triageEffortDays, 350);
    assert.equal(b.migrationEffortDays, 280);
    assert.equal(b.totalEffortDays, 630);
    assert.equal(b.weeklyAvailableEffortDays, 15);
    assert.equal(b.estimatedDurationWeeks, 42);
    assert.equal(b.licenceDeadlineWeeks, 26);
    assert.equal(b.scheduleDelayWeeks, 16);
    assert.equal(b.availableEffortIn26Weeks, 390);
    assert.equal(b.effortShortfallDays, 240);

    // Risk exposure exact order: 4.2, 3.6, 3.0, 2.0
    const riskRes = await reqJson(baseUrl, '/api/risks', { token: pmToken });
    assert.equal(riskRes.status, 200);
    assert.deepEqual(
      riskRes.data.risks.map((r) => r.exposure),
      [4.2, 3.6, 3.0, 2.0]
    );

    // FR-11: Audit logs recorded
    const auditRes = await reqJson(baseUrl, '/api/audit?limit=20', { token: pmToken });
    assert.equal(auditRes.status, 200);
    assert.ok(auditRes.data.total >= 5);
  } finally {
    server.close();
    db.close();
  }
});
