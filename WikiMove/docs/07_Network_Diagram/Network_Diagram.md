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
