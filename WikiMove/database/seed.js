const { getDb, initializeSchema, withTransaction, closeDb } = require('../backend/src/db/database');
const { hashPassword } = require('../backend/src/modules/auth/cryptoUtil');
const { config } = require('../backend/src/config/env');

const TEAMS = [
  { code: 'TEAM-01', name: 'Engineering Team 01 - Core Platform', slack: '#eng-core-platform' },
  { code: 'TEAM-02', name: 'Engineering Team 02 - Identity & Auth', slack: '#eng-identity' },
  { code: 'TEAM-03', name: 'Engineering Team 03 - Billing & Payments', slack: '#eng-billing' },
  { code: 'TEAM-04', name: 'Engineering Team 04 - Data Pipeline', slack: '#eng-data' },
  { code: 'TEAM-05', name: 'Engineering Team 05 - API Gateway', slack: '#eng-gateway' },
  { code: 'TEAM-06', name: 'Engineering Team 06 - Web Frontend', slack: '#eng-frontend' },
  { code: 'TEAM-07', name: 'Engineering Team 07 - Mobile Apps', slack: '#eng-mobile' },
  { code: 'TEAM-08', name: 'Engineering Team 08 - Cloud Infrastructure', slack: '#eng-infra' },
  { code: 'TEAM-09', name: 'Engineering Team 09 - Security & Compliance', slack: '#eng-security' },
  { code: 'TEAM-10', name: 'Engineering Team 10 - QA & Release', slack: '#eng-qa' },
  { code: 'TEAM-11', name: 'Engineering Team 11 - Search & Analytics', slack: '#eng-search' },
  { code: 'TEAM-12', name: 'Engineering Team 12 - Developer Experience', slack: '#eng-devex' },
];

const DEMO_CATEGORIES = [
  'Architecture',
  'Runbooks',
  'API Docs',
  'Onboarding',
  'Security',
  'Release Notes',
  'Postmortems',
  'Compliance',
];

function seedDatabase(db = getDb(), options = {}) {
  const demoPageCount = Number(options.demoPageCount ?? 120);
  initializeSchema(db);

  const existingTeams = db.prepare('SELECT COUNT(*) AS cnt FROM engineering_teams').get().cnt;
  if (existingTeams > 0 && !options.force) {
    return { skipped: true, message: 'Database already seeded.' };
  }

  return withTransaction(db, () => {
    if (options.force) {
      db.exec(`
        DELETE FROM audit_logs;
        DELETE FROM link_records;
        DELETE FROM migrated_platform_store;
        DELETE FROM migration_jobs;
        DELETE FROM reviews;
        DELETE FROM triage_decisions;
        DELETE FROM page_ownership_history;
        DELETE FROM wiki_pages;
        DELETE FROM import_batches;
        DELETE FROM triage_rules;
        DELETE FROM risks;
        DELETE FROM issues;
        DELETE FROM fallback_milestones;
        DELETE FROM project_settings;
        DELETE FROM users;
        DELETE FROM engineering_teams;
      `);
    }

    // 1. Insert 12 Engineering Teams (each contributes 1 person-day/week)
    const insertTeam = db.prepare(`
      INSERT INTO engineering_teams (code, name, weekly_capacity_days, slack_channel)
      VALUES (?, ?, 1.0, ?)
    `);
    const teamIds = [];
    for (const t of TEAMS) {
      const res = insertTeam.run(t.code, t.name, t.slack);
      teamIds.push(Number(res.lastInsertRowid));
    }

    // 2. Insert role-based users (no invented personal names)
    const defaultPassHash = hashPassword('WikiMove@2026');
    const insertUser = db.prepare(`
      INSERT INTO users (email, password_hash, full_name, role, team_id, is_active)
      VALUES (?, ?, ?, ?, ?, 1)
    `);

    const users = [
      { email: 'cto.sponsor@wikimove.local', name: 'CTO / Project Sponsor (Named Field)', role: 'CTO_SPONSOR', teamId: null },
      { email: 'pm@wikimove.local', name: 'Project Manager (Appointed Owner)', role: 'PROJECT_MANAGER', teamId: null },
      { email: 'writer@wikimove.local', name: 'Technical Writer (3 days/week)', role: 'TECHNICAL_WRITER', teamId: null },
      { email: 'admin@wikimove.local', name: 'System Administrator', role: 'ADMIN', teamId: null },
    ];
    for (let i = 0; i < teamIds.length; i++) {
      users.push({
        email: `reviewer.team${String(i + 1).padStart(2, '0')}@wikimove.local`,
        name: `Team ${String(i + 1).padStart(2, '0')} Reviewer`,
        role: 'TEAM_REVIEWER',
        teamId: teamIds[i],
      });
    }

    const userMap = {};
    const teamReviewerIds = [];
    for (const u of users) {
      const res = insertUser.run(u.email, defaultPassHash, u.name, u.role, u.teamId);
      const id = Number(res.lastInsertRowid);
      userMap[u.email] = id;
      if (u.role === 'TEAM_REVIEWER') {
        teamReviewerIds.push(id);
      }
    }

    // Link each team's lead_user_id to its reviewer
    const updateTeamLead = db.prepare('UPDATE engineering_teams SET lead_user_id = ? WHERE id = ?');
    for (let i = 0; i < teamIds.length; i++) {
      updateTeamLead.run(teamReviewerIds[i], teamIds[i]);
    }

    // 3. Project Settings (including configurable outdated-age threshold & unappointed sponsor/PM labels)
    const insertSetting = db.prepare(`
      INSERT INTO project_settings (key, value, description, requires_cto_approval, updated_by)
      VALUES (?, ?, ?, ?, ?)
    `);
    const settings = [
      ['outdated_age_threshold_days', String(config.defaultOutdatedAgeDays), 'Configurable outdated-age threshold in days (NOT defined in Case Study No. 90; requires CTO approval).', 1],
      ['sponsor_name', '[Pending CTO / Sponsor Sign-Off]', 'Named Sponsor field required by Project Charter.', 1],
      ['project_manager_name', '[Pending Appointed Project Manager]', 'Named Project Manager field required to resolve missing ownership.', 1],
      ['licence_expiry_date', config.licenceExpiryDate, 'Current legacy wiki platform licence expiry target (6 months / ~26 weeks).', 0],
      ['migration_adapter', config.migrationAdapter, 'Configured target platform adapter (local-demo when external credentials unavailable).', 0],
      ['new_platform_base_url', config.newPlatformBaseUrl, 'Destination platform base URL for migrated pages and link mapping.', 0],
      ['old_platform_base_url', config.oldPlatformBaseUrl, 'Legacy platform base URL for source link detection.', 0],
      ['review_cadence_days', '180', 'Operational periodic review cycle (days) for permanent page ownership post-handover.', 0],
    ];
    for (const [k, v, desc, cto] of settings) {
      insertSetting.run(k, v, desc, cto, userMap['pm@wikimove.local']);
    }

    // 4. Configurable Triage Rules (Age alone NEVER triggers deletion!)
    const insertRule = db.prepare(`
      INSERT INTO triage_rules (rule_code, name, description, priority, is_active, conditions_json, recommended_decision, requires_approval, updated_by)
      VALUES (?, ?, ?, ?, 1, ?, ?, 1, ?)
    `);
    const rules = [
      [
        'RULE-01',
        'Legal Retention Protection',
        'Pages subject to legal or compliance retention must never be deleted; keep if useful or archive for retention.',
        1,
        JSON.stringify({ legal_retention_required: true }),
        'ARCHIVE',
      ],
      [
        'RULE-02',
        'Active & Useful Content',
        'Pages confirmed useful and not duplicate/obsolete are marked KEEP for migration.',
        2,
        JSON.stringify({ is_useful: true, is_duplicate_or_obsolete: false }),
        'KEEP',
      ],
      [
        'RULE-03',
        'Historical Reference Preservation',
        'Outdated pages that are no longer operationally active but retain historical/audit value are marked ARCHIVE.',
        3,
        JSON.stringify({ is_useful: false, has_historical_value: true, is_duplicate_or_obsolete: false }),
        'ARCHIVE',
      ],
      [
        'RULE-04',
        'Duplicate or Obsolete Without Value',
        'Confirmed duplicate/obsolete pages with no usefulness, no historical value, and no legal retention may be marked DELETE (never by age alone).',
        4,
        JSON.stringify({ is_useful: false, has_historical_value: false, is_duplicate_or_obsolete: true, legal_retention_required: false }),
        'DELETE',
      ],
      [
        'RULE-05',
        'Insufficient Metadata Fallback',
        'When usefulness or date metadata is missing/insufficient, require MANUAL_REVIEW. Age alone never triggers deletion.',
        5,
        JSON.stringify({ requires_manual_review_on_missing: true }),
        'MANUAL_REVIEW',
      ],
    ];
    const ruleIds = {};
    for (const [code, name, desc, prio, cond, dec] of rules) {
      const r = insertRule.run(code, name, desc, prio, cond, dec, userMap['writer@wikimove.local']);
      ruleIds[code] = Number(r.lastInsertRowid);
    }

    // 5. Four Fixed Case Study Risks (EXACT values and exposure ranking: 4.2, 3.6, 3.0, 2.0)
    const insertRisk = db.prepare(`
      INSERT INTO risks (risk_code, title, description, probability, impact, exposure, priority_rank, owner_role, status, mitigation_plan, monitoring_plan, management_contingency, is_baseline_risk)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    const baselineRisks = [
      [
        'RISK-02',
        'Teams do not review pages',
        'Engineering teams report limited availability and may fail to complete the 14,000-page triage at 1 person-day/team/week.',
        0.6,
        7,
        4.2,
        1,
        'Project Manager & Engineering Team Leads',
        'MITIGATING',
        'Pre-assign pages by team, automate triage queues with batch rules, schedule protected weekly 1-day review blocks, and track team progress visibly.',
        'Weekly team triage burn-down review every Friday; alert when any team falls below 40 pages/week.',
        'Escalate non-participating teams to CTO Sponsor; reallocate Technical Writer capacity to unblock critical pages.',
      ],
      [
        'RISK-01',
        'Licence expires before completion',
        'At 15 person-days/week, 630 person-days require 42 weeks against a 26-week licence deadline (16-week delay, 240 person-day shortfall).',
        0.4,
        9,
        3.6,
        2,
        'CTO / Project Sponsor & Project Manager',
        'MITIGATING',
        'Escalate 240 person-day shortfall immediately; prioritize critical & high-traffic pages first; negotiate short-term licence extension or additional team capacity.',
        'Track weekly remaining effort vs licence-expiry countdown and fallback readiness milestones.',
        'Execute Licence-Expiry Fallback: take complete verified export before week 26, deploy read-only archive backup, and migrate remaining prioritized pages from export.',
      ],
      [
        'RISK-04',
        'No owner after migration',
        'Migrated pages decay again if permanent primary and backup owners are not enforced during and after migration.',
        0.5,
        6,
        3.0,
        3,
        'Technical Writer & Engineering Team Leads',
        'OPEN',
        'Enforce mandatory primary owner, backup owner, and 180-day review cadence on every Approved Keep page before migration.',
        'Monthly automated audit of orphaned pages and overdue operational review dates.',
        'Reassign unowned pages to team lead automatically and flag in Operations handoff governance report.',
      ],
      [
        'RISK-03',
        'Broken links after migration',
        'Internal wiki cross-links break when legacy URLs change on the new knowledge platform.',
        0.5,
        4,
        2.0,
        4,
        'Migration Engineer & Technical Writer',
        'MONITORED',
        'Run automated link scanner pre- and post-migration; maintain old-to-new URL redirect mapping table.',
        'Continuous Link Validation dashboard tracking Valid, Broken, and Redirected percentages toward 100% target.',
        'Auto-rewrite matched links via URL map and route unresolved links to team owners for manual repair.',
      ],
    ];
    for (const r of baselineRisks) {
      insertRisk.run(...r);
    }

    // 6. Separate Issue Log (Problems that have ALREADY occurred in the case study context)
    const insertIssue = db.prepare(`
      INSERT INTO issues (issue_code, title, description, severity, status, owner_role, resolution_notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const baselineIssues = [
      [
        'ISS-01',
        'No formally appointed Project Owner at project start',
        'Problem statement confirms nobody owns the project except a part-time Technical Writer.',
        'CRITICAL',
        'IN_PROGRESS',
        'CTO / Project Sponsor',
        'Charter defines explicit CTO Sponsor and Project Manager fields awaiting formal sign-off.',
      ],
      [
        'ISS-02',
        'Approx. 50% of 14,000 pages accumulated over 11 years are outdated',
        'Historical lack of ownership caused roughly 7,000 pages to decay prior to migration.',
        'HIGH',
        'IN_PROGRESS',
        'Technical Writer',
        'Triage rules and mandatory operational review cadence configured in WikiMove.',
      ],
      [
        'ISS-03',
        '240 person-day capacity shortfall against 26-week licence deadline',
        'Fixed capacity (15 person-days/week = 390 person-days in 26 weeks) is 240 person-days short of 630 person-days required (42 weeks).',
        'CRITICAL',
        'OPEN',
        'CTO / Project Sponsor',
        'Escalated in Executive Dashboard and Risk Register; fallback export milestones created.',
      ],
    ];
    for (const iss of baselineIssues) {
      insertIssue.run(...iss);
    }

    // 7. Licence-Expiry Fallback Milestones
    const insertMilestone = db.prepare(`
      INSERT INTO fallback_milestones (code, title, description, status, owner_role, due_week, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const milestones = [
      ['FB-01', 'Escalate 240 person-day shortfall to CTO/Sponsor', 'Present 42-week vs 26-week capacity math and request additional capacity or extension.', 'IN_PROGRESS', 'Project Manager', 2, 'Included in Project Charter and Executive Dashboard.'],
      ['FB-02', 'Prioritise critical & high-usage pages for Wave 1', 'Tag mission-critical runbooks, security docs, and high-view pages for first migration wave.', 'IN_PROGRESS', 'Technical Writer', 4, 'Supports is_critical and monthly_views sorting.'],
      ['FB-03', 'Negotiate legacy platform licence extension', 'Explore 16-week bridge extension or reduced read-only tier with vendor.', 'NOT_STARTED', 'CTO / Project Sponsor', 8, 'Vendor quote pending.'],
      ['FB-04', 'Verify complete full-platform export pipeline', 'Test automated full export (HTML/Markdown/JSON + attachments) with checksum verification.', 'NOT_STARTED', 'System Administrator', 18, 'Must be tested 8 weeks before expiry.'],
      ['FB-05', 'Stand up read-only archive backup', 'Deploy searchable read-only archive accessible to all 12 teams if licence expires.', 'NOT_STARTED', 'System Administrator', 22, 'Contingency archive environment.'],
      ['FB-06', 'Execute final pre-expiry full snapshot before Week 26', 'Lock final verified export prior to legacy platform shutdown.', 'NOT_STARTED', 'Project Manager', 25, 'Hard gate before Week 26 expiry.'],
    ];
    for (const m of milestones) {
      insertMilestone.run(...m);
    }

    // 8. Synthetic Demonstration Dataset (clearly marked data_source = 'SYNTHETIC_DEMO')
    const batchRes = db.prepare(`
      INSERT INTO import_batches (source_format, data_source, filename, total_records, imported_count, failed_count, imported_by)
      VALUES ('SEED', 'SYNTHETIC_DEMO', 'synthetic_demo_dataset.seed', ?, ?, 0, ?)
    `).run(demoPageCount, demoPageCount, userMap['admin@wikimove.local']);
    const batchId = Number(batchRes.lastInsertRowid);

    const insertPage = db.prepare(`
      INSERT INTO wiki_pages (
        external_page_id, title, content, old_url, new_url, last_updated_at, date_status,
        team_id, owner_id, backup_owner_id, category, tags_json, attachments_json,
        status, data_source, import_batch_id, is_useful, has_historical_value,
        is_duplicate_or_obsolete, legal_retention_required, is_critical, monthly_views, next_review_due_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'SYNTHETIC_DEMO', ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertOwnership = db.prepare(`
      INSERT INTO page_ownership_history (page_id, owner_id, backup_owner_id, team_id, assigned_by, reason)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const insertTriage = db.prepare(`
      INSERT INTO triage_decisions (page_id, decision, rule_id, rationale, decided_by, approval_status, approved_by, approved_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertReview = db.prepare(`
      INSERT INTO reviews (page_id, reviewer_id, outcome, recommended_decision, comments, checklist_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const insertMigrationJob = db.prepare(`
      INSERT INTO migration_jobs (page_id, adapter_name, status, attempt_count, target_url, target_external_id, payload_checksum, error_message, queued_by, started_at, completed_at)
      VALUES (?, 'local-demo', ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertTargetStore = db.prepare(`
      INSERT INTO migrated_platform_store (source_page_id, target_external_id, target_url, title, content, metadata_json, attachments_json)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const now = new Date('2026-12-17T00:00:00Z');
    const createdPageIds = [];

    for (let i = 1; i <= demoPageCount; i++) {
      const teamIdx = (i - 1) % teamIds.length;
      const teamId = teamIds[teamIdx];
      const ownerId = teamReviewerIds[teamIdx];
      const backupOwnerId = teamReviewerIds[(teamIdx + 1) % teamReviewerIds.length];
      const category = DEMO_CATEGORIES[(i - 1) % DEMO_CATEGORIES.length];
      const extId = `DEMO-WIKI-${String(i).padStart(5, '0')}`;
      const oldUrl = `${config.oldPlatformBaseUrl}/pages/${extId.toLowerCase()}`;

      // Distribute age from 15 days to 3600 days (~10 years) + a couple missing dates
      let lastUpdatedAt = null;
      let dateStatus = 'VALID';
      if (i % 30 === 0) {
        lastUpdatedAt = null;
        dateStatus = 'MISSING';
      } else {
        const daysAgo = (i % 2 === 0) ? (30 + (i * 3) % 300) : (400 + (i * 29) % 3200);
        const dt = new Date(now.getTime() - daysAgo * 86400000);
        lastUpdatedAt = dt.toISOString().slice(0, 10);
      }

      // Distribute realistic workflow statuses across the 13 lifecycle states
      let status = 'Pending Review';
      let newUrl = null;
      let isUseful = i % 2 === 0 ? 1 : 0;
      let hasHistorical = i % 5 === 0 ? 1 : 0;
      let isDupObs = (i % 2 === 1 && i % 5 !== 0) ? 1 : 0;
      let legalRetention = i % 15 === 0 ? 1 : 0;
      let isCritical = i % 6 === 0 ? 1 : 0;

      const mod = i % 12;
      if (mod === 0) status = 'Imported';
      else if (mod === 1 || mod === 2) status = 'Pending Review';
      else if (mod === 3) status = 'Under Review';
      else if (mod === 4) { status = 'Approved Keep'; isUseful = 1; isDupObs = 0; }
      else if (mod === 5) { status = 'Queued for Migration'; isUseful = 1; isDupObs = 0; }
      else if (mod === 6 || mod === 7) {
        status = 'Migrated';
        isUseful = 1;
        isDupObs = 0;
        newUrl = `${config.newPlatformBaseUrl}/${TEAMS[teamIdx].code.toLowerCase()}/${extId.toLowerCase()}`;
      }
      else if (mod === 8) { status = 'Migration Failed'; isUseful = 1; isDupObs = 0; }
      else if (mod === 9) { status = 'Archived'; isUseful = 0; hasHistorical = 1; isDupObs = 0; }
      else if (mod === 10) { status = 'Deleted'; isUseful = 0; hasHistorical = 0; isDupObs = 1; legalRetention = 0; }
      else if (mod === 11) { status = 'Needs Re-review'; isUseful = null; }

      const nextLinkTarget = `DEMO-WIKI-${String(((i) % demoPageCount) + 1).padStart(5, '0')}`;
      const content = `[SYNTHETIC DEMO RECORD] ${category} documentation for ${TEAMS[teamIdx].name}. See related page: ${config.oldPlatformBaseUrl}/pages/${nextLinkTarget.toLowerCase()}.`;

      const pageRes = insertPage.run(
        extId,
        `[Demo] ${category}: ${TEAMS[teamIdx].code} Guide #${i}`,
        content,
        oldUrl,
        newUrl,
        lastUpdatedAt,
        dateStatus,
        teamId,
        ownerId,
        backupOwnerId,
        category,
        JSON.stringify([category.toLowerCase().replace(/\s+/g, '-'), TEAMS[teamIdx].code.toLowerCase(), 'synthetic-demo']),
        JSON.stringify(i % 4 === 0 ? [`diagram-${i}.svg`] : []),
        status,
        batchId,
        isUseful,
        hasHistorical,
        isDupObs,
        legalRetention,
        isCritical,
        (i * 17) % 850,
        '2027-06-01'
      );
      const pageId = Number(pageRes.lastInsertRowid);
      createdPageIds.push({ pageId, extId, oldUrl, newUrl, status, teamId, ownerId, category, title: `[Demo] ${category}: ${TEAMS[teamIdx].code} Guide #${i}`, content });

      insertOwnership.run(pageId, ownerId, backupOwnerId, teamId, userMap['pm@wikimove.local'], 'Initial synthetic demo assignment');

      if (['Approved Keep', 'Queued for Migration', 'Migrated', 'Migration Failed'].includes(status)) {
        insertTriage.run(pageId, 'KEEP', ruleIds['RULE-02'], 'Verified useful operational documentation.', ownerId, 'APPROVED', userMap['writer@wikimove.local'], now.toISOString());
        insertReview.run(pageId, ownerId, 'APPROVED', 'KEEP', 'Reviewed and approved for migration.', JSON.stringify({ ownerVerified: true, contentChecked: true }));
      } else if (status === 'Archived') {
        insertTriage.run(pageId, 'ARCHIVE', ruleIds['RULE-03'], 'Retained for historical/audit reference.', ownerId, 'APPROVED', userMap['writer@wikimove.local'], now.toISOString());
        insertReview.run(pageId, ownerId, 'APPROVED', 'ARCHIVE', 'Historical reference archived.', JSON.stringify({ ownerVerified: true }));
      } else if (status === 'Deleted') {
        insertTriage.run(pageId, 'DELETE', ruleIds['RULE-04'], 'Confirmed duplicate/obsolete with no retention requirement.', ownerId, 'APPROVED', userMap['writer@wikimove.local'], now.toISOString());
        insertReview.run(pageId, ownerId, 'APPROVED', 'DELETE', 'Confirmed obsolete duplicate.', JSON.stringify({ duplicateConfirmed: true }));
      } else if (status === 'Needs Re-review') {
        insertReview.run(pageId, ownerId, 'NEEDS_REREVIEW', null, 'Insufficient metadata; requires manual SME review.', JSON.stringify({}));
      }

      if (status === 'Queued for Migration') {
        insertMigrationJob.run(pageId, 'QUEUED', 0, null, null, null, null, userMap['pm@wikimove.local'], null, null);
      } else if (status === 'Migrated') {
        const targetExt = `NEW-${extId}`;
        insertMigrationJob.run(pageId, 'SUCCEEDED', 1, newUrl, targetExt, `sha256-demo-${i}`, null, userMap['pm@wikimove.local'], now.toISOString(), now.toISOString());
        insertTargetStore.run(pageId, targetExt, newUrl, `[Demo] ${category}: ${TEAMS[teamIdx].code} Guide #${i}`, content, JSON.stringify({ teamId, ownerId, category }), JSON.stringify([]));
      } else if (status === 'Migration Failed') {
        insertMigrationJob.run(pageId, 'FAILED', 1, null, null, null, 'Demo simulated timeout on attachment checksum validation; ready to retry.', userMap['pm@wikimove.local'], now.toISOString(), now.toISOString());
      }
    }

    // 9. Populate internal Link Records between demo pages (Valid, Broken, Redirected)
    const insertLink = db.prepare(`
      INSERT INTO link_records (source_page_id, raw_href, target_page_id, status, mapped_new_url)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (let i = 0; i < createdPageIds.length; i++) {
      const src = createdPageIds[i];
      const tgt = createdPageIds[(i + 1) % createdPageIds.length];
      let linkStatus = 'PENDING';
      let mapped = null;
      if (src.status === 'Migrated' && tgt.status === 'Migrated') {
        linkStatus = 'REDIRECTED';
        mapped = tgt.newUrl;
      } else if (src.status === 'Migrated' && (tgt.status === 'Deleted' || tgt.status === 'Migration Failed')) {
        linkStatus = 'BROKEN';
      } else if (tgt.status === 'Migrated') {
        linkStatus = 'VALID';
        mapped = tgt.newUrl;
      } else if (i % 11 === 0) {
        linkStatus = 'BROKEN';
      } else {
        linkStatus = 'VALID';
      }
      insertLink.run(src.pageId, tgt.oldUrl, tgt.pageId, linkStatus, mapped);
    }

    // 10. Initial Audit Log entries
    const insertAudit = db.prepare(`
      INSERT INTO audit_logs (actor_id, actor_email, actor_role, module, action, entity_type, entity_id, details_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertAudit.run(
      userMap['admin@wikimove.local'],
      'admin@wikimove.local',
      'ADMIN',
      'IMPORT',
      'SEED_SYNTHETIC_DEMO',
      'import_batches',
      String(batchId),
      JSON.stringify({ recordCount: demoPageCount, note: 'Synthetic demo records seeded separately from real company exports.' })
    );

    return {
      skipped: false,
      teams: teamIds.length,
      users: users.length,
      demoPages: demoPageCount,
    };
  });
}

if (require.main === module) {
  const force = process.argv.includes('--force');
  const scaleArg = process.argv.find((a) => a.startsWith('--count='));
  const demoPageCount = scaleArg ? Number(scaleArg.split('=')[1]) : 120;
  const db = getDb();
  const result = seedDatabase(db, { force, demoPageCount });
  console.log('Seed result:', result);
  closeDb();
}

module.exports = { seedDatabase };
