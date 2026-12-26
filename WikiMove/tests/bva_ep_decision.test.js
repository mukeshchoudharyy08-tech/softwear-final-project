const test = require('node:test');
const assert = require('node:assert/strict');
const { evaluatePageDate } = require('../backend/src/modules/pages/pageService');
const { evaluateTriageDecisionTable } = require('../backend/src/modules/triage/triageService');

function dateDaysAgo(days, ref = new Date('2026-12-17T00:00:00Z')) {
  return new Date(ref.getTime() - days * 86400000).toISOString().slice(0, 10);
}

const REF_DATE = new Date('2026-12-17T00:00:00Z');

test('BVA-01: Configurable outdated-age threshold T=365 boundary (T-1, T, T+1)', () => {
  const T = 365;
  const rMinus1 = evaluatePageDate(dateDaysAgo(T - 1, REF_DATE), T, REF_DATE);
  assert.equal(rMinus1.dateStatus, 'VALID');
  assert.equal(rMinus1.ageDays, 364);
  assert.equal(rMinus1.isOutdated, false);
  assert.equal(rMinus1.partition, 'VALID_RECENT');

  const rExact = evaluatePageDate(dateDaysAgo(T, REF_DATE), T, REF_DATE);
  assert.equal(rExact.dateStatus, 'VALID');
  assert.equal(rExact.ageDays, 365);
  assert.equal(rExact.isOutdated, true);
  assert.equal(rExact.partition, 'VALID_OUTDATED');

  const rPlus1 = evaluatePageDate(dateDaysAgo(T + 1, REF_DATE), T, REF_DATE);
  assert.equal(rPlus1.dateStatus, 'VALID');
  assert.equal(rPlus1.ageDays, 366);
  assert.equal(rPlus1.isOutdated, true);
  assert.equal(rPlus1.partition, 'VALID_OUTDATED');
});

test('BVA-02: Threshold configurability (T=180 days)', () => {
  const T = 180;
  assert.equal(evaluatePageDate(dateDaysAgo(179, REF_DATE), T, REF_DATE).isOutdated, false);
  assert.equal(evaluatePageDate(dateDaysAgo(180, REF_DATE), T, REF_DATE).isOutdated, true);
  assert.equal(evaluatePageDate(dateDaysAgo(181, REF_DATE), T, REF_DATE).isOutdated, true);
});

test('EP-01: Missing and invalid date equivalence partitions', () => {
  for (const missingVal of [null, undefined, '', '   ']) {
    const res = evaluatePageDate(missingVal, 365, REF_DATE);
    assert.equal(res.dateStatus, 'MISSING');
    assert.equal(res.partition, 'MISSING_DATE');
    assert.equal(res.isOutdated, null);
  }

  for (const invalidVal of ['not-a-date', '2026-02-30', '2026-13-01', '17/12/2026', '2099-01-01']) {
    const res = evaluatePageDate(invalidVal, 365, REF_DATE);
    assert.equal(res.dateStatus, 'INVALID');
    assert.equal(res.partition, 'INVALID_DATE');
    assert.equal(res.isOutdated, null);
  }
});

test('DT-01: Decision Table rules for KEEP / ARCHIVE / DELETE / MANUAL_REVIEW', () => {
  // Useful & recent -> KEEP
  assert.equal(
    evaluateTriageDecisionTable({ isUseful: true, isOutdated: false }).recommendation,
    'KEEP'
  );

  // Useful & outdated -> STILL KEEP (age alone never discards useful content)
  assert.equal(
    evaluateTriageDecisionTable({ isUseful: true, isOutdated: true }).recommendation,
    'KEEP'
  );

  // Not useful, outdated, NOT duplicate/obsolete, NO historical value -> MANUAL_REVIEW (age alone never deletes)
  assert.equal(
    evaluateTriageDecisionTable({
      isUseful: false,
      isOutdated: true,
      hasHistoricalValue: false,
      isDuplicateOrObsolete: false,
      legalRetentionRequired: false,
    }).recommendation,
    'MANUAL_REVIEW'
  );

  // Not useful, legal retention required, even if duplicate/obsolete -> ARCHIVE
  assert.equal(
    evaluateTriageDecisionTable({
      isUseful: false,
      isOutdated: true,
      hasHistoricalValue: false,
      isDuplicateOrObsolete: true,
      legalRetentionRequired: true,
    }).recommendation,
    'ARCHIVE'
  );

  // Not useful, has historical value -> ARCHIVE
  assert.equal(
    evaluateTriageDecisionTable({
      isUseful: false,
      isOutdated: true,
      hasHistoricalValue: true,
      isDuplicateOrObsolete: false,
      legalRetentionRequired: false,
    }).recommendation,
    'ARCHIVE'
  );

  // Not useful, no historical, no legal retention, duplicate/obsolete -> DELETE
  assert.equal(
    evaluateTriageDecisionTable({
      isUseful: false,
      isOutdated: true,
      hasHistoricalValue: false,
      isDuplicateOrObsolete: true,
      legalRetentionRequired: false,
    }).recommendation,
    'DELETE'
  );

  // Missing usefulness or missing date -> MANUAL_REVIEW
  assert.equal(
    evaluateTriageDecisionTable({
      isUseful: null,
      isOutdated: null,
      dateStatus: 'MISSING',
    }).recommendation,
    'MANUAL_REVIEW'
  );
});
