# WikiMove — Case Study No. 90
## Enterprise Knowledge Base Migration, Triage & Permanent Ownership Platform

WikiMove is a full-stack Software Engineering & Project Management system built strictly from **Case Study No. 90** (*Migrating a Company Knowledge Base to a New Platform*). It combines a working three-tier web application (React + Node.js/Express + SQLite) with a complete IEEE 830 SRS, 5 consistent UML diagrams, Project Management Plan, WBS, Network Diagram, Gantt Chart, Estimation Sheet, QA Test Plan/Evidence, Risk Register, Issue Log, and Presentation deliverables.

---

## 1. Case Study No. 90 — Fixed Baseline Numbers

| Metric | Value | Formula / Basis |
| :--- | :--- | :--- |
| Existing Wiki Pages | **14,000** | Given (accumulated over 11 years; ~50% outdated) |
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

> **Honest Governance Policy:** WikiMove does not falsify timelines. Because 42 weeks exceeds the 26-week licence deadline, the application tracks **Licence-Expiry Fallback Milestones (`FB-01`..`FB-06`)**, critical-page prioritisation, and a verified full-platform export (`GET /api/reporting/export`).

---

## 2. Folder Structure

```
WikiMove/
├── frontend/               # React 18 + Vite SaaS application (12 pages)
├── backend/                # Node.js + Express REST API (10 modular services)
├── database/               # SQLite schema.sql, init.js, seed.js, wikimove.db
├── tests/                  # Automated BVA, EP, Decision Table, E2E FR/Security & 14k Perf tests
├── docs/
│   ├── 01_Project_Charter/
│   ├── 02_SRS_Document/
│   ├── 03_Requirements_Traceability/
│   ├── 04_UML_Diagrams/
│   ├── 05_Project_Plan/
│   ├── 06_WBS/
│   ├── 07_Network_Diagram/
│   ├── 08_Gantt_Chart/
│   ├── 09_Estimation_Sheet/
│   ├── 10_Test_Plan/
│   ├── 11_Test_Evidence/
│   ├── 12_Risk_Register/
│   ├── 13_Issue_Log/
│   ├── 14_Project_vs_Operations/
│   └── 15_Closure_Report/
├── presentation/
│   ├── WikiMove_Project_Report.pdf
│   ├── WikiMove_Presentation.pdf
│   └── screenshots/
└── README.md
```

---

## 3. Setup & Run Instructions

### Prerequisites
- Node.js `v22+` / `v26+` (uses built-in `node:sqlite` and `node:test`)
- npm `v10+`

### Step 1: Initialize & Seed the Database
```bash
cd WikiMove/backend
npm install
npm run db:init
npm run db:seed
```
*(Demo records are explicitly tagged `SYNTHETIC_DEMO` in SQLite and separated from `IMPORTED_CSV` / `IMPORTED_JSON` company records.)*

### Step 2: Run the Backend API Server
```bash
cd WikiMove/backend
cp .env.example .env   # optional; defaults work out of the box
npm start
```
Backend listens on `http://localhost:4000` (OpenAPI spec at `http://localhost:4000/api/docs`).

### Step 3: Run the Frontend Application
```bash
cd WikiMove/frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173` (proxying `/api` requests to port `4000`).

### Step 4: Execute the Automated Test Suite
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
- **Team 01 Reviewer:** `reviewer.team01@wikimove.local` (through `reviewer.team12@wikimove.local`)
- **System Administrator:** `admin@wikimove.local`

---

## 5. External Adapter Note
Without production credentials for a third-party wiki API, `MigrationService` uses `LocalDemoPlatformAdapter`, which persists migrated content, metadata, attachments, and SHA-256 checksums into the local `migrated_platform_store` table. Implementing a real vendor adapter requires extending `PlatformAdapter` (`backend/src/modules/migration/adapters/PlatformAdapter.js`).
