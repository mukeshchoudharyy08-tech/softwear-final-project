# Software Requirements Specification (SRS)
## WikiMove – Migrating a Company Knowledge Base to a New Platform
**Standard:** IEEE Std 830-1998 Style | **Case Study:** No. 90 | **Version:** 1.0

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the complete functional, non-functional, interface, and architectural requirements for **WikiMove**, an enterprise knowledge-base triage, migration, link-validation, and permanent ownership platform. It serves as the authoritative baseline for engineering, QA, project management, and CTO/Sponsor review.

### 1.2 Scope
A software company maintains an internal wiki containing **14,000 pages** accumulated over **11 years** on a legacy platform whose licence expires in **6 months (~26 weeks)**. Approximately **50% (7,000 pages)** are outdated. At project inception, no formal project owner was appointed beyond a **part-time Technical Writer (3 person-days/week)**, and **12 engineering teams** can each contribute **1 person-day/week** (total capacity = **15 person-days/week**).

WikiMove enables the organization to:
1. Import existing wiki inventory via structured CSV/JSON interfaces.
2. Assign pages to the 12 engineering teams and permanent primary/backup owners.
3. Execute rule-governed content triage (`KEEP`, `ARCHIVE`, `DELETE`) with reviewer approval.
4. Migrate **only approved `KEEP` pages** to the target platform via a loosely coupled adapter interface.
5. Validate and repair internal cross-page links (`old_url` → `new_url`).
6. Track live migration progress, capacity shortfall (**42-week workload estimate vs. 26-week deadline = 16-week delay / 240 person-day shortfall**), risks, and immutable audit logs.

### 1.3 Definitions, Acronyms, and Abbreviations
- **FR / NFR:** Functional Requirement / Non-Functional Requirement.
- **pd:** Person-day (1 full working day by 1 contributor).
- **T:** Configurable outdated-age threshold in days (not defined in Case Study No. 90; requires CTO approval).
- **RPO / RTO:** Recovery Point Objective / Recovery Time Objective.
- **RMMM:** Risk Mitigation, Monitoring, and Management.

### 1.4 References
- Case Study No. 90 Problem Statement (*WikiMove - Migrating a Company Knowledge Base to a New Platform*).
- IEEE Std 830-1998, *Recommended Practice for Software Requirements Specifications*.

---

## 2. Overall Description

### 2.1 Product Perspective
WikiMove is a modular three-tier web application separating a React single-page frontend, a Node.js/Express REST API backend organised into 10 cohesive service modules, and a relational SQLite database (`wikimove.db`) with explicit foreign keys, check constraints, and indexes. External legacy/target platform connections are abstracted behind a `PlatformAdapter` interface (`LocalDemoPlatformAdapter` used when external platform credentials are unavailable).

### 2.2 User Classes and Characteristics
| Actor / Role | Code | Primary Responsibilities |
| :--- | :--- | :--- |
| **CTO / Sponsor** | `CTO_SPONSOR` | Approves NFR acceptance targets, outdated-age threshold `T`, budget/capacity decisions, and Licence-Expiry Fallback escalation. |
| **Project Manager** | `PROJECT_MANAGER` | Owns schedule, WBS, Risk Register, Issue Log, team workload balancing, and migration batch orchestration. |
| **Technical Writer** | `TECHNICAL_WRITER` | Contributes 3 person-days/week; defines triage rules, reviews content quality, coordinates link repair and operational handover. |
| **Engineering Team Reviewer** | `TEAM_REVIEWER` | Contributes 1 person-day/week per team (12 teams); inspects team pages, records triage decisions, verifies ownership. |
| **Administrator** | `ADMIN` | Manages users, RBAC roles, bulk imports, database backups, and system settings. |

### 2.3 Operating Environment
- **Backend:** Node.js v26+, Express 4.x, built-in `node:sqlite`.
- **Frontend:** React 18, Vite 6, modern desktop/mobile browsers.
- **Database:** Relational SQLite (`PRAGMA foreign_keys = ON`, WAL mode).

### 2.4 Constraints
1. **Fixed Source Capacity & Productivity:** Triage = 40 pages/pd; Migration = 25 pages/pd; Technical Writer = 3 pd/wk; 12 Engineering Teams = 1 pd/wk each (total = 15 pd/wk).
2. **Fixed Deadline Conflict:** Total workload = 630 pd (42 weeks) vs. 26-week licence expiry (390 pd available, 240 pd shortfall, 16-week delay).
3. **Age Deletion Safeguard:** Page age alone must **never** trigger deletion (`DELETE`).
4. **Loose Coupling:** Triage and migration services must remain decoupled; only `Approved Keep` pages may enter the migration queue.
5. **External Credentials:** Absent production wiki credentials, external migration operates only through the local demonstration adapter without claiming remote production cutover.

### 2.5 Assumptions and Dependencies
- **ASSUMP-01 (Outdated-Age Threshold `T`):** The outdated-age threshold is not stated in Case Study No. 90; WikiMove implements it as a configurable setting (`outdated_age_threshold_days`, default `365` days) explicitly marked **Requires CTO Approval**.
- **ASSUMP-02 (Named Charter Roles):** Actual personal names for CTO/Sponsor and Project Manager are not provided in the source data and remain clearly labelled role fields awaiting formal appointment.
- **ASSUMP-03 (50% Keep Ratio):** Effort estimation uses the source assumption that 50% of 14,000 pages (7,000 pages) will be kept.
- **ASSUMP-04 (Licence-Expiry Fallback):** Because 42 weeks > 26 weeks at stated capacity, project execution depends on activating a verified export and fallback archive prior to Week 26 unless additional capacity or a licence extension is approved.

---

## 3. System Features & Functional Requirements (Exactly 11 FRs)

| ID | Title | MoSCoW | Description & Acceptance Behaviour |
| :--- | :--- | :--- | :--- |
| **FR-01** | **Wiki Import** | MUST HAVE | Bulk import of existing wiki pages via CSV and JSON through a clearly defined import interface (`POST /api/import`). Validates required fields (`title`, `old_url`), normalises dates, distinguishes `IMPORTED_CSV`/`IMPORTED_JSON` from `SYNTHETIC_DEMO` records, and logs batch summaries. |
| **FR-02** | **Page Management** | MUST HAVE | Maintain page title, content, old/new URL, last-updated date, date validity status, engineering team, primary/backup owner, category, tags, attachments, criticality, and 13-state migration lifecycle status. |
| **FR-03** | **Search and Filtering** | MUST HAVE | Search by keyword across title, content, URL, ID, and tags; filter by lifecycle status, age partition (recent, outdated, missing, invalid), engineering team, owner, category, and data source. |
| **FR-04** | **Team and Owner Assignment** | MUST HAVE | Assign and reassign pages to the 12 engineering teams, primary owners, and backup owners (single and bulk). Maintain full assignment history. |
| **FR-05** | **Content Triage** | MUST HAVE | Support three decisions: `KEEP`, `ARCHIVE`, `DELETE`. Provide configurable triage rules and Decision Table evaluation. Age alone must never trigger `DELETE`; insufficient metadata forces `MANUAL_REVIEW`. |
| **FR-06** | **Review Workflow** | MUST HAVE | Allow reviewers to start page inspection (`Under Review`), add comments, submit triage decisions, and approve or reject outcomes (routing rejections to `Needs Re-review`). |
| **FR-07** | **Migration Queue** | MUST HAVE | Enforce strict gate: **only** pages in `Approved Keep` status (with assigned owner) may enter the migration queue (`Queued for Migration`). Reject all other statuses with HTTP 409. |
| **FR-08** | **Page Migration** | MUST HAVE | Migrate page content, metadata, and supported attachments through an abstract `PlatformAdapter` interface (`LocalDemoPlatformAdapter` persists to `migrated_platform_store`, updates `new_url`, and supports retry from `Migration Failed`). |
| **FR-09** | **Link Validation** | MUST HAVE | Scan internal links, classify status (`VALID`, `BROKEN`, `REDIRECTED`, `PENDING`), maintain old-to-new URL mappings, and allow manual or automated link repair. |
| **FR-10** | **Project Dashboard** | SHOULD HAVE | Display live database-computed counts: total pages, reviewed, pending, kept, archived, deleted, migrated, failed migrations, broken links, team-wise progress, completion %, remaining effort, and licence-expiry countdown alongside fixed Case Study No. 90 baseline math. |
| **FR-11** | **Ownership and Audit** | SHOULD HAVE | Maintain permanent primary ownership, backup ownership, ownership transfer history, review history, migration job history, and immutable audit logs across all 10 modules. |

---

## 4. Non-Functional Requirements (Exactly 6 NFRs — Proposed Targets for CTO Approval)

> [!IMPORTANT]
> The six measurable NFR acceptance targets below are **proposed engineering targets** (not supplied in the original Problem Statement) and are **explicitly flagged for CTO approval**.

| ID | Category | Description | Measurement Method | Acceptance Criteria (Proposed for CTO Approval) | Verification Test |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **NFR-01** | **Link Integrity** | Post-migration internal wiki cross-links must not lead to dead pages. | Automated Link Validation scan (`POST /api/links/scan`) across all migrated pages. | **100%** of internal links resolve (`VALID`) or map to an approved redirect (`REDIRECTED`); 0 `BROKEN` links on migrated wave completion. | `functional_fr_and_security.test.js` (link scan & repair verification) + pre-cutover full scan. |
| **NFR-02** | **Search Performance** | Search and filter queries must remain responsive at full 14,000-page scale. | Automated latency benchmark executing 20 representative search/filter queries against a 14,000-row SQLite dataset. | **95%** of search requests complete within **2 seconds (2,000 ms)** using the 14,000-page test dataset. | `nfr_performance_14k.test.js` (Executed: 100% <= 2000ms, p95 = 23.53ms, max = 33.76ms). |
| **NFR-03** | **Availability** | The WikiMove portal must remain available to distributed teams during migration operations. | Monthly uptime monitoring (`GET /api/health`) and incident downtime logs in production hosting. | At least **99.5%** monthly system availability (<= 3.6 hours unplanned downtime/month). | Production SLA monitoring — **Pending** (requires production deployment window). |
| **NFR-04** | **Security** | Access to pages, triage approvals, imports, and settings must enforce authentication and RBAC. | Automated negative API security tests submitting unauthenticated and under-privileged requests. | **100%** of unauthorized-access test cases must be rejected with HTTP `401` or `403`. | `functional_fr_and_security.test.js` (401 unauthenticated & 403 RBAC tests). |
| **NFR-05** | **Backup & Recovery** | Project data and migration mappings must survive infrastructure failures. | Scheduled SQLite snapshot verification + timed restore drill into clean environment. | **RPO <= 24 hours** and **RTO <= 4 hours**. | Scheduled backup/restore drill — **Pending** operational infrastructure setup. |
| **NFR-06** | **Usability** | Engineering reviewers must triage pages quickly without dedicated trainer assistance. | Observed usability trial with representative reviewers completing basic page-triage task (inspect, decide, submit). | At least **90%** of representative users complete the basic page-triage task without assistance. | User Acceptance / Usability trial — **Pending** representative team pilot. |

---

## 5. External Interface Requirements

### 5.1 User Interfaces
12 responsive SaaS views: Executive Dashboard, Wiki Pages, Import Centre, Triage Workspace, Team Management, Review Queue, Migration Centre, Link Validation, Risk Register, Reports & Analytics, Audit Logs, and Project Settings.

### 5.2 Software & Platform Interfaces
- **Import Interface:** REST `POST /api/import` accepting RFC-4180 CSV or JSON arrays.
- **Migration Adapter Interface (`PlatformAdapter`):** Abstract contract `migratePage(pagePayload)` and `healthCheck()`. Decouples `MigrationService` from external wiki APIs (`LocalDemoPlatformAdapter` active by default).
- **API Documentation:** OpenAPI 3.0.3 JSON served at `GET /api/docs`.

---

## 6. MoSCoW Prioritisation & Reasoning

| Priority | Requirements | Justification |
| :--- | :--- | :--- |
| **MUST HAVE** | FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07, FR-08, FR-09 | Core end-to-end migration pipeline: without import, search, team assignment, triage/review, migration gating, adapter execution, and link repair, the 14,000-page migration cannot execute safely. |
| **SHOULD HAVE** | FR-10 (Dashboard Reporting), FR-11 (Ownership Lifecycle & Audit) | Essential for executive visibility into the 26-week vs. 42-week shortfall, compliance traceability, and preventing future knowledge-base decay post-migration. |
| **COULD HAVE** | Advanced predictive analytics, enhanced visual exports, configurable notification preferences | Valuable quality-of-life enhancements once core migration and governance workflows are operational; not blockers for initial migration wave. |
| **WON'T HAVE (Initial Release)** | Features unrelated to migration & knowledge ownership (e.g. real-time collaborative rich-text co-editing, HR org-chart sync, public external CMS publishing) | Excluded to protect scarce engineering capacity (15 person-days/week) against the 26-week licence deadline. |
