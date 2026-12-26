# WikiMove — Case Study No. 90
## Enterprise Knowledge Base Migration, Triage & Permanent Ownership Platform

**WikiMove** is a full-stack Software Engineering & Project Management system built strictly for **Case Study No. 90** (*Migrating a Company Knowledge Base to a New Platform*). It combines a working three-tier web application (**React + Node.js/Express + SQLite**) with a complete IEEE 830 SRS, 5 UML diagrams, Project Management Plan, WBS, Network Diagram, Gantt Chart, Estimation Sheet, QA Test Plan/Evidence, Risk Register, Issue Log, Deliverables, Study Guide, and Presentation PDFs.

> **Main Project Directory:** All application source code, database files, tests, and documentation live inside [`WikiMove/`](./WikiMove/).

---

## 1. Case Study No. 90 — Baseline Numbers

| Metric | Value | Formula / Basis |
| :--- | :--- | :--- |
| Existing Wiki Pages | **14,000** | Accumulated over 11 years (~50% outdated) |
| Pages to Keep (50%) | **7,000** | `14,000 × 50%` |
| Triage Effort | **350 person-days** | `14,000 / 40 pages/person-day` |
| Migration Effort | **280 person-days** | `7,000 / 25 pages/person-day` |
| Total Required Effort | **630 person-days** | `350 + 280` |
| Weekly Available Capacity | **15 person-days/week** | `3 (Technical Writer) + (12 × 1) (Teams)` |
| Workload-Based Duration | **42 weeks** | `630 / 15` *(estimate, not a guaranteed delivery date)* |
| Licence Deadline | **26 weeks** | 6 months |
| Projected Schedule Delay | **16 weeks** | `42 − 26` |
| Available Effort in 26 Weeks | **390 person-days** | `26 × 15` |
| Effort Shortfall | **240 person-days** | `630 − 390` |

> **Honest Governance Policy:** Because 42 weeks exceeds the 26-week licence deadline, WikiMove flags the 240 person-day shortfall upfront and tracks **Licence-Expiry Fallback Milestones (`FB-01`..`FB-06`)**, critical-page prioritisation, and a verified full-platform export (`GET /api/reporting/export`).

---

## 2. Repository Structure

```text
softwear-final-project/
├── README.md
└── WikiMove/
    ├── frontend/          # React 18 + Vite 6 SaaS application (12 pages)
    ├── backend/           # Node.js + Express REST API (10 modular services)
    ├── database/          # SQLite schema.sql, init.js, seed.js, wikimove.db
    ├── tests/             # BVA, EP, Decision Table, E2E FR/Security & 14k Perf tests
    ├── docs/              # Charter, SRS, RTM, 5 UML Diagrams, WBS, Network, Gantt, QA, Risks
    ├── Deliverables/      # Consolidated PDFs & diagrams package
    ├── presentation/      # Final Report PDF, Presentation PDF, Study Guide PDF & screenshots
    ├── STUDY_GUIDE.md     # Viva script & complete diagram guide
    └── README.md          # Detailed project README
```

### Key Quick Links
- **App Walkthrough & Viva Guide:** [`WikiMove/STUDY_GUIDE.md`](./WikiMove/STUDY_GUIDE.md)
- **IEEE 830 SRS:** [`WikiMove/docs/02_SRS_Document/SRS_WikiMove.md`](./WikiMove/docs/02_SRS_Document/SRS_WikiMove.md)
- **UML Diagrams:** [`WikiMove/docs/04_UML_Diagrams/`](./WikiMove/docs/04_UML_Diagrams/)
- **Network Diagram & Gantt Chart:** [`WikiMove/docs/07_Network_Diagram/`](./WikiMove/docs/07_Network_Diagram/) & [`WikiMove/docs/08_Gantt_Chart/`](./WikiMove/docs/08_Gantt_Chart/)
- **Presentation & Final Report:** [`WikiMove/presentation/`](./WikiMove/presentation/)

---

## 3. Setup & Run Instructions

### Prerequisites
- **Node.js** `v22+` / `v26+` (uses built-in `node:sqlite` and `node:test`)
- **npm** `v10+`

### 1. Initialize & Seed the Database
```bash
cd WikiMove/backend
npm install
npm run db:init
npm run db:seed
```

### 2. Run the Backend API Server
```bash
cd WikiMove/backend
cp .env.example .env   # optional; defaults work out of the box
npm start
```
Backend runs on `http://localhost:4000` (OpenAPI spec at `http://localhost:4000/api/docs`).

### 3. Run the Frontend Application
```bash
cd WikiMove/frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173` (proxies `/api` requests to port `4000`).

### 4. Run Automated Tests
```bash
cd WikiMove/backend
npm test
```

---

## 4. Demo Login Credentials
All demo accounts share password **`WikiMove@2026`**:
- **Project Manager:** `pm@wikimove.local`
- **CTO / Project Sponsor:** `cto.sponsor@wikimove.local`
- **Technical Writer:** `writer@wikimove.local`
- **Team Reviewers (01–12):** `reviewer.team01@wikimove.local` … `reviewer.team12@wikimove.local`
- **System Administrator:** `admin@wikimove.local`
