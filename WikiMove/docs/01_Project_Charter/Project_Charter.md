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
