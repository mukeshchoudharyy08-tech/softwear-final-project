# WikiMove — Complete Study Guide, 5-Minute Viva Script & Diagram Walkthrough
**Case Study No. 90:** *Migrating a Company Knowledge Base to a New Platform*

---

## 1. The 30-Second "Elevator Story" (Understand the Whole Project Instantly)

Imagine a software company has lived in the same office for **11 years** and piled up **14,000 wiki pages** (like 14,000 boxes in a giant storeroom).
- **Half of them (~7,000)** are outdated junk.
- Their old wiki software licence **expires in 6 months (26 weeks)**.
- Nobody owns the cleanup except **1 part-time Technical Writer (3 days/week)**, and **12 engineering teams** who can each spare only **1 day/week**.

If you blindly copy all 14,000 pages to the new platform, the new wiki will be messy on Day 1.
**WikiMove** is the web application and management system we built to:
1. **Sort** every page into **KEEP**, **ARCHIVE**, or **DELETE** (without accidentally deleting old pages that are still useful).
2. **Assign permanent owners** to every kept page so the wiki never rots again.
3. **Move only approved `KEEP` pages** and **fix broken internal links**.
4. **Prove mathematically** that at current staffing, the work takes **42 weeks** (not **26 weeks**)—and provide a safe **Licence-Expiry Fallback Plan** so zero knowledge is lost when Week 26 arrives.

---

## 2. The 5-Minute Viva Script (Word-for-Word, Layman Friendly)

> **Tip:** Speak calmly and treat the numbers like a simple story. At normal speaking speed (~140 words/minute), this script takes **~5 minutes**.

### [0:00 – 0:45] Introduction & The Real-World Problem
> *"Good morning/afternoon Sir/Ma'am. My project is **WikiMove**, based on Case Study No. 90.*
>
> *Here is the real-world problem: a software company has **14,000 internal wiki pages** built up over **11 years**. About **half of them are outdated**, and their current wiki platform licence **expires in 6 months—about 26 weeks**. The CTO wants to clean up the content, move the useful pages to a new platform, and assign permanent owners so the wiki doesn't decay again.*
>
> *The catch is capacity: nobody formally owns this project except one **part-time Technical Writer** who works **3 days a week**, plus **12 engineering teams** who can only spare **1 person-day per week** each. That gives us **15 person-days per week** in total."*

### [0:45 – 1:40] The Math Discovery (42 Weeks vs. 26 Weeks)
> *[Point to the Executive Dashboard / Estimation Sheet]*
>
> *"Before writing any code, we did the exact capacity math from the case study figures—without faking any numbers:*
> - *We have **14,000 pages** to review. At **40 pages per day**, sorting takes **350 person-days**.*
> - *Roughly **50% (7,000 pages)** will be kept. Migrating them at **25 pages per day** takes **280 person-days**.*
> - *So total effort is **350 + 280 = 630 person-days**.*
> - *Divide **630 person-days** by our **15 person-days per week** capacity, and you get **42 weeks**.*
>
> *That creates a huge problem: our deadline is **26 weeks**, where we only have **390 person-days** available. That means we are **16 weeks late** and **240 person-days short**. Instead of pretending we can finish in 26 weeks, our system highlights this shortfall upfront and builds a **Licence-Expiry Fallback Plan**: escalate to the CTO, move critical pages first, try to extend the licence, and export a verified read-only backup before Week 26 so nothing is lost."*

### [1:40 – 2:45] Live Application Walkthrough (What We Actually Built)
> *[Show the live WikiMove app screenshots or browser]*
>
> *"This isn't just a static dashboard—it's a working full-stack web app using **React**, **Node.js/Express**, and a **SQLite relational database** with 10 backend modules and 12 UI pages:*
> 1. ***Import Centre:** We bulk-import pages via CSV or JSON. Notice we clearly tag demo records as `SYNTHETIC_DEMO` so nobody confuses test data with real company exports.*
> 2. ***Team Management:** We assign every page to one of the **12 teams**, with both a **Primary Owner** and a **Backup Owner**.*
> 3. ***Triage Workspace & Review Queue:** Reviewers mark pages **KEEP**, **ARCHIVE**, or **DELETE**. Importantly, **age alone never deletes a page**—an old architecture doc might still be essential! Every decision goes through approval.*
> 4. ***Migration Centre:** There is a strict security gate here—**only `Approved Keep` pages with an owner** can enter the migration queue. Since we don't have live company wiki passwords, we use a clean **Adapter interface (`LocalDemoPlatformAdapter`)** that simulates the target store locally without faking an external cloud migration.*
> 5. ***Link Validation:** It scans internal links, spots broken ones, and maps old URLs to new URLs."*

### [2:45 – 3:35] Software Design & Testing Proof
> *[Point to Architecture / Test Evidence]*
>
> *"Two key engineering highlights:*
> - ***Loose Coupling:** Our Triage module and Migration module never call each other directly—they only communicate through the database status (`Approved Keep`). That keeps the code clean and safe.*
> - ***Real Automated Testing:** We ran **6 automated test suites**, and all **6 passed**:*
>   - *We used **Boundary Value Analysis** on the page age threshold `T` (testing `T-1`, `T`, and `T+1` days, plus missing and invalid dates).*
>   - *We built a **Decision Table** for Keep/Archive/Delete rules.*
>   - *We tested **security** (blocking unauthorized users with HTTP 401/403).*
>   - *And we loaded an actual **14,000-page database** to test search speed—95% had to finish under 2 seconds, and **100% finished with a p95 of ~23 milliseconds**.*
>   - *Tests that need live production hosting—like 30-day uptime and post-release defect counts—are honestly marked **Pending**."*

### [3:35 – 4:30] Risk Management & Project vs. Operations
> *[Point to Risk Register & Project vs. Operations]*
>
> *"For project management, we ranked the 4 given risks using **Probability × Impact**:*
> 1. ***Teams don't review pages** (`0.6 × 7 = 4.2`) — #1 highest risk.*
> 2. ***Licence expires before completion** (`0.4 × 9 = 3.6`) — #2.*
> 3. ***No owner after migration** (`0.5 × 6 = 3.0`) — #3.*
> 4. ***Broken links after migration** (`0.5 × 4 = 2.0`) — #4.*
> *We created full **RMMM plans** (Mitigation, Monitoring, Management) for the top three, and kept problems that have **already happened**—like having no project owner—in a **separate Issue Log**.*
>
> *Finally, we separated the **Project** (a temporary 1-time move of 14,000 pages) from **Operations** (ongoing weekly maintenance, 180-day periodic reviews, and link checks after handover)."*

### [4:30 – 5:00] Conclusion
> *"To wrap up: WikiMove delivers a working 12-page web application, a relational database, 6 passing automated test suites, an IEEE 830 SRS with 11 functional and 6 measurable non-functional requirements, 5 consistent UML diagrams, and a complete project plan, estimation sheet, risk register, and presentation. Thank you—I'm happy to take any questions."*

---

## 3. One-Glance Number Cheat Sheet (Memorize These!)

| Item | Exact Value | Simple Explanation |
| :--- | :--- | :--- |
| Total Pages | **14,000** | Accumulated over 11 years (~50% outdated) |
| Pages to Keep | **7,000** | `14,000 × 50%` |
| Triage Speed & Effort | **40 pages/day → 350 days** | `14,000 / 40 = 350 person-days` |
| Migration Speed & Effort | **25 pages/day → 280 days** | `7,000 / 25 = 280 person-days` |
| Total Workload | **630 person-days** | `350 + 280` |
| Weekly Crew Capacity | **15 person-days/week** | Tech Writer (`3`) + 12 Teams (`12 × 1`) |
| Estimated Duration | **42 weeks** | `630 / 15` *(workload estimate, not a guarantee)* |
| Licence Deadline | **26 weeks** | 6 months |
| Schedule Delay | **16 weeks late** | `42 − 26` |
| Available in 26 Weeks | **390 person-days** | `26 × 15` |
| Effort Shortfall | **240 person-days short** | `630 − 390` |
| Risk Ranking (`P × I`) | **4.2 → 3.6 → 3.0 → 2.0** | Teams don't review (4.2), Licence (3.6), No owner (3.0), Links (2.0) |

---

## 4. Every Graph & Diagram Explained in Simple Language

There are **11 visual diagrams and charts** across the WikiMove documentation and web application. Here is exactly what each one shows and how to explain it in plain English.

---

### Diagram 1: Use Case Diagram (`docs/04_UML_Diagrams/01_use_case_diagram.svg`)
- **What it is:** A "Who can do what" map of the system.
- **How to read it:**
  - The **5 stick figures** on the left are the **Actors** (the 5 user roles): **CTO/Sponsor**, **Project Manager**, **Technical Writer**, **Engineering Team Reviewer**, and **Administrator**.
  - The **big box** in the middle is the **WikiMove System Boundary**.
  - Each **oval** inside (`UC-01` to `UC-12`) is a major feature (like Bulk Import, Search Pages, Assign Owners, Triage, Migrate, Validate Links, View Dashboard, Manage Risks).
  - The **lines** connect each person to the features they are allowed to use.
- **Key line for your professor:** *"This diagram proves our role-based access control: for example, Reviewers inspect and triage pages, while only Admins/PMs/Technical Writers run bulk imports or trigger migrations, and the CTO focuses on approvals, risks, and dashboards."*

---

### Diagram 2: Class Diagram (`docs/04_UML_Diagrams/02_class_diagram.svg`)
- **What it is:** The structural blueprint of our database tables and code objects.
- **How to read it:**
  - Each **rectangle** is one core entity (**11 classes total**): `User`, `EngineeringTeam`, `WikiPage`, `PageOwner`, `Review`, `TriageDecision`, `MigrationJob`, `LinkRecord`, `Risk`, `Issue`, and `AuditLog`.
  - Top half of a box = **data fields** (attributes like `title`, `status`, `oldUrl`). Bottom half = **actions** (methods like `evaluateAge()`, `enqueueApprovedKeep()`).
  - Numbers on the lines (`1`, `0..*`, `1..*`) are **multiplicities**: e.g., **1** `EngineeringTeam` owns **0 or more (`0..*`)** `WikiPage` records; **1** `WikiPage` can have **many** `Review` comments and `LinkRecord` entries.
- **Key line for your professor:** *"Notice how `WikiPage` is at the center, while `Risk` and `Issue` are separate classes, and `PageOwner` keeps a full history so a page never becomes an orphan."*

---

### Diagram 3: Sequence Diagram — "Triage and Migrate a Page" (`docs/04_UML_Diagrams/03_sequence_diagram.svg`)
- **What it is:** A step-by-step timeline showing **who talks to whom, in exact order**, when a single page goes through review and migration.
- **How to read it:**
  - Across the top are the **participants**: Reviewer, Page Management Module, Triage & Review Module, Migration Engine, `PlatformAdapter`, Link Validation Module, and Audit Module.
  - Time flows **top to bottom** along the vertical dashed lines.
  - Arrows show API/method calls from left to right.
  - The big **`alt` (alternative) boxes** show the **3 possible triage outcomes**:
    1. **KEEP:** Page becomes `Approved Keep` → passes the Migration Queue guard → `PlatformAdapter` tries to migrate it → inner `alt` box shows **Succeeds** (`Migrated` + links updated to `REDIRECTED`) or **Fails** (`Migration Failed`, ready to retry).
    2. **ARCHIVE:** Page becomes `Approved Archive` → `Archived` (stored safely, not migrated).
    3. **DELETE:** Page becomes `Approved Delete` → `Deleted` (only allowed if not under legal retention and confirmed duplicate/obsolete; incoming links marked `BROKEN`).
- **Key line for your professor:** *"This diagram proves loose coupling: Triage never calls Migration directly—it stops at `Approved Keep`, and the Migration Engine picks it up only after verifying that status."*

---

### Diagram 4: Activity Diagram (`docs/04_UML_Diagrams/04_activity_diagram.svg`)
- **What it is:** A flowchart of the end-to-end business process from start to finish.
- **How to read it:**
  - Starts at the top pill (**Bulk Wiki Export**), moves through **Import CSV/JSON** → **Validate Dates** → **Assign Team & Owner** → **Reviewer Inspects Page**.
  - Hits a **Decision Diamond** (`Triage Decision Table`):
    - If info is missing or rejected → loops back to **Needs Re-review**.
    - If **ARCHIVE** or **DELETE** → goes straight to completion.
    - If **KEEP** → passes the **FR-07 Gate** → **Execute Migration** → checks if migration succeeded (if **No**, loops back to retry!) → **Link Validation** (if broken links exist, loops through **Repair Links** until clean) → **Completion & Operations Handover**.
- **Key line for your professor:** *"Unlike a simple straight line, this diagram shows our real error-recovery loops—for failed migrations, missing metadata re-reviews, and broken-link repairs."*

---

### Diagram 5: State Diagram (`docs/04_UML_Diagrams/05_state_diagram.svg`)
- **What it is:** The complete **13-stage life cycle** of a single `WikiPage` inside our database.
- **How to read it:**
  - Rounded boxes are the **exact 13 statuses** stored in SQLite (`Imported`, `Pending Review`, `Under Review`, `Approved Keep`, `Approved Archive`, `Approved Delete`, `Queued for Migration`, `Migrating`, `Migrated`, `Migration Failed`, `Archived`, `Deleted`, `Needs Re-review`).
  - Arrows are **allowed transitions**, and text in `[square brackets]` are **guards** (rules that must be true, e.g., `[FR-07 Guard & ownerId != null]` before queuing, or `[legalRetention == false]` before deleting).
- **Key line for your professor:** *"Every one of these 13 states is enforced in our actual backend code and SQLite `CHECK` constraints—so a page can never jump illegally from `Imported` straight to `Migrated`."*

---

### Diagram 6: Activity Network Diagram & Critical Path (`docs/07_Network_Diagram/network_diagram.svg`)
- **What it is:** A dependency map showing which project tasks must finish before the next ones can start, and which path controls the total finish date.
- **How to read it:**
  - Circles (`M1`..`M9`) are **Milestones**; boxes (`WBS 2.0`..`WBS 10.0`) are **Work Packages**.
  - Arrows show **Predecessors → Successors**.
  - The **Red-bordered boxes** (`Content Triage: 350 pd` → `Migration: 280 pd` → `Link Validation`) mark the **Critical Path**—any delay on these boxes delays the entire project.
  - Notice the side branch (`WBS 7.3: Pre-Expiry Snapshot & Read-Only Fallback before Wk 26`) running in parallel so even though the Critical Path takes 42 weeks, our safety net is ready before Week 26.
- **Key line for your professor:** *"We did not invent fake task durations for software coding or approvals because the case study doesn't give them—the Critical Path clearly highlights the quantified 630 person-day triage + migration bottleneck."*

---

### Diagram 7: Gantt Chart (`docs/08_Gantt_Chart/gantt_chart.svg`)
- **What it is:** A calendar timeline bar chart comparing our **42-week workload** against the **26-week licence deadline**.
- **How to read it:**
  - **Left column** groups phases into 4 bands: *Governance & Build*, *Fixed-Rate Workload*, *Licence & Fallback*, and *QA & Closure*.
  - **Red bars** show the critical workload: *Content Triage (~23.3 weeks)* followed by *Page Migration (~18.7 weeks)*.
  - **Red diamond at W26** is the **Licence Expiry Deadline (26 weeks = 390 pd)**.
  - **Grey box just before W26** is the **Fallback Export & Read-Only Archive Readiness** window.
  - **Red bar from W26 to W42** visibly shows the **16-Week Schedule Overrun (240 pd shortfall)**.
- **Key line for your professor:** *"This chart makes the deadline conflict visually obvious at a single glance—proving why we must escalate the 240-day shortfall and prepare a Week-26 backup."*

---

### Chart 8: Workload vs. Licence Deadline Comparison Bar (Executive Dashboard UI)
- **Where it appears:** Top-left chart card on the **Executive Dashboard**.
- **What it shows:** Two side-by-side horizontal progress bars:
  - Gold bar: **26 weeks** (Available: 390 person-days).
  - Navy-to-red bar: **42 weeks** (Required: 630 person-days @ 15 pd/week).
  - Summary box underneath: `350 pd Triage` + `280 pd Migration` = `240 pd Shortfall`.
- **Key line:** *"Every time the CTO opens the dashboard, this card reminds leadership of the 16-week gap using live baseline math."*

---

### Chart 9: Interactive Triage & Migration Distribution Donut Chart (Executive Dashboard UI)
- **Where it appears:** Top-right chart card on the **Executive Dashboard**.
- **What it shows:** A circular ring chart breaking down **all pages currently in the SQLite database** into 6 live categories: *Pending/Under Review*, *Approved Keep/Queued*, *Migrated Successfully*, *Migration Failed*, *Archived*, and *Deleted*. Hovering a slice or row highlights that slice and shows the exact count in the center.
- **Key line:** *"Unlike static mockups, these slices recalculate live via SQL queries whenever you import, triage, or migrate pages."*

---

### Chart 10: 12 Engineering Teams Progress Bars (Dashboard & Team Management UI)
- **Where it appears:** Bottom-left table on **Executive Dashboard** and full table on **Team Management**.
- **What it shows:** Each of the **12 teams (`TEAM-01` to `TEAM-12`)**, showing their capacity (`1 pd/week`), total assigned pages, reviewed count, migrated count, unowned pages, and a percentage progress bar (`(total - pending) / total`).
- **Key line:** *"Since Risk #1 is teams not reviewing their pages, this chart lets the Project Manager spot immediately which of the 12 teams is falling behind."*

---

### Chart 11: Probability × Impact Risk Matrix (Risk Register UI & `12_Risk_Register`)
- **Where it appears:** **Risk Register** page (bottom-left) and `12_Risk_Register.pdf`.
- **What it shows:** A 3×3 color-coded grid plotting **Probability (`P`)** on the vertical axis against **Impact (`I`)** on the horizontal axis:
  - **Red Zone (Critical):** `#1 Teams do not review pages (4.2)` and `#2 Licence expires before completion (3.6)`.
  - **Amber Zone (High/Medium):** `#3 No owner after migration (3.0)`.
  - **Green Zone (Lower):** `#4 Broken links after migration (2.0)`.
- **Key line:** *"Instead of guessing which risk to tackle first, multiplying Probability × Impact immediately puts Team Engagement (4.2) and Licence Expiry (3.6) at the top for full RMMM planning."*

---

## 5. Top 8 Viva Questions & Easy 2-Sentence Answers

1. **Q: Why didn't your plan finish within the 6-month (26-week) licence deadline?**
   > *"Because the case study gives fixed numbers: 630 person-days of work and only 15 person-days per week of team capacity, which mathematically equals 42 weeks. Rather than falsifying productivity rates, we honestly escalated the 240 person-day shortfall and built a Week-26 fallback export and read-only archive plan."*

2. **Q: Why can't you just auto-delete every page older than 1 year?**
   > *"Because age does not equal uselessness—core architecture guides or compliance records can be years old and still critical. In WikiMove, the age threshold `T` is configurable (pending CTO approval), and our backend enforces that deletion requires confirming the page is not useful, has no historical value, has no legal retention, and is duplicate or obsolete."*

3. **Q: Did you really migrate 14,000 real company pages to an external platform?**
   > *"No—and we never pretend we did. Because external platform credentials aren't provided in a case study, we built a clean `PlatformAdapter` interface with a `LocalDemoPlatformAdapter` that persists migrated pages locally, and we tag all demo records as `SYNTHETIC_DEMO` so they are never confused with real company CSV/JSON imports."*

4. **Q: What is the difference between a Risk and an Issue in your project?**
   > *"A **Risk** is a future problem that might happen (like broken links after migration), so it goes in the Risk Register with Probability × Impact. An **Issue** is a problem that has **already happened** (like having no project owner at start, 50% outdated content, or the 240-day capacity shortfall), so we track those in a separate Issue Log."*

5. **Q: Why did you separate the Triage module and Migration module?**
   > *"For **low coupling and safety**. Triage decides what happens to a page (`KEEP`/`ARCHIVE`/`DELETE`), while Migration only executes moves on `Approved Keep` pages with an assigned owner. Even if we change the target wiki vendor tomorrow, Triage code doesn't need to change at all."*

6. **Q: How did you test the search speed requirement (NFR-02)?**
   > *"We didn't guess—we actually seeded **14,000 rows** into SQLite in an automated test (`nfr_performance_14k.test.js`) and ran 20 real search and filter queries across them. 100% finished under the 2-second target, with a 95th percentile of ~23 milliseconds."*

7. **Q: Why are NFR-03, NFR-05, NFR-06, and DRE marked 'Pending' in your Test Evidence?**
   > *"Because in QA, you should never fabricate test results. 30-day uptime (NFR-03), production restore drills (NFR-05), live team usability trials (NFR-06), and post-release Defect Removal Efficiency (DRE) require a live production rollout period, so we honestly label them `Pending` while reporting the 6 automated test suites that actually ran and passed."*

8. **Q: What is the difference between Project and Operations here?**
   > *"The **Project** is the temporary 1-time mission to clean, migrate, and validate the 14,000 legacy pages and hand over the system. **Operations** is the continuous, repetitive work after handover—keeping permanent primary/backup owners active, running 180-day periodic content reviews, fixing new broken links, and maintaining backups so the wiki never decays again."*
