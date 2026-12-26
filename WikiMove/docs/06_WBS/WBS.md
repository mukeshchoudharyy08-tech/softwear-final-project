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
