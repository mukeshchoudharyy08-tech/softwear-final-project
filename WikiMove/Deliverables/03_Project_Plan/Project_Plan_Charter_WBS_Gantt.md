# Project Charter
## WikiMove – Migrating a Company Knowledge Base to a New Platform
**Case Study:** No. 90 | **Document Status:** Ready for Sponsor & PM Sign-Off

---

## 1. Project Governance & Key Roles

> [!IMPORTANT]
> The Case Study No. 90 Problem Statement identifies a critical governance gap: *"Nobody owns the project except a part-time technical writer."* It does not supply personal names for the Sponsor or Project Manager. To end the "nobody owns it" problem without inventing fictional individuals, formal named sign-off fields are established below.

| Role | Assigned Field / Status | Authority & Responsibility |
| :--- | :--- | :--- |
| **Project Sponsor (CTO)** | **Named Sponsor:** `[CTO / Sponsor Name — Pending Formal Sign-Off]` | Executive authority, approves NFR targets, approves outdated-age threshold `T`, resolves the 240 person-day capacity shortfall, and authorizes Licence-Expiry Fallback or extension. |
| **Project Manager** | **Named Project Manager:** `[Appointed Project Manager — Pending Assignment]` | Single accountable delivery owner; manages WBS, schedule, 12-team coordination, Risk Register, Issue Log, and operational handover. |
| **Part-Time Technical Writer** | **Role:** Technical Writer (`3 person-days/week`) | Content governance, triage rules, review quality assurance, link validation oversight, and handover documentation. |
| **Engineering Team Leads (1–12)** | **Roles:** 12 Engineering Teams (`1 person-day/week` each) | Own domain triage of their team's pages and verify permanent primary + backup page ownership. |

---

## 2. Business Problem
A software company operates an internal wiki with **14,000 pages** accumulated over **11 years**. Approximately **50% (7,000 pages)** are outdated, the legacy platform licence expires in **6 months (~26 weeks)**, engineering teams report severely constrained availability (**1 person-day/week per team**), and no formal project owner was appointed at inception. Without structured intervention, the company faces either losing access at licence expiry or migrating 7,000 obsolete pages onto the new platform without ownership, causing immediate knowledge-base decay.

---

## 3. Project Objectives
1. **Migrate** verified, useful knowledge-base content (estimated **7,000 pages**) to the new knowledge platform using a controlled, auditable pipeline.
2. **Clean up** outdated, duplicate, and obsolete content via rule-governed `KEEP` / `ARCHIVE` / `DELETE` triage (never deleting solely by age).
3. **Establish permanent page ownership** (primary + backup owners per page across all 12 engineering teams).
4. **Prevent future knowledge-base decay** through configurable review cadences, link validation, and formal operational handover.
5. **Manage the 26-week licence-expiry shortfall** transparently through executive escalation and verified fallback export milestones.

---

## 4. Scope
### In Scope
- Bulk import of the 14,000-page inventory (CSV/JSON).
- Page search, filtering, metadata management, and 13-state lifecycle tracking.
- Assignment of pages across 12 engineering teams with permanent primary & backup ownership.
- Rule-based content triage (`KEEP`, `ARCHIVE`, `DELETE`) and reviewer approval workflow.
- Queuing and migrating **only approved `KEEP` pages** via `PlatformAdapter`.
- Internal link validation, broken-link detection, and old-to-new URL mapping/repair.
- Executive dashboard, estimation tracking, risk/issue management, and audit logs.
- Licence-expiry fallback: complete verified export, read-only archive readiness, critical-page prioritisation.

### Out of Scope (Initial Release)
- Unrelated enterprise tools (collaborative real-time rich-text co-editing, HR org-chart automation, public customer-facing documentation portal).
- Unapproved deletion of pages based purely on last-updated timestamp age.

---

## 5. Key Deliverables
1. **Working WikiMove Software Platform** (React frontend, Node/Express modular backend, SQLite relational DB, automated test suite).
2. **IEEE 830-style SRS Document** (11 FRs, 6 measurable NFRs for CTO approval, MoSCoW, Traceability Matrix).
3. **UML Design Package** (Use Case, Class, Sequence, Activity, State diagrams + cohesion/coupling justification).
4. **Project Management Package** (Charter, Project Plan, WBS, Network Diagram, Gantt Chart, Resource Allocation).
5. **Estimation Sheet** (Fixed formulas showing 630 person-days / 42 weeks vs. 26-week deadline = 240 person-day shortfall).
6. **QA & Test Evidence Package** (BVA, Equivalence Partitioning, Decision Table, Test Cases, actual test execution log, Defect Density & DRE formulas).
7. **Risk Register, Separate Issue Log, Project vs. Operations Guide, and Closure Report**.

---

## 6. Constraints & Assumptions
- **Constraints:** Fixed productivity rates (40 pages/pd triage, 25 pages/pd migration), fixed weekly capacity (15 pd/week), 26-week licence expiry deadline, and unquantified overhead/contingency.
- **Assumptions:** 50% keep ratio (7,000 pages); outdated-age threshold `T` is configurable pending CTO approval; local demonstration migration adapter operates until external platform credentials are provisioned.

---

## 7. Success Criteria
1. 100% of imported pages assigned to an engineering team and evaluated through triage (or covered by the Week-26 verified fallback archive if additional capacity/extension is not granted).
2. 100% of migrated pages possess a permanent primary owner and backup owner.
3. 100% of internal links on migrated pages resolve or map via approved redirects (NFR-01).
4. Complete verified pre-expiry export secured before Week 26 as mandatory fallback protection.

---

## 8. Formal Authorization Sign-Off
| Role | Name | Signature | Date |
| :--- | :--- | :--- | :--- |
| **CTO / Project Sponsor** | `___________________________` | `___________________________` | `____-__-__` |
| **Appointed Project Manager** | `___________________________` | `___________________________` | `____-__-__` |


---

# Project Management Plan & Resource Allocation
## WikiMove – Case Study No. 90

---

## 1. Executive Summary & Schedule Reality
WikiMove addresses the migration and governance overhaul of **14,000 internal wiki pages** across **12 engineering teams** and **1 part-time Technical Writer** against a **26-week (6-month)** legacy platform licence deadline.

Using strictly the Case Study No. 90 source figures:
- **Required Workload:** `350 pd (triage) + 280 pd (migration) = 630 person-days`.
- **Available Capacity:** `3 pd/week (Technical Writer) + 12 × 1 pd/week (Teams) = 15 person-days/week`.
- **Workload-Based Duration Estimate:** `630 / 15 = 42 weeks`.
- **Deadline Variance:** `42 − 26 = 16 weeks delay` (`240 person-days shortfall` against `390 person-days` available in 26 weeks).

**Core Management Strategy:** Do **not** falsely promise completion by Week 26 at 15 pd/week. Instead:
1. Escalate the **240 person-day shortfall** immediately to the CTO/Sponsor to seek either additional capacity or a 16-week+ licence extension.
2. Prioritise critical, security, compliance, and high-traffic pages in Wave 1 so maximum operational value migrates before Week 26.
3. Track **Licence-Expiry Fallback Readiness** (`FB-01` through `FB-06`) as first-class milestones, guaranteeing a complete verified export and read-only archive prior to Week 26.

---

## 2. Resource Allocation Plan (Fixed Capacity)

| Resource Role | Allocation Rate | Weekly Capacity | 26-Week Available Effort | Primary Responsibilities |
| :--- | :--- | :--- | :--- | :--- |
| **Technical Writer** | 3 days/week | **3 person-days/week** | 78 person-days | Triage policy & rules, quality review, link repair coordination, operational handover docs |
| **Engineering Team 01** (Core Platform) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, ownership verification, Wave-1 critical runbooks |
| **Engineering Team 02** (Identity & Auth) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, security/auth ownership assignment |
| **Engineering Team 03** (Billing & Payments) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, compliance/retention verification |
| **Engineering Team 04** (Data Pipeline) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, pipeline documentation cleanup |
| **Engineering Team 05** (API Gateway) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, API specification triage |
| **Engineering Team 06** (Web Frontend) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, UI guide updates |
| **Engineering Team 07** (Mobile Apps) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, release doc cleanup |
| **Engineering Team 08** (Cloud Infrastructure) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, DR/failover runbooks, fallback archive support |
| **Engineering Team 09** (Security & Compliance) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, legal retention rules verification |
| **Engineering Team 10** (QA & Release) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, UAT & test verification support |
| **Engineering Team 11** (Search & Analytics) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, search & tagging taxonomy |
| **Engineering Team 12** (Developer Experience) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, onboarding docs cleanup |
| **TOTAL CAPACITY** | — | **15 person-days/week** | **390 person-days** | **Shortfall = 630 − 390 = 240 person-days** |

> [!NOTE]
> Software engineering/tooling development, PM coordination overhead, approval delays, and contingency buffers are **not** quantified in the source data; the 42-week figure reflects pure triage + migration workload at 15 pd/week.

---

## 3. Governance Cadence & Escalation
- **Weekly Triage & Capacity Check (Fridays):** Review pages triaged per team vs. target pace, flag teams falling behind (`RISK-02`), and monitor broken-link backlog.
- **Bi-Weekly Sponsor Checkpoint (CTO/Sponsor + PM):** Report actual burn-down against the 26-week licence deadline and status of Fallback Milestones `FB-01`..`FB-06`.
- **Change Control:** Changes to `outdated_age_threshold_days`, triage deletion rules, or NFR acceptance targets require CTO/Sponsor approval and are recorded in `audit_logs`.


---

# Work Breakdown Structure (WBS)
## WikiMove – Case Study No. 90

Structured across the 10 mandatory project phases, broken down into actionable work packages and verifiable deliverables.

| WBS ID | Phase / Work Package | Key Deliverables | Owner Role |
| :--- | :--- | :--- | :--- |
| **1.0** | **Initiation** | | |
| 1.1 | Formalise Project Charter & Named Governance | Signed Project Charter (`01_Project_Charter`) ending "nobody owns it" gap | CTO / Sponsor & PM |
| 1.2 | Baseline Capacity & Licence-Gap Escalation | Escalation brief of 42-week vs. 26-week (240 pd shortfall) | Project Manager |
| 1.3 | Establish Risk Register, Issue Log & Fallback Plan | Initial Risk Register (`4.2, 3.6, 3.0, 2.0`), Issue Log, Milestones `FB-01..06` | Project Manager |
| **2.0** | **Requirements Engineering** | | |
| 2.1 | Stakeholder Elicitation (CTO, TW, 12 Teams) | Interview notes & legacy spreadsheet analysis | Technical Writer & PM |
| 2.2 | Author IEEE 830 SRS (11 FRs, 6 Measurable NFRs) | Approved SRS (`02_SRS_Document`) with CTO-approval targets | Technical Writer |
| 2.3 | MoSCoW Prioritisation & Traceability Matrix | Prioritised scope & RTM (`03_Requirements_Traceability`) | Project Manager |
| **3.0** | **Software Design** | | |
| 3.1 | Modular Architecture & Loose-Coupling Spec | 10-module architecture & `PlatformAdapter` contract | Architect / Lead Dev |
| 3.2 | Relational Database Schema Design | `schema.sql` with PK/FK/Check constraints & indexes | Lead Developer |
| 3.3 | Consistent UML Diagram Package (5 Diagrams) | Use Case, Class, Sequence, Activity, State (`04_UML_Diagrams`) | UML Designer |
| **4.0** | **Development** | | |
| 4.1 | Backend Core, Auth/RBAC & Audit Modules | Modules 1 & 10 (`auth`, `audit`, `errorHandler`) | Backend Developer |
| 4.2 | Import, Page Search, Teams & Triage Modules | Modules 2, 3, 4, 5 (`importer`, `pages`, `triage`, `teams`) | Backend Developer |
| 4.3 | Migration Engine, Local Adapter, Link & Risk Modules | Modules 6, 7, 8, 9 (`migration`, `links`, `reporting`, `risks`) | Backend Developer |
| 4.4 | Enterprise React Frontend (12 Pages) | Complete SPA connected to live APIs | Frontend Developer |
| **5.0** | **Data Import and Assessment** | | |
| 5.1 | Legacy Platform Export Extraction | Raw CSV/JSON inventory of 14,000 pages | System Admin |
| 5.2 | Import Pilot & Date-Quality Assessment | Pilot batch verification + Missing/Invalid date report | Technical Writer & Admin |
| 5.3 | Full Bulk Import & 12-Team Assignment | All pages imported (`IMPORTED_*`) & mapped to Teams 01–12 | PM & Technical Writer |
| **6.0** | **Content Triage** | | |
| 6.1 | CTO Approval of Outdated-Age Threshold `T` | Approved `outdated_age_threshold_days` setting | CTO / Sponsor |
| 6.2 | Wave 1 Critical/High-Traffic Page Triage | Priority runbooks & security docs triaged (`KEEP`/`ARCHIVE`/`DELETE`) | Teams 01–12 & TW |
| 6.3 | Remaining Inventory Triage & Approval Workflow | 14,000 pages triaged @ 40 pages/pd = **350 person-days** | Teams 01–12 & TW |
| **7.0** | **Migration** | | |
| 7.1 | Queue Approved `KEEP` Pages (FR-07 Gate) | Verified queue of ~7,000 `Approved Keep` pages with owners | Project Manager |
| 7.2 | Execute Migration Waves via Adapter (FR-08) | ~7,000 pages migrated @ 25 pages/pd = **280 person-days** | Migration Engine / TW |
| 7.3 | Pre-Expiry Verified Snapshot & Archive Fallback | Complete verified export + read-only archive before Week 26 | System Admin & PM |
| **8.0** | **Testing and QA** | | |
| 8.1 | Test Plan, BVA, EP & Decision Table Execution | Automated unit/integration/security tests (`tests/*.test.js`) | QA Engineer |
| 8.2 | 14,000-Page Performance & Link Integrity Validation | NFR-02 benchmark + FR-09 link scan & repair to 0 broken links | QA & Technical Writer |
| 8.3 | Defect Tracking, Defect Density & DRE Reporting | Test Evidence report (`11_Test_Evidence`) | QA Engineer |
| **9.0** | **Deployment** | | |
| 9.1 | Production Environment & Target Platform Cutover | Production deployment + external adapter cutover | System Admin |
| 9.2 | Post-Migration Link Redirect Verification | Final `REDIRECTED`/`VALID` verification across target URLs | Technical Writer |
| **10.0** | **Closure and Handover** | | |
| 10.1 | Permanent Ownership & Review Cadence Activation | 100% kept pages have primary + backup owners & 180-day due dates | Technical Writer |
| 10.2 | Transition to Ongoing Operations Team | Operations Runbook & `Project vs Operations` handover | PM & Operations Lead |
| 10.3 | Final Closure Report & Lessons Learned | Signed Closure Report (`15_Closure_Report`) | Project Manager & CTO |


---

# Activity Network Diagram & Critical Path Analysis
## WikiMove – Case Study No. 90

Rendered diagram: `network_diagram.svg` (source: `network_diagram.mmd`).

---

## 1. Activity Dependency Table (Predecessors & Successors)

> [!NOTE]
> Per Case Study rules, arbitrary task durations are **not** invented for unquantified software engineering or approval tasks. Only the **630 person-days (42 weeks)** content triage + migration workload is quantified from the source data; all other activities list exact logical dependencies.

| Activity ID | WBS / Activity Name | Predecessors | Successors | On Critical Path? | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **A1** | Project Initiation & Charter Sign-off (`M1`) | None | `A2`, `A11` | **Yes** | Establishes named Sponsor & PM. |
| **A2** | Requirements Engineering & SRS Approval (`M2`) | `A1` | `A3` | **Yes** | Locks 11 FRs, 6 NFRs, MoSCoW. |
| **A3** | Software Design, DB Schema & UML Package (`M3`) | `A2` | `A4` | **Yes** | Locks 10 modules & `PlatformAdapter`. |
| **A4** | Application Development (Backend + Frontend) (`M4`) | `A3` | `A5`, `A9` | **Yes** | Builds working WikiMove platform. |
| **A5** | Data Export & Import Pilot (`M5`) | `A4` | `A6` | **Yes** | Validates CSV/JSON & missing-date handling. |
| **A6** | Content Triage — 14,000 pages @ 40 pages/pd = **350 pd** (`M6`) | `A5` | `A7` | **Yes** | Largest triage bottleneck across 12 teams. |
| **A7** | Page Migration — 7,000 KEEP pages @ 25 pages/pd = **280 pd** | `A6` | `A8` | **Yes** | Gated by FR-07 (`Approved Keep` only). |
| **A8** | Post-Migration Link Validation & Repair (`M7`) | `A7`, `A9` | `A10` | **Yes** | Enforces NFR-01 (100% resolved/mapped). |
| **A9** | Automated QA Suite (BVA, EP, Decision Table, 14k Perf) | `A4` | `A8` | Parallel | Runs in parallel once app is built. |
| **A10** | Final Deployment & Cutover (`M8`) | `A8`, `A11` | `A12` | **Yes** | Production cutover or bridge wave release. |
| **A11** | Licence-Expiry Fallback Snapshot & Archive (`FB-01..06`) | `A1` | `A10` | Parallel Safety Gate | **Hard constraint at Week 26** regardless of `A6/A7` progress. |
| **A12** | Closure & Permanent Operations Handover (`M9`) | `A10` | None | **Yes** | Transfers ownership & 180-day review cadence. |

---

## 2. Critical Path Summary
- **Primary Critical Path:** `A1 (Initiation)` -> `A2 (SRS)` -> `A3 (Architecture/UML)` -> `A4 (Development)` -> `A5 (Import Pilot)` -> `A6 (Content Triage: 350 pd)` -> `A7 (Migration: 280 pd)` -> `A8 (Link Validation)` -> `A10 (Deployment)` -> `A12 (Handover)`.
- **Workload Bottleneck on Critical Path:** `A6 + A7 = 630 person-days`. At fixed **15 person-days/week**, `A6 + A7` alone consume **42 weeks**, exceeding the **26-week** licence deadline by **16 weeks (240 person-days shortfall)**—making parallel execution of `A11 (Licence-Expiry Fallback)` mandatory.


---

# Gantt Chart & Milestone Schedule
## WikiMove – Case Study No. 90

Rendered Gantt chart: `gantt_chart.svg` (source: `gantt_chart.mmd`).

---

## 1. Visual Conflict: 42-Week Workload vs. 26-Week Licence Deadline

```
Capacity = 15 person-days/week (3 TW + 12 Teams × 1 pd/week)

Weeks:  01        06        12        18        26 [DEADLINE]   32        38        42
        |---------|---------|---------|---------|---------------|---------|---------|
26-Wk   [========== Available in 26 wks: 390 pd ==========]
Limit                                                     ^ LICENCE EXPIRES (Week 26)

42-Wk   [========= Triage: 350 pd (~23.3 wks) =========][=== Migration: 280 pd (~18.7 wks) ===]
Estimate                                                  |<--- 16-Week Delay / 240 pd Shortfall --->|
```

> [!WARNING]
> Even if triage starts on Day 1 of Week 1 with **zero** development, approval, or integration lead time, the stated **630 person-days** of triage + migration work requires **42 weeks** at **15 person-days/week**. Adding unquantified project initiation, development, QA, and approval overhead pushes calendar completion further beyond Week 26 unless additional capacity or a licence extension is secured.

---

## 2. Project Milestones

| Milestone ID | Milestone | Phase / Gate | Target / Status Note |
| :--- | :--- | :--- | :--- |
| **M1** | Project Initiation | WBS 1.0 | Formalise Charter with Sponsor & PM names; escalate 240 pd shortfall. |
| **M2** | Requirements Approval | WBS 2.0 | CTO approves 11 FRs, 6 measurable NFRs, and MoSCoW scope. |
| **M3** | Architecture Approval | WBS 3.0 | Sign off 10-module architecture, DB schema, and 5 UML diagrams. |
| **M4** | Application Development | WBS 4.0 | Complete WikiMove backend, React frontend, and automated test suite. |
| **M5** | Import Pilot | WBS 5.2 | Validate CSV/JSON import, date parsing, and team mapping on pilot batch. |
| **M6** | Content Triage | WBS 6.0 | 14,000 pages triaged @ 40 pages/pd = **350 pd** (~23.3 weeks at 15 pd/wk). |
| **FB-GATE** | **Week 26 Licence Deadline & Fallback** | **WBS 7.3** | **Mandatory pre-expiry verified export + read-only archive before Week 26.** |
| **M7** | Migration | WBS 7.0 | 7,000 kept pages migrated @ 25 pages/pd = **280 pd** (~18.7 weeks at 15 pd/wk). |
| **M8** | Link Validation & Testing | WBS 8.0 | 100% link integrity (NFR-01) and QA sign-off. |
| **M9** | Final Deployment | WBS 9.0 | Production cutover on new platform. |
| **M10** | Closure & Handover | WBS 10.0 | Permanent ownership & 180-day review cadence transferred to Operations. |
