# Software Test Plan
## WikiMove – Case Study No. 90

---

## 1. Test Scope & Strategy
This Test Plan covers systematic black-box and integration verification of WikiMove across all **11 Functional Requirements (FR-01 to FR-11)**, **6 Non-Functional Requirements (NFR-01 to NFR-06)**, and critical business-rule invariants (age-alone never triggers deletion; only `Approved Keep` enters the migration queue).

---

## 2. Boundary Value Analysis (BVA) — Page `last_updated_at` Age Field

> [!NOTE]
> The Case Study No. 90 Problem Statement does **not** define a numeric outdated-age threshold. WikiMove implements the threshold `T` as a **configurable project setting** (`outdated_age_threshold_days`, requiring CTO approval), with default `T = 365 days` (and verified with alternative `T = 180 days`). Classification rule: `age_days >= T` -> `Outdated`; `age_days < T` -> `Recent`.

Reference Evaluation Date: `2026-12-17` | Default Configurable Threshold `T = 365 days`.

| BVA Case | Input Condition | Age (days) | Input Date (`T=365`) | Expected Result |
| :--- | :--- | :--- | :--- | :--- |
| **BVA-01a** | `T - 1` (Just below boundary) | 364 | `2025-12-18` | `dateStatus = 'VALID'`, `isOutdated = false` (`VALID_RECENT`) |
| **BVA-01b** | `T` (Exact boundary) | 365 | `2025-12-17` | `dateStatus = 'VALID'`, `isOutdated = true` (`VALID_OUTDATED`) |
| **BVA-01c** | `T + 1` (Just above boundary) | 366 | `2025-12-16` | `dateStatus = 'VALID'`, `isOutdated = true` (`VALID_OUTDATED`) |
| **BVA-02a/b/c** | Reconfigured `T = 180` (`179 / 180 / 181`) | 179 / 180 / 181 | `2026-06-21 / 20 / 19` | `false / true / true` |
| **BVA-03** | Missing timestamp | `null` | `""` or `null` | `dateStatus = 'MISSING'`, `isOutdated = null`, requires manual review |
| **BVA-04** | Invalid calendar / future timestamp | `null` | `"2026-02-30"`, `"2099-01-01"` | `dateStatus = 'INVALID'`, `isOutdated = null`, requires manual review |

---

## 3. Equivalence Partitioning (EP) — `last_updated_at` Field

| Partition ID | Equivalence Class | Representative Test Input | Expected Output | Actual Result |
| :--- | :--- | :--- | :--- | :--- |
| **EP-01** | Valid Recent Dates (`0 <= age < T`) | `"2026-12-16"` (1 day), `"2025-12-18"` (364 days) | `VALID`, `isOutdated = false`, eligible for `KEEP` if useful | **Passed** (`bva_ep_decision.test.js`) |
| **EP-02** | Valid Outdated Dates (`age >= T`) | `"2025-12-17"` (365 days), `"2015-01-01"` (4,368 days) | `VALID`, `isOutdated = true`, flagged outdated (never deleted by age alone) | **Passed** (`bva_ep_decision.test.js`) |
| **EP-03** | Missing Dates | `null`, `undefined`, `""`, `"   "` | `MISSING`, `isOutdated = null`, Decision Table routes to `MANUAL_REVIEW` | **Passed** (`bva_ep_decision.test.js`) |
| **EP-04** | Invalid Dates | `"not-a-date"`, `"2026-02-30"`, `"17/12/2026"`, `"2099-01-01"` | `INVALID`, `isOutdated = null`, Decision Table routes to `MANUAL_REVIEW` | **Passed** (`bva_ep_decision.test.js`) |

---

## 4. Decision Table — `KEEP` / `ARCHIVE` / `DELETE` Triage Rules

Rules consider: **C1: Content Usefulness**, **C2: Outdated Age**, **C3: Historical Value**, **C4: Duplicate/Obsolete**, **C5: Legal Retention**, **C6: Metadata/Date Validity & Approval**.
**Invariant:** Age (`C2 = Y`) alone **never** produces `DELETE`. Insufficient data produces `MANUAL_REVIEW` (`Needs Re-review`).

| Condition / Action | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **C1: Content Useful?** | Y | Y | N | N | N | N | `null` | Y/N |
| **C2: Outdated (`age >= T`)?** | N | Y | Y/N | Y/N | Y/N | Y/N | — | — |
| **C3: Historical / Audit Value?** | — | — | Y/N | Y | N | N | — | — |
| **C4: Duplicate or Obsolete?** | N | N | Y/N | N | Y | N | — | Y |
| **C5: Legal Retention Required?** | — | — | Y | N | N | N | — | — |
| **C6: Date/Metadata Complete?** | Y | Y | Y/N | Y | Y | Y | N | Y |
| **Action: Triage Recommendation** | **KEEP** | **KEEP** | **ARCHIVE** | **ARCHIVE** | **DELETE** | **MANUAL_REVIEW** | **MANUAL_REVIEW** | **MANUAL_REVIEW** |
| **Requires Reviewer Approval?** | Yes | Yes | Yes | Yes | Yes | Manual SME | Manual SME | Manual SME |

*(Note: R8 handles conflicting metadata where a page is marked both useful and duplicate/obsolete, forcing `MANUAL_REVIEW`.)*

---

## 5. System Test Cases (FR-01 to FR-11 & NFRs)

| Test ID | Req ID | Test Objective | Preconditions | Test Input | Expected Result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-FR01-01** | FR-01 | Bulk CSV import & source tagging | Authenticated PM/Admin | 2-row CSV (`TEST-101`, `TEST-102`) | HTTP 201, `importedCount = 2`, `dataSource = 'IMPORTED_CSV'`, links extracted. |
| **TC-FR02-01** | FR-02 | Page metadata persistence & detail inspection | Imported page exists | `GET /api/pages/:id`, `PATCH /api/pages/:id` | Returns full metadata, tags, dates, history; metadata updates persisted. |
| **TC-FR03-01** | FR-03 | Multi-criteria search & filter | Pages seeded/imported | `?search=Keep+Target+Page&dataSource=IMPORTED_CSV` | Returns matching records only with query timing. |
| **TC-FR04-01** | FR-04 | Reassign team & backup owner | Page + Teams 1..12 exist | `POST /api/teams/assign/:id` (`teamId=2, backupOwnerId=2`) | Team & backup owner updated; `page_ownership_history` row added. |
| **TC-FR05-01** | FR-05 | Prevent deletion by age alone | Outdated non-duplicate page (`2015-01-01`) | `POST /api/triage/decide/:id` (`decision=DELETE, isDuplicateOrObsolete=false`) | Rejected with HTTP 400 policy violation. |
| **TC-FR06-01** | FR-06 | Review workflow & approval | Page in `Pending Review` | `start-review` -> `decide(KEEP, autoApprove=false)` -> `review(APPROVED)` | Transitions `Pending Review` -> `Under Review` -> `Approved Keep`. |
| **TC-FR07-01** | FR-07 | Block unapproved page from migration queue | Page in `Pending Review` | `POST /api/migration/queue/:id` | Rejected with HTTP 409 (`FR-07 Guard`). |
| **TC-FR08-01** | FR-08 | Migration failure simulation & retry | Page in `Approved Keep` | Enqueue -> `run(simulateFailure=true)` -> `run(simulateFailure=false)` | Fails to `Migration Failed`, then retries to `Migrated` with `new_url`. |
| **TC-FR09-01** | FR-09 | Broken link detection & repair | Page links to missing URL | `GET /api/links?status=BROKEN` -> `POST /api/links/:id/repair` | Broken link found and repaired to `REDIRECTED` with `mapped_new_url`. |
| **TC-FR10-01** | FR-10 | Dashboard KPI & baseline consistency | Seeded/imported DB | `GET /api/reporting/dashboard` | Live counts match DB; baseline exact (`14000, 7000, 630, 42, 26, 16, 240`). |
| **TC-FR11-01** | FR-11 | Audit logging across modules | Actions executed | `GET /api/audit` | Immutable audit rows exist for import, assign, triage, migrate, repair. |
| **TC-NFR02-01** | NFR-02 | 14,000-page search latency | 14,000 pages in SQLite | 20 varied search/filter queries | >= 95% complete within 2,000 ms. |
| **TC-NFR03-01** | NFR-03 | 99.5% monthly availability | Production deployment | 30-day uptime probe | **Pending** production hosting telemetry. |
| **TC-NFR04-01** | NFR-04 | Reject unauthenticated & unauthorized calls | Running API | Unauthenticated `GET /api/pages`; Reviewer `POST /api/auth/users` | Rejected with HTTP 401 and HTTP 403 respectively. |
| **TC-NFR05-01** | NFR-05 | Backup & restore (RPO<=24h, RTO<=4h) | Production DB backup job | Timed restore drill | **Pending** operational backup drill. |
| **TC-NFR06-01** | NFR-06 | >= 90% unassisted triage usability | Representative reviewers | Observed triage pilot | **Pending** live user pilot session. |

---

## 6. Quality Metrics Formulas

### 6.1 Migration Defect Density
- **Size Unit:** **100 migrated pages** (clearly defined migration unit).
- **Formula:**
  $$\text{Defect Density} = \frac{\text{Total migration defects}}{\text{Pages migrated}} \times 100\text{ (defects per 100 migrated pages)}$$

### 6.2 Defect Removal Efficiency (DRE)
- **Formula:**
  $$\text{DRE (\%)} = \frac{\text{Defects removed before release}}{\text{Defects removed before release} + \text{Defects found after release}} \times 100$$

> [!IMPORTANT]
> In accordance with QA integrity rules, **no defect counts or DRE percentages are fabricated**. Pre-release and post-release production defect figures are computed strictly from actual recorded test-log entries in `11_Test_Evidence`.


---

# Test Execution Evidence & QA Metrics Report
## WikiMove – Case Study No. 90

---

## 1. Automated Test Execution Log (Actual Observed Run)

**Command Executed:** `node --test "WikiMove/tests/"*.test.js`  
**Runtime:** Node.js `v26.8.1` | **Test Runner:** `node:test`  
**Total Executed Suites/Cases:** 6 | **Passed:** 6 | **Failed:** 0 | **Skipped:** 0 | **Total Duration:** `1039.17 ms`

| Test ID | Test File | Objective | Actual Observed Result | Status | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BVA-01** | `tests/bva_ep_decision.test.js` | Configurable threshold `T=365` (`T-1=364`, `T=365`, `T+1=366`) | `364d -> false`, `365d -> true`, `366d -> true` (`1.55 ms`) | **Passed** | `node:test` stdout |
| **BVA-02** | `tests/bva_ep_decision.test.js` | Reconfigured threshold `T=180` (`179, 180, 181`) | `179d -> false`, `180d -> true`, `181d -> true` (`0.12 ms`) | **Passed** | `node:test` stdout |
| **EP-01** | `tests/bva_ep_decision.test.js` | Missing (`null`, `""`) & Invalid (`2026-02-30`, `2099-01-01`) date partitions | Correctly classified `MISSING` / `INVALID`, `isOutdated = null` (`0.14 ms`) | **Passed** | `node:test` stdout |
| **DT-01** | `tests/bva_ep_decision.test.js` | Decision Table (`KEEP`/`ARCHIVE`/`DELETE`/`MANUAL_REVIEW`) | Verified age-alone never deletes; legal retention archives; missing data forces `MANUAL_REVIEW` (`0.16 ms`) | **Passed** | `node:test` stdout |
| **E2E-API** | `tests/functional_fr_and_security.test.js` | Full HTTP API tests for FR-01..FR-11, NFR-04 (401/403), FR-07 guard, retry, link repair, baseline numbers | All assertions passed (`253.03 ms`) | **Passed** | `node:test` stdout |
| **NFR-02** | `tests/nfr_performance_14k.test.js` | 20 search/filter queries across 14,000 SQLite pages | `seed=784ms`, `p95=23.53ms`, `max=33.76ms`, `<=2000ms = 100%` (`953.79 ms`) | **Passed** | `node:test` stdout |

---

## 2. Requirements Execution Status (Honest Reporting)

| Requirement / Test | Execution Status | Notes |
| :--- | :--- | :--- |
| **FR-01 to FR-11** | **Passed** | Verified end-to-end via automated API integration suite (`functional_fr_and_security.test.js`) and frontend Vite production build. |
| **NFR-01 (Link Integrity)** | **Passed (Automated)** / **Pending (Full Prod Cutover)** | Automated link scan & repair verified; full 7,000-page production cutover scan is **Pending** real company export. |
| **NFR-02 (Search Performance)** | **Passed** | Measured on 14,000-row SQLite dataset: `p95 = 23.53 ms`, `max = 33.76 ms` (target `<= 2000 ms`). |
| **NFR-03 (99.5% Availability)** | **Pending** | Requires 30-day live production uptime monitoring post-deployment. |
| **NFR-04 (Security 100% Rejection)** | **Passed** | Verified 401 unauthenticated and 403 unauthorized RBAC rejections. |
| **NFR-05 (RPO <= 24h, RTO <= 4h)** | **Pending** | Requires scheduled production backup & timed restore drill. |
| **NFR-06 (>= 90% Usability)** | **Pending** | Requires observed user acceptance pilot with engineering team reviewers. |

---

## 3. Defect Log, Defect Density & DRE (No Fabricated Metrics)

### 3.1 Recorded Defect Log (Development & Pre-Release Verification)
During internal verification prior to final packaging:

| Defect ID | Found Phase | Severity | Component | Description | Resolution | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **DEF-01** | Pre-release Smoke Test | High | `backend/src/modules/migration/migrationService.js` | Relative import path `../../../middleware/errorHandler` resolved one directory too high on initial module load. | Corrected relative path to `../../middleware/errorHandler` and `../../db/database`; re-verified with full API suite. | **Closed (Pre-Release)** |

- **Defects Removed Before Release:** `1` (`DEF-01`, found and fixed during pre-release smoke testing).
- **Defects Found After Release:** **Pending** (application has not yet undergone post-release production rollout).
- **Production Migration Defects:** **Pending** (real company 7,000-page migration has not yet executed).

### 3.2 Computed Quality Formulas
1. **Defect Density (Migration-Specific):**
   $$\text{Defect Density} = \frac{\text{Total migration defects}}{\text{Pages migrated}} \times 100 = \mathbf{\text{Pending (0 real production pages migrated yet)}}$$
   *(Formula and SQL/reporting structure are active; numeric value will populate once real production migration waves execute.)*

2. **Defect Removal Efficiency (DRE):**
   $$\text{DRE (\%)} = \frac{\text{Defects removed before release}}{\text{Defects removed before release} + \text{Defects found after release}} \times 100 = \mathbf{\text{Pending (Post-release window not yet completed)}}$$
   *(Currently `1` defect removed before release; denominator awaits post-release production observation period.)*
