# WikiMove — Viva Study Guide, 5-Minute Layman Script & Complete Diagram Guide

> **Case Study No. 90:** *Migrating a Company Knowledge Base to a New Platform*  
> **Project Goal:** Clean up, assign permanent owners to, and safely move **14,000 company wiki pages** before the old software licence expires—without losing critical knowledge or repeating 11 years of mess.

---

## Part 1: The Whole Project in 60 Seconds (Think of It Like Moving Houses)

Imagine a company has lived in the same office for **11 years**. Over those 11 years, **14,000 boxes** (wiki pages) piled up in the storage room:
- **Half of them (~7,000)** are outdated junk, duplicates, or old notes.
- **Nobody was put in charge** of cleaning them up except one part-time Technical Writer.
- **The landlord says the lease ends in 6 months (26 weeks)** — after that, the old wiki platform's licence expires.
- **12 engineering teams** can only spare **1 day per week** each, plus the Technical Writer works **3 days per week** (= **15 person-days per week total**).

If you just blindly dump all 14,000 boxes into the new house, the new house becomes a junkyard on Day 1.  
So **WikiMove** is the software system + project plan built to:
1. **Import** all 14,000 pages and check their dates.
2. **Assign** every page to one of the 12 teams, with a **Primary Owner** and **Backup Owner**.
3. **Triage (Sort)** every page into **KEEP**, **ARCHIVE** (store safely for legal/history), or **DELETE** (trash—*never* just because a page is old!).
4. **Migrate ONLY `Approved Keep` pages** through a strict security gate (`FR-07`) and a swappable plug-in socket (`PlatformAdapter`).
5. **Fix broken internal links** (`old_url` → `new_url`) so nobody clicks a link and hits a dead end.
6. **Be brutally honest about the math:** 630 days of work ÷ 15 days/week = **42 weeks**, which is **16 weeks past the 26-week licence deadline**! So WikiMove flags this shortfall upfront and builds a **Week-26 Emergency Fallback Export** so zero data is ever lost.

---

## Part 2: 5-Minute Viva Script (In Plain, Layman English)

> **Speaking pace:** ~135 words/minute (about **4 min 50 sec – 5 min 15 sec**).  
> **Tip:** Speak steadily and point at the screen/diagrams at the cues in `[brackets]`.

### `[0:00 – 0:45]` 1. The Hook & The Problem
> "Good morning/afternoon Sir/Ma'am. My project is **WikiMove**, based on **Case Study No. 90**.
>
> To explain the problem simply: imagine a software company has an internal Wikipedia—called a wiki—that has grown to **14,000 pages** over **11 years**. About **half of those pages—7,000—are outdated**, and two big problems exist. First, **nobody officially owns the pages**, so nobody updates or cleans them. Second, **the licence for their old wiki software expires in 6 months, or 26 weeks**.
>
> If the company just copies all 14,000 pages into the new platform, they're basically moving 7,000 pages of trash into a brand-new house. On the other hand, if they delete old pages blindly, they might accidentally delete critical security runbooks or legal documents. **WikiMove** solves this by acting as a structured sorting, ownership, migration, and link-repair platform."

### `[0:45 – 1:45]` 2. The Honest Math (The "Aha!" Moment)
> *[Point to the Executive Dashboard / Gantt Chart]*
>
> "Before writing code, we did the exact capacity math from the case study—without faking any numbers.
> - Reviewing all 14,000 pages at **40 pages per day** takes **350 person-days**.
> - Moving the 7,000 useful pages at **25 pages per day** takes **280 person-days**.
> - Together, that is **630 person-days** of work.
>
> Now, how many workers do we have? We have **1 part-time Technical Writer** giving **3 days a week**, plus **12 engineering teams** each giving **1 day a week**. That's **15 person-days per week total**.
>
> Simple division: **630 divided by 15 equals 42 weeks**.
>
> Wait—our licence expires in **26 weeks**! In 26 weeks, we only have **390 person-days** of manpower (`26 × 15`). That leaves a **240 person-day shortfall**, or a **16-week delay**.
>
> Instead of pretending 42 weeks of work will magically fit into 26 weeks, **WikiMove** acts responsibly: it puts a clear alert banner on the Executive Dashboard, prioritises critical pages first, and includes a **Mandatory Week-26 Fallback Plan**—a verified full export and read-only archive—so even if the licence isn't extended, not a single page is lost."

### `[1:45 – 2:55]` 3. How the Software Works (Step-by-Step Walkthrough)
> *[Point to the Activity Diagram or App UI]*
>
> "Let me walk you through how a page flows through **WikiMove**:
> 1. **Bulk Import & Date Check:** First, we upload the old wiki's pages via CSV or JSON. Our system automatically checks each page's last-updated date. Missing or fake dates like February 30th aren't guessed—they're flagged for manual human review.
> 2. **Team & Permanent Ownership:** Every page is assigned to one of the **12 engineering teams**, and we require both a **Primary Owner** and a **Backup Owner**—ending the 'nobody owns it' problem forever.
> 3. **Smart Triage (The Golden Rule):** Reviewers evaluate each page as **KEEP**, **ARCHIVE**, or **DELETE**. Our system enforces a strict rule: **a page's age alone can NEVER delete it**. A 5-year-old architecture guide might still be super useful! To delete a page, it must be non-useful, duplicate or obsolete, and have no legal retention hold.
> 4. **The Strict Gate (`FR-07`):** Only pages that pass review and reach the **`Approved Keep`** state are allowed into the migration queue. Pending, rejected, or archived pages are strictly blocked at the door with an error.
> 5. **Migration & Link Repair:** Approved pages move via a plug-and-play **PlatformAdapter**—think of it like a universal travel power adapter so we can plug into Notion, Confluence, or our local demo store without changing the rest of the code. Finally, our **Link Validator** scans internal links and updates old URLs to new URLs so zero links are broken."

### `[2:55 – 3:55]` 4. Architecture, Roles & Quality Testing
> *[Point to the Use Case / Class / State Diagrams]*
>
> "Under the hood, **WikiMove** is a clean three-tier web app: a **React** frontend with 12 screens, a **Node.js and Express** backend split into **10 independent modules**, and a **SQLite** relational database.
>
> Notice how **Triage** and **Migration** are completely separated—they don't even import each other's code. They communicate only through the page's database status (`Approved Keep`). That gives us **high cohesion and low coupling**.
>
> Access is protected by **Role-Based Access Control (RBAC)** across **5 user roles**: CTO/Sponsor, Project Manager, Technical Writer, Engineering Team Reviewer, and Administrator—plus an immutable **Audit Log** that records who changed what and when.
>
> For testing, we wrote automated tests covering **Boundary Value Analysis** (testing ages `364`, `365`, and `366` days around the configurable 365-day threshold), **Equivalence Partitioning** (valid, outdated, missing, and invalid dates), **Decision Table** rules, **RBAC security** (making sure unauthorized requests get `401`/`403`), and a **14,000-page performance benchmark**—where search took around **23 to 34 milliseconds**, way under our 2-second target."

### `[3:55 – 4:45]` 5. Risks, Issues & Long-Term Handover
> *[Point to the Risk Matrix & Project vs. Operations]*
>
> "On the management side, we strictly separate **Issues**—problems happening *right now*, like missing ownership and the 240-day shortfall—from **Risks**—future threats ranked by **Probability × Impact**. Our #1 risk isn't even technology; it's **teams not finding time to review pages** (exposure `4.2`), followed by **licence expiry** (`3.6`), **losing owners after migration** (`3.0`), and **broken links** (`2.0`).
>
> Finally, we clearly separate the **Project** (the temporary cleanup and move) from **Ongoing Operations** (keeping the new wiki healthy forever with a **180-day periodic review cycle** so it never rots again)."

### `[4:45 – 5:00]` 6. Crisp Closing
> "To wrap up: **WikiMove** delivers a working full-stack platform, honest capacity math, strict safety gates against accidental deletion, and complete IEEE-style documentation. Thank you—I'm happy to answer any questions or demonstrate the live system."

---

## Part 3: Every Diagram, Graph & Matrix Explained (In Plain English)

There are **13 visual diagrams, charts, and matrices** across your `docs/` folder and live React frontend.

### A. The 5 UML Diagrams (`docs/04_UML_Diagrams/`)

#### 1. Use Case Diagram (`01_use_case_diagram.svg` / `.png`)
- **File:** `docs/04_UML_Diagrams/01_use_case_diagram.svg`
- **What it is:** A "Who can do what?" map of the system.
- **How to read it:**
  - **5 Actors outside the box:** `CTO / Sponsor`, `Project Manager`, `Technical Writer`, `Engineering Team Reviewer`, `Administrator`.
  - **12 Use Cases inside (`UC-01`–`UC-12`):** Bulk Import (`UC-01`), Search (`UC-02`), Ownership (`UC-03`), Triage Rules (`UC-04`), Review & Decide (`UC-05`), Approve/Reject (`UC-06`), Queue & Migrate (`UC-07`), Link Repair (`UC-08`), Dashboard (`UC-09`), Risks/Fallback (`UC-10`), Audit/Export (`UC-11`), User/RBAC (`UC-12`).
- **One-liner for viva:** *"This maps our 5 user roles to the 12 core system features and directly defines our RBAC security rules."*

#### 2. Class Diagram (`02_class_diagram.svg` / `.png`)
- **File:** `docs/04_UML_Diagrams/02_class_diagram.svg`
- **What it is:** The database & object blueprint showing all **11 domain classes** and their relationships.
- **How to read it:**
  - **Core Hub:** `WikiPage` sits in the middle.
  - **Ownership & People:** `EngineeringTeam` (`1`) includes `Users` (`0..*`) and owns `WikiPages` (`0..*`). `WikiPage` owns `1..*` `PageOwner` history rows (so we never lose who owned a page in the past).
  - **Workflow & Tracking:** `WikiPage` owns `Review`s, `TriageDecision`s, `LinkRecord`s, and connects to `MigrationJob`s. `Risk`, `Issue`, and `AuditLog` track governance and immutable logs.
- **One-liner for viva:** *"It shows our 11 data classes—separating `PageOwner`, `Review`, `TriageDecision`, and `AuditLog` as append-only history tables attached to `WikiPage`."*

#### 3. Sequence Diagram (`03_sequence_diagram.svg` / `.png`)
- **File:** `docs/04_UML_Diagrams/03_sequence_diagram.svg`
- **What it is:** A step-by-step timeline of messages flowing left-to-right when a reviewer processes **one page**.
- **How to read it:**
  - **Columns:** `Reviewer` → `PageSvc` → `TriageSvc` → `MigSvc` → `PlatformAdapter` → `LinkSvc` → `AuditSvc`.
  - **Main Flow:** Reviewer inspects page → starts review (`Under Review`) → submits & approves decision.
  - **`alt` Branches:**
    - **KEEP:** `MigSvc` verifies the `FR-07` guard (`Approved Keep` + `owner != null`), calls `Adapter.migratePage()`. On **success**, sets `Migrated`, updates links to `REDIRECTED`. On **failure**, sets retryable `Migration Failed`.
    - **ARCHIVE:** Moves to `Approved Archive` → `Archived`.
    - **DELETE:** Only if non-useful + duplicate/obsolete + no legal retention → `Deleted`, and marks incoming links `BROKEN`.
- **One-liner for viva:** *"It traces one page end-to-end across services and proves `TriageSvc` and `MigSvc` never directly call each other."*

#### 4. Activity Diagram (`04_activity_diagram.svg` / `.png`)
- **File:** `docs/04_UML_Diagrams/04_activity_diagram.svg`
- **What it is:** The factory-floor flowchart from CSV/JSON import to Operations Handover.
- **How to read it:**
  - Follows steps `1` to `9` (`Import` → `Validate Dates` → `Assign Team & Owners` → `Review` → `Decision Table` → `Queue` → `Migrate` → `Link Scan` → `Handover`).
  - **3 Safety Loops:** Rejected/incomplete pages loop back via `Needs Re-review`; failed migrations loop back to `Queue`; broken links loop through `Repair` until 0 broken links remain.
- **One-liner for viva:** *"It shows our end-to-end workflow including the three retry/repair loops for incomplete metadata, failed migrations, and broken links."*

#### 5. State Diagram (`05_state_diagram.svg` / `.png`)
- **File:** `docs/04_UML_Diagrams/05_state_diagram.svg`
- **What it is:** The **13-State Lifecycle** of a `WikiPage` showing every legal status and guard condition.
- **The 13 States:** `Imported` → `Pending Review` / `Under Review` / `Needs Re-review` → `Approved Keep` / `Approved Archive` / `Approved Delete` → `Queued for Migration` / `Migrating` / `Migration Failed` → `Migrated` / `Archived` / `Deleted`.
- **One-liner for viva:** *"It enforces that no page can skip straight from `Imported` to `Migrated`—every transition checks strict preconditions like `FR-07` and legal retention."*

---

### B. The 3 Project Management Diagrams (`docs/06_WBS/`, `07_Network_Diagram/`, `08_Gantt_Chart/`)

#### 6. Work Breakdown Structure — WBS (`docs/06_WBS/WBS.md`)
- **File:** `docs/06_WBS/WBS.md`
- **What it is:** Breaks the project into **10 phases (`1.0`–`10.0`)** and **28 work packages** (`Initiation`, `Requirements`, `Design`, `Development`, `Import`, `Triage`, `Migration` including `7.3` Fallback, `Testing`, `Deployment`, `Closure`).
- **One-liner for viva:** *"Our WBS turns a vague 14,000-page cleanup into 10 phases of concrete deliverables with named owner roles."*

#### 7. Activity Network Diagram & Critical Path (`docs/07_Network_Diagram/network_diagram.svg` / `.png`)
- **File:** `docs/07_Network_Diagram/network_diagram.svg`
- **What it is:** Shows task dependencies (`M1`–`M9` / `A1`–`A12`), parallel tracks, and the **Critical Path** (in red).
- **How to read it:**
  - **Red Critical Path:** `M1` → `SRS` → `Design/UML` → `App Build` → `Import Pilot` → **`Content Triage (350 pd)`** → **`Migration (280 pd)`** → **`Link Validation`** → `Deployment` → `Handover`.
  - **Parallel Tracks:** QA (`WBS 8.1`) runs in parallel after App Build (`M4`); **Fallback Snapshot (`WBS 7.3`)** runs in parallel from `M1` to guarantee Week-26 safety before Deployment.
- **One-liner for viva:** *"Red nodes highlight the 630 person-day Critical Path bottleneck, while the parallel Fallback branch guarantees a verified backup before Week 26."*

#### 8. Gantt Chart (`docs/08_Gantt_Chart/gantt_chart.svg` / `.png`)
- **File:** `docs/08_Gantt_Chart/gantt_chart.svg`
- **What it is:** A horizontal timeline comparing the **42-week workload** against the **26-week licence deadline**.
- **How to read it:**
  - **Governance & Build:** `M1`–`M5`.
  - **Critical Red Bars:** Triage (`23.3 wks` / `350 pd`) + Migration (`18.7 wks` / `280 pd`) = `42 weeks`.
  - **Week-26 Diamond Milestone:** `LICENCE EXPIRY DEADLINE (26 Weeks = 390 pd)`.
  - **Fallback Bar (`active`):** Pre-expiry snapshot readiness finishing before Week 26.
  - **Red Overrun Bar:** `16-WEEK SCHEDULE OVERRUN (240 pd Shortfall)` from Week 26 to Week 42.
- **One-liner for viva:** *"This visually proves why 630 person-days at 15 pd/week hits 42 weeks and collides with the Week-26 deadline—justifying our Fallback bar."*

---

### C. Live UI Charts, Matrices & QA Diagrams (`frontend/` & `docs/`)

#### 9. Workload vs. Licence Deadline Bars (`DashboardPage.jsx`)
- **Where:** Executive Dashboard (`presentation/screenshots/02_executive_dashboard.png`)
- **What it shows:** Gold bar (`26 wks` / `390 pd` = `61.9%`) vs. full-width Navy-to-Red bar (`42 wks` / `630 pd` = `100%`), highlighting the **`240 pd` shortfall**.

#### 10. Live Triage & Migration Distribution Donut Chart (`TriageDonutChart` in `DashboardPage.jsx`)
- **Where:** Executive Dashboard (middle-right card)
- **What it shows:** Interactive SVG donut chart + percentage bars across 6 live buckets (`Pending / Under Review`, `Approved Keep / Queued`, `Migrated Successfully`, `Migration Failed`, `Archived`, `Deleted`), filterable by `All`, `SYNTHETIC_DEMO`, `IMPORTED_CSV`, or `IMPORTED_JSON`.

#### 11. 12 Engineering Teams Live Progress Bars (`DashboardPage.jsx` & `TeamManagementPage.jsx`)
- **Where:** Executive Dashboard & Team Management (`presentation/screenshots/06_team_management.png`)
- **What it shows:** Assigned, Reviewed, Migrated, and `Progress %` bar per team (`Team 01`–`12`) to detect stalled teams (`RISK-02`).

#### 12. Probability × Impact Risk Matrix (`RiskRegisterPage.jsx` & `12_Risk_Register`)
- **Where:** Risk Register (`presentation/screenshots/09_risk_register.png`) & `docs/12_Risk_Register/Risk_Register.md`
- **What it shows:** 3×3 grid plotting Probability (`P`) vs. Impact (`I`) (`Exposure = P × I`):
  - **#1 `RISK-02` (Teams do not review pages):** `0.6 × 7 = 4.2`
  - **#2 `RISK-01` (Licence expires before completion):** `0.4 × 9 = 3.6`
  - **#3 `RISK-04` (No owner after migration):** `0.5 × 6 = 3.0`
  - **#4 `RISK-03` (Broken links after migration):** `0.5 × 4 = 2.0`

#### 13. QA Decision Table, BVA & Equivalence Partitioning (`docs/10_Test_Plan/Test_Plan.md`)
- **Where:** `docs/10_Test_Plan/Test_Plan.md`
- **What it shows:**
  - **BVA:** Tests `T-1 = 364` (`false`), `T = 365` (`true`), `T+1 = 366` (`true`) + reconfigured `T = 180` (`179/180/181`).
  - **EP:** `VALID_RECENT`, `VALID_OUTDATED`, `MISSING` (`null`/`""`), `INVALID` (`2026-02-30`, `2099-01-01`).
  - **8-Rule Decision Table (`R1`–`R8`):** Maps 6 conditions to `KEEP`, `ARCHIVE`, `DELETE` (only when non-useful + duplicate/obsolete + no legal retention), or `MANUAL_REVIEW`.

---

## Part 4: Rapid-Fire Cheat Sheet (Numbers & "Gotcha" Q&A)

### Must-Know Numbers
| Metric | Value | Basis |
| :--- | :---: | :--- |
| Existing Pages | **14,000** | 11 years history |
| Pages to Keep (50%) | **7,000** | `14,000 × 50%` |
| Triage Effort | **350 pd** | `14,000 / 40 pg/pd` (`~23.33 wks`) |
| Migration Effort | **280 pd** | `7,000 / 25 pg/pd` (`~18.67 wks`) |
| Total Workload | **630 pd** | `350 + 280` |
| Weekly Capacity | **15 pd/wk** | `3 (TW) + 12 × 1 (Teams)` |
| Estimated Duration | **42 weeks** | `630 / 15` |
| Licence Deadline | **26 weeks** | `390 pd` available (`26 × 15`) |
| Schedule Delay / Shortfall | **16 wks / 240 pd** | `42 - 26` and `630 - 390` |
| Automated Tests | **6/6 passed (`1039 ms`)** | 14k search `p95 = 23.53 ms`, `max = 33.76 ms` |

### Top Professor Trap Questions & Ready Answers
1. **"42 weeks misses the 26-week deadline—did your project fail?"** → *"No, our estimation is honest. An estimate isn't a fake promise. Exposing the 240 pd shortfall on Day 1 lets leadership add capacity, extend the licence, or trigger our Week-26 Fallback Archive (`FB-01`..`FB-06`)."*
2. **"Why not auto-delete everything older than 1 year?"** → *"Age ≠ obsolescence. Core architecture or compliance docs can be years old and still vital. Age alone never triggers `DELETE`."*
3. **"Why is `365 days` hardcoded?"** → *"It isn't! Because the case study didn't define `T`, `outdated_age_threshold_days` is configurable in Project Settings (tested at `365` and `180`) and flagged for CTO approval."*
4. **"Why separate Triage and Migration?"** → *"Low coupling and safety: they never import each other and communicate only via the `Approved Keep` + `owner_id` database contract enforced by the `FR-07` HTTP `409` guard."*
5. **"What is `LocalDemoPlatformAdapter`?"** → *"An implementation of our `PlatformAdapter` interface storing migrated pages + SHA-256 checksums locally because external Confluence/Notion credentials aren't provisioned yet. Swapping in a real vendor takes one new adapter class."*
6. **"Risk vs. Issue?"** → *"Issues (`ISS-01`..`03`) are already happening today (e.g., 240 pd shortfall); Risks (`RISK-01`..`04`) are future probabilities scored by `P × I`."*
7. **"How do you know it handles 14,000 pages fast?"** → *"Our `nfr_performance_14k.test.js` benchmark seeded 14,000 SQLite pages and ran 20 search/filter queries: `p95 = 23.53 ms`, `max = 33.76 ms` vs. the `2,000 ms` target."*
8. **"How do you stop the new wiki from decaying again?"** → *"Permanent Primary + Backup Owners, 180-day periodic review due dates, and quarterly link scans handed over to Operations (`14_Project_vs_Operations`)."*
