# Project vs. Operations Separation & Handover Guide
## WikiMove – Case Study No. 90

---

## 1. Syllabus Distinction: Project vs. Operations

| Dimension | **PROJECT (WikiMove Migration Initiative)** | **OPERATIONS (Ongoing Knowledge Governance)** |
| :--- | :--- | :--- |
| **Definition** | A **temporary initiative** with a defined start and end that creates a **unique outcome**. | **Continuous and repetitive work** that sustains business value after project completion. |
| **Primary Goal** | Clean, triage, migrate, and validate the 14,000-page legacy wiki onto the new platform and establish ownership. | Keep the new knowledge base accurate, owned, linked, and decay-free indefinitely. |
| **Activities in WikiMove** | - Bulk import of 14,000 legacy pages<br>- One-time triage (`KEEP` / `ARCHIVE` / `DELETE`)<br>- Migration of approved `KEEP` pages (~7,000)<br>- Post-migration link validation & redirect repair<br>- Pre-expiry fallback export & formal handover | - Maintain permanent primary & backup page owners<br>- Conduct periodic content reviews (180-day cadence)<br>- Update or archive newly outdated information<br>- Monitor and repair internal broken links<br>- Maintain RBAC permissions & backups<br>- Track ongoing knowledge-base quality metrics |
| **Duration** | Temporary (42-week workload estimate at 15 pd/wk; or phased past Week 26 via fallback archive). | Ongoing / permanent post-handover. |
| **Accountable Owner** | Appointed Project Manager (sponsored by CTO). | Knowledge Operations Lead / Technical Writer + 12 Engineering Team Leads. |

---

## 2. Handover Procedure from Project to Operations
1. **Verify Permanent Ownership (`FR-11`):** Confirm 100% of migrated pages have an active `owner_id`, `backup_owner_id`, and `next_review_due_at` date populated in `wiki_pages` and `page_ownership_history`.
2. **Transfer Access & Administration:** Hand over `ADMIN` and `TECHNICAL_WRITER` operational credentials, RBAC matrix, and `Project Settings` (`review_cadence_days`, `outdated_age_threshold_days`).
3. **Verify Backup & Recovery Runbook (`NFR-05`):** Confirm scheduled database snapshots and verified archive exports meet RPO <= 24 hours and RTO <= 4 hours.
4. **Operational Cadence Activation:** Trigger monthly orphaned-page checks (mitigating `RISK-04`) and quarterly link-scan sweeps (`POST /api/links/scan`).
5. **Formal Closure Sign-Off:** Obtain CTO/Sponsor and Operations Lead sign-off in `15_Closure_Report`.
