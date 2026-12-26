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
