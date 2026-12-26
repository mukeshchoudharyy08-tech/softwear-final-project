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
