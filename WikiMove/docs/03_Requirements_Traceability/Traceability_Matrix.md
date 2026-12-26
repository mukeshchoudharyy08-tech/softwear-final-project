# Requirements Traceability Matrix (RTM)
## WikiMove – Case Study No. 90

Every Functional Requirement (FR-01 to FR-11) and Non-Functional Requirement (NFR-01 to NFR-06) is traced across Architecture Module, UI View, API Endpoint, Automated/Planned Test Case, and Observed Verification Status.

| Req ID | Requirement Title | MoSCoW | Logical Module(s) | UI Page(s) | API Endpoint(s) | Test Case(s) | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-01** | Wiki Import (CSV/JSON) | MUST HAVE | 2. Wiki Import Module | Import Centre | `POST /api/import`, `GET /api/import/batches` | `TC-FR01-01`, `TC-FR01-02` | **Passed** |
| **FR-02** | Page Management | MUST HAVE | 3. Page Management Module | Wiki Pages, Page Detail Modal | `GET /api/pages/:id`, `PATCH /api/pages/:id` | `TC-FR02-01` | **Passed** |
| **FR-03** | Search and Filtering | MUST HAVE | 3. Page Management Module | Wiki Pages | `GET /api/pages` | `TC-FR03-01`, `NFR-02` | **Passed** |
| **FR-04** | Team and Owner Assignment | MUST HAVE | 5. Team & Ownership Module | Team Management, Wiki Pages | `GET /api/teams`, `POST /api/teams/assign/:pageId`, `POST /api/teams/bulk-assign` | `TC-FR04-01` | **Passed** |
| **FR-05** | Content Triage (Keep/Archive/Delete + Rules) | MUST HAVE | 4. Triage & Review Module | Triage Workspace | `GET /api/triage/rules`, `GET /api/triage/recommend/:pageId`, `POST /api/triage/decide/:pageId` | `BVA-01`, `BVA-02`, `EP-01`, `DT-01`, `TC-FR05-01` | **Passed** |
| **FR-06** | Review Workflow | MUST HAVE | 4. Triage & Review Module | Review Queue, Triage Workspace | `POST /api/triage/start-review/:pageId`, `POST /api/triage/decisions/:id/review`, `POST /api/triage/comments/:pageId` | `TC-FR06-01`, `TC-FR06-02` | **Passed** |
| **FR-07** | Migration Queue (Approved KEEP Only) | MUST HAVE | 6. Migration Engine | Migration Centre | `POST /api/migration/queue/:pageId`, `POST /api/migration/queue-approved` | `TC-FR07-01`, `TC-FR07-02` | **Passed** |
| **FR-08** | Page Migration via Adapter | MUST HAVE | 6. Migration Engine + `PlatformAdapter` | Migration Centre | `POST /api/migration/run/:jobId`, `POST /api/migration/run-queued` | `TC-FR08-01`, `TC-FR08-02` | **Passed** |
| **FR-09** | Link Validation & Repair | MUST HAVE | 7. Link Validation Module | Link Validation | `GET /api/links`, `POST /api/links/scan`, `POST /api/links/:id/repair` | `TC-FR09-01` | **Passed** |
| **FR-10** | Project Dashboard | SHOULD HAVE | 8. Reporting & Dashboard Module | Executive Dashboard, Reports & Analytics | `GET /api/reporting/dashboard`, `GET /api/reporting/export` | `TC-FR10-01` | **Passed** |
| **FR-11** | Ownership & Audit | SHOULD HAVE | 5. Ownership + 10. Audit & Logging | Audit Logs, Team Management, Page Detail Modal | `GET /api/audit`, `GET /api/teams/ownership-history/:pageId` | `TC-FR11-01` | **Passed** |
| **NFR-01** | Link Integrity (100% resolved/mapped) | Target (CTO Approval) | 7. Link Validation Module | Link Validation | `POST /api/links/scan`, `POST /api/links/:id/repair` | `TC-FR09-01` | **Passed** (Automated test case; full prod cutover Pending) |
| **NFR-02** | Search Performance (95% <= 2s @ 14k pages) | Target (CTO Approval) | 3. Page Management Module | Wiki Pages | `GET /api/pages` | `NFR-02` (`nfr_performance_14k.test.js`) | **Passed** (100% <= 2000ms, p95 = 23.53ms) |
| **NFR-03** | Availability (>= 99.5% monthly) | Target (CTO Approval) | All Modules | Health Endpoint | `GET /api/health` | `TC-NFR03-01` | **Pending** (Requires 30-day prod telemetry) |
| **NFR-04** | Security (100% unauthorized rejected) | Target (CTO Approval) | 1. User & Access Management | Login View, All Protected APIs | `POST /api/auth/login`, RBAC Middleware | `TC-NFR04-01`, `TC-NFR04-02` | **Passed** |
| **NFR-05** | Backup & Recovery (RPO<=24h, RTO<=4h) | Target (CTO Approval) | Database & Export | Reports & Analytics | `GET /api/reporting/export` + SQLite backup | `TC-NFR05-01` | **Pending** (Ops restore drill not yet run) |
| **NFR-06** | Usability (>= 90% unassisted triage) | Target (CTO Approval) | 4. Triage & Review UI | Triage Workspace | UI Workflow | `TC-NFR06-01` | **Pending** (Team pilot session not yet run) |
