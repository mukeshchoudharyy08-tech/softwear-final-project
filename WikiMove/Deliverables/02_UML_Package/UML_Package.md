# Software Architecture & UML Design Package
## WikiMove – Case Study No. 90

---

## 1. Modular Architecture (10 Logical Components)

WikiMove is structured into ten cohesive, single-responsibility backend components and a decoupled React presentation layer:

| # | Logical Component | Code Path | Core Responsibility |
| :--- | :--- | :--- | :--- |
| 1 | **User and Access Management** | `backend/src/modules/auth/` | Authentication (scrypt + HMAC-SHA256 JWT) and RBAC role enforcement across the 5 actors. |
| 2 | **Wiki Import Module** | `backend/src/modules/importer/` | RFC-4180 CSV & JSON bulk ingestion, date validation, batch error reporting, and `IMPORTED` vs `SYNTHETIC_DEMO` separation. |
| 3 | **Page Management Module** | `backend/src/modules/pages/` | Page CRUD, full search/filtering, BVA/EP date evaluation, and 13-state lifecycle transition enforcement. |
| 4 | **Triage and Review Module** | `backend/src/modules/triage/` | Configurable triage rules, Decision Table evaluator (`KEEP`/`ARCHIVE`/`DELETE`/`MANUAL_REVIEW`), reviewer comments, and approval workflow. |
| 5 | **Team and Ownership Module** | `backend/src/modules/teams/` | Management of the 12 engineering teams, capacity tracking, primary/backup owner assignment, and ownership history. |
| 6 | **Migration Engine** | `backend/src/modules/migration/` | Enforces the FR-07 `Approved Keep` queue gate and orchestrates target migration via the `PlatformAdapter` interface (`LocalDemoPlatformAdapter`). |
| 7 | **Link Validation Module** | `backend/src/modules/links/` | Scans internal URLs, identifies broken links, maps `old_url -> new_url`, and repairs broken references. |
| 8 | **Reporting and Dashboard Module** | `backend/src/modules/reporting/` | Live SQL KPI aggregations, Case Study No. 90 baseline capacity calculations, configurable settings, and fallback JSON export. |
| 9 | **Risk Management Module** | `backend/src/modules/risks/` | Probability × Impact risk register, RMMM plans, Licence-Expiry Fallback milestones, and separate Issue Log. |
| 10 | **Audit and Logging Module** | `backend/src/modules/audit/` | Immutable event logging (`audit_logs`) recording actor, role, module, action, entity, and payload details. |

---

## 2. Cohesion, Coupling & Separation Justification

### 2.1 High Cohesion
Each module encapsulates one domain capability and its supporting data access:
- `TriageService` focuses solely on rule evaluation, Decision Table logic, reviewer comments, and approval state (`Approved Keep`, `Approved Archive`, `Approved Delete`).
- `MigrationService` focuses solely on queuing eligible pages, tracking retryable `migration_jobs`, and invoking a `PlatformAdapter`.
- `LinkService` focuses solely on extracting, validating, and repairing cross-page references.
- `AuditService` provides a single centralized append-only logging interface invoked across modules.

### 2.2 Low Coupling (Why Triage & Migration Are Separated)
1. **No Direct Module Dependency:** `TriageService` does **not** import or invoke `MigrationService`, and `MigrationService` does **not** import `TriageService`.
2. **State-Contract Boundary (FR-07):** The sole contract between Triage and Migration is the persisted `wiki_pages.status` state (`Approved Keep`) and assigned `owner_id`. `MigrationService.enqueuePage()` enforces a strict status guard (`HTTP 409` if status is anything other than `Approved Keep` or `Migration Failed`).
3. **Platform Adapter Abstraction (`PlatformAdapter`):** `MigrationService` depends only on the abstract `PlatformAdapter.migratePage()` contract. Swapping `LocalDemoPlatformAdapter` for a production Confluence/Notion/Outline REST adapter requires zero changes to Triage, Review, Pages, or Dashboard code.

### 2.3 Inter-Module Communication
- **In-Process Dependency Injection (`app.js`):** Services are instantiated once with the SQLite database handle and shared `AuditService`, then injected into Express routers.
- **Database State & Audit Events:** Workflow progression (`Imported` -> `Pending Review` -> `Under Review` -> `Approved Keep` -> `Queued for Migration` -> `Migrating` -> `Migrated`) is persisted transactionally in SQLite (`withTransaction`), ensuring atomic consistency between `wiki_pages`, `triage_decisions`, `migration_jobs`, `link_records`, and `audit_logs`.

---

## 3. Five Consistent UML Diagrams

Rendered SVG/PNG versions are saved alongside their Mermaid `.mmd` sources in `docs/04_UML_Diagrams/`:

1. **Use Case Diagram:** `01_use_case_diagram.mmd` / `01_use_case_diagram.svg`
2. **Class Diagram:** `02_class_diagram.mmd` / `02_class_diagram.svg`
3. **Sequence Diagram (Triage and Migrate a Page):** `03_sequence_diagram.mmd` / `03_sequence_diagram.svg`
4. **Activity Diagram:** `04_activity_diagram.mmd` / `04_activity_diagram.svg`
5. **State Diagram (13-State WikiPage Lifecycle):** `05_state_diagram.mmd` / `05_state_diagram.svg`
