# Risk Register & RMMM Package
## WikiMove – Case Study No. 90

---

## 1. Exposure-Ranked Risk Register (Fixed Source Values)

**Formula:** $\text{Risk Exposure} = \text{Probability (P)} \times \text{Impact (I)}$

| Rank | Risk ID | Risk Description | Probability (P) | Impact (I) | Exposure (P × I) | Owner Role | Status |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **1** | **RISK-02** | **Teams do not review pages** | **0.6** | **7** | **4.2** | Project Manager & Engineering Team Leads | Mitigating |
| **2** | **RISK-01** | **Licence expires before completion** | **0.4** | **9** | **3.6** | CTO / Project Sponsor & Project Manager | Mitigating |
| **3** | **RISK-04** | **No owner after migration** | **0.5** | **6** | **3.0** | Technical Writer & Engineering Team Leads | Open |
| **4** | **RISK-03** | **Broken links after migration** | **0.5** | **4** | **2.0** | Migration Engineer & Technical Writer | Monitored |

---

## 2. Probability–Impact Matrix

| Probability \ Impact | Low Impact (1–4) | Medium Impact (5–7) | High Impact (8–10) |
| :--- | :--- | :--- | :--- |
| **High ($P \ge 0.6$)** | — | **#1 RISK-02: Teams do not review pages** ($P=0.6, I=7, E=\mathbf{4.2}$) | — |
| **Medium ($0.4 \le P < 0.6$)** | **#4 RISK-03: Broken links after migration** ($P=0.5, I=4, E=\mathbf{2.0}$) | **#3 RISK-04: No owner after migration** ($P=0.5, I=6, E=\mathbf{3.0}$) | **#2 RISK-01: Licence expires before completion** ($P=0.4, I=9, E=\mathbf{3.6}$) |
| **Low ($P < 0.4$)** | — | — | — |

---

## 3. Detailed RMMM Plans for the Top Three Risks

### Top Risk #1: RISK-02 — Teams Do Not Review Pages (Exposure = 4.2)
- **Risk:** Engineering teams state they have no time (`1 person-day/week` per team across 12 teams) and fail to review their share of the 14,000 pages, stalling the entire triage pipeline (`350 person-days`).
- **Mitigation:**
  1. Pre-assign every page to its owning team (`FR-04`) so reviewers open a clean, pre-filtered team queue (`Review Queue`).
  2. Provide automated Decision Table recommendations (`FR-05`) and batch filtering to keep throughput at >= 40 pages/person-day.
  3. Schedule protected weekly 1-day team review blocks backed by CTO mandate.
- **Monitoring:**
  - Weekly team-wise progress audit in the WikiMove Dashboard (`FR-10`), flagging any team falling below target weekly triage velocity.
- **Management / Contingency:**
  - Escalate non-compliant teams to the CTO/Sponsor in the bi-weekly steering review; temporarily reassign Technical Writer capacity (3 pd/wk) to unblock stalled critical-page queues.

### Top Risk #2: RISK-01 — Licence Expires Before Completion (Exposure = 3.6)
- **Risk:** With fixed 15 person-days/week capacity, completing 630 person-days takes **42 weeks**, missing the **26-week** licence deadline by **16 weeks (240 person-days shortfall)**.
- **Mitigation (Including Mandatory Licence-Expiry Fallback):**
  1. **Escalate** the 240 person-day shortfall immediately to the CTO/Sponsor (`FB-01`).
  2. **Prioritise** mission-critical, security, compliance, and high-traffic pages (`is_critical = true`, high `monthly_views`) for Wave 1 migration (`FB-02`).
  3. **Arrange a licence extension** (minimum 16-week bridge extension) with the legacy vendor if commercially viable (`FB-03`).
- **Monitoring:**
  - Track weekly remaining effort vs. the live licence-expiry countdown (`FR-10`) and fallback milestones `FB-01`..`FB-06`.
- **Management / Contingency (Licence-Expiry Fallback Execution):**
  1. Secure a **complete, verified export** (CSV/JSON + attachments + checksums via `/api/reporting/export`) prior to Week 26 (`FB-04`, `FB-06`).
  2. Stand up a **read-only searchable archive backup** (`FB-05`) accessible to all 12 teams so zero knowledge is lost if the legacy licence terminates.
  3. Continue triaging and migrating remaining Wave-2/3 pages from the verified export archive without vendor lock-in.

### Top Risk #3: RISK-04 — No Owner After Migration (Exposure = 3.0)
- **Risk:** Once pages move to the new platform, lack of permanent ownership causes the new wiki to decay just like the 11-year legacy wiki.
- **Mitigation:**
  1. Enforce a hard **Ownership Guard** in `MigrationService.enqueuePage()`: pages without an assigned `owner_id` are blocked from entering the migration queue.
  2. Assign both a **Primary Owner** and a **Backup Owner** plus a `180-day` operational review due date (`FR-11`).
- **Monitoring:**
  - Monthly operational audit of `unowned_pages` and overdue `next_review_due_at` dates.
- **Management / Contingency:**
  - Auto-escalate orphaned pages (e.g., after staff departure) to the owning Engineering Team Lead (`lead_user_id`) for reassignment within 10 business days.

---

## 4. Risk #4 Summary: RISK-03 — Broken Links After Migration (Exposure = 2.0)
- **Mitigation:** Automated internal link scan (`FR-09`), automatic `old_url -> new_url` redirect mapping on migration, and manual repair workflow.
- **Monitoring:** Link Validation dashboard tracking Broken Link count toward `0` (NFR-01).
- **Management:** Route unresolved links to page owners before Wave cutover.


---

# Separate Issue Log (Current Occurred Problems)
## WikiMove – Case Study No. 90

> [!NOTE]
> Per project management best practice, **Issues** (problems that have *already occurred*) are maintained strictly separate from **Risks** (uncertain future events).

| Issue ID | Severity | Status | Problem Description (Already Occurred) | Owner Role | Current Resolution / Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **ISS-01** | **CRITICAL** | `IN_PROGRESS` | **No formally appointed Project Owner at project start:** Case Study confirms nobody owns the project except a part-time Technical Writer. | CTO / Project Sponsor | Project Charter (`01_Project_Charter`) defines explicit Sponsor and Project Manager fields awaiting formal executive sign-off. |
| **ISS-02** | **HIGH** | `IN_PROGRESS` | **~50% of 14,000 pages accumulated over 11 years are outdated:** Historical lack of ownership allowed roughly 7,000 pages to decay prior to project start. | Technical Writer | WikiMove enforces configurable triage rules, review approval, and 180-day operational review cycles (`FR-05`, `FR-11`). |
| **ISS-03** | **CRITICAL** | `OPEN` | **240 person-day capacity shortfall against 26-week licence deadline:** Stated capacity (15 pd/wk × 26 wks = 390 pd) is 240 pd short of the 630 pd required (42 weeks). | CTO / Project Sponsor | Escalated on Executive Dashboard and Estimation Sheet; Licence-Expiry Fallback milestones (`FB-01`..`FB-06`) activated. |


---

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


---

# Project Closure Report & Lessons Learned
## WikiMove – Case Study No. 90
**Status:** Closure Template & Pre-Handover Readiness Note (Real 14,000-Page Production Migration Pending Execution)

---

## 1. Project Summary & Baseline Comparison
- **Project:** WikiMove – Migrating a Company Knowledge Base to a New Platform.
- **Delivered System:** Complete modular full-stack web application (`frontend/`, `backend/`, `database/`, `tests/`) implementing all 11 FRs, configurable triage rules, local migration adapter, link validation, RBAC security, and audit logging.
- **Fixed Baseline Figures Maintained:** `14,000` pages | `7,000` expected kept (50%) | `350` triage pd | `280` migration pd | `630` total pd | `15` pd/wk | `42` weeks estimated vs. `26`-week deadline (`16`-week delay, `240` pd shortfall).

---

## 2. Open Items Requiring Company Approval Prior to Production Cutover
1. **Named CTO / Sponsor:** Formal sign-off on Project Charter.
2. **Named Project Manager:** Formal appointment to resolve `ISS-01`.
3. **Outdated-Age Threshold (`T`):** CTO approval of `outdated_age_threshold_days` (currently configurable, default `365`).
4. **NFR Acceptance Targets:** CTO sign-off on the 6 proposed NFRs (`NFR-01`..`NFR-06`).
5. **External Platform Credentials:** Provision target wiki API adapter credentials to replace `LocalDemoPlatformAdapter`.
6. **Capacity / Licence Decision:** Approve either +240 person-days capacity, 16-week+ licence extension, or Week-26 Verified Fallback Export cutover.

---

## 3. Handover Checklist (Project -> Operations)
- [x] Modular software application & relational database built and tested (`6/6` automated test suites passed).
- [x] Configurable triage policy enforcing "age alone never triggers deletion".
- [x] FR-07 queue gate preventing non-`Approved Keep` pages from migrating.
- [x] Verified JSON fallback export endpoint (`GET /api/reporting/export`) operational.
- [ ] Full 14,000-page real company export imported (`IMPORTED_CSV` / `IMPORTED_JSON`).
- [ ] Pre-expiry Week-26 snapshot locked and read-only archive verified (`FB-04`..`FB-06`).
- [ ] Production NFR-03 (Availability), NFR-05 (Restore Drill), and NFR-06 (Usability Pilot) completed.

---

## 4. Lessons Learned
1. **Quantifying Capacity Early Prevents False Commitments:** Computing `630 / 15 = 42 weeks` immediately exposed the `240 person-day` shortfall against the 26-week licence deadline, enabling proactive fallback planning instead of a late crisis.
2. **Decoupling Triage from Migration Reduces Risk:** Separating `TriageService` from `MigrationService` via the `Approved Keep` state contract ensured zero unapproved or obsolete pages could leak into the migration pipeline.
3. **Age Is Not Equal to Obsolescence:** Building a multi-factor Decision Table (usefulness, historical value, legal retention, duplicate status) prevented accidental loss of evergreen foundational architecture docs that happened to be older than 1 year.
4. **Permanent Ownership Must Be Enforced at Gate Time:** Requiring both primary and backup owners before migration prevents repeating the 11-year decay cycle on the new platform.
