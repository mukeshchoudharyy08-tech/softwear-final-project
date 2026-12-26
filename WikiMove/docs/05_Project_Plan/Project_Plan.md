# Project Management Plan & Resource Allocation
## WikiMove – Case Study No. 90

---

## 1. Executive Summary & Schedule Reality
WikiMove addresses the migration and governance overhaul of **14,000 internal wiki pages** across **12 engineering teams** and **1 part-time Technical Writer** against a **26-week (6-month)** legacy platform licence deadline.

Using strictly the Case Study No. 90 source figures:
- **Required Workload:** `350 pd (triage) + 280 pd (migration) = 630 person-days`.
- **Available Capacity:** `3 pd/week (Technical Writer) + 12 × 1 pd/week (Teams) = 15 person-days/week`.
- **Workload-Based Duration Estimate:** `630 / 15 = 42 weeks`.
- **Deadline Variance:** `42 − 26 = 16 weeks delay` (`240 person-days shortfall` against `390 person-days` available in 26 weeks).

**Core Management Strategy:** Do **not** falsely promise completion by Week 26 at 15 pd/week. Instead:
1. Escalate the **240 person-day shortfall** immediately to the CTO/Sponsor to seek either additional capacity or a 16-week+ licence extension.
2. Prioritise critical, security, compliance, and high-traffic pages in Wave 1 so maximum operational value migrates before Week 26.
3. Track **Licence-Expiry Fallback Readiness** (`FB-01` through `FB-06`) as first-class milestones, guaranteeing a complete verified export and read-only archive prior to Week 26.

---

## 2. Resource Allocation Plan (Fixed Capacity)

| Resource Role | Allocation Rate | Weekly Capacity | 26-Week Available Effort | Primary Responsibilities |
| :--- | :--- | :--- | :--- | :--- |
| **Technical Writer** | 3 days/week | **3 person-days/week** | 78 person-days | Triage policy & rules, quality review, link repair coordination, operational handover docs |
| **Engineering Team 01** (Core Platform) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, ownership verification, Wave-1 critical runbooks |
| **Engineering Team 02** (Identity & Auth) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, security/auth ownership assignment |
| **Engineering Team 03** (Billing & Payments) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, compliance/retention verification |
| **Engineering Team 04** (Data Pipeline) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, pipeline documentation cleanup |
| **Engineering Team 05** (API Gateway) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, API specification triage |
| **Engineering Team 06** (Web Frontend) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, UI guide updates |
| **Engineering Team 07** (Mobile Apps) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, release doc cleanup |
| **Engineering Team 08** (Cloud Infrastructure) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, DR/failover runbooks, fallback archive support |
| **Engineering Team 09** (Security & Compliance) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, legal retention rules verification |
| **Engineering Team 10** (QA & Release) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, UAT & test verification support |
| **Engineering Team 11** (Search & Analytics) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, search & tagging taxonomy |
| **Engineering Team 12** (Developer Experience) | 1 day/week | **1 person-day/week** | 26 person-days | Team page triage, onboarding docs cleanup |
| **TOTAL CAPACITY** | — | **15 person-days/week** | **390 person-days** | **Shortfall = 630 − 390 = 240 person-days** |

> [!NOTE]
> Software engineering/tooling development, PM coordination overhead, approval delays, and contingency buffers are **not** quantified in the source data; the 42-week figure reflects pure triage + migration workload at 15 pd/week.

---

## 3. Governance Cadence & Escalation
- **Weekly Triage & Capacity Check (Fridays):** Review pages triaged per team vs. target pace, flag teams falling behind (`RISK-02`), and monitor broken-link backlog.
- **Bi-Weekly Sponsor Checkpoint (CTO/Sponsor + PM):** Report actual burn-down against the 26-week licence deadline and status of Fallback Milestones `FB-01`..`FB-06`.
- **Change Control:** Changes to `outdated_age_threshold_days`, triage deletion rules, or NFR acceptance targets require CTO/Sponsor approval and are recorded in `audit_logs`.
