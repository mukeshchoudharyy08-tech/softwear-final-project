# Gantt Chart & Milestone Schedule
## WikiMove – Case Study No. 90

Rendered Gantt chart: `gantt_chart.svg` (source: `gantt_chart.mmd`).

---

## 1. Visual Conflict: 42-Week Workload vs. 26-Week Licence Deadline

```
Capacity = 15 person-days/week (3 TW + 12 Teams × 1 pd/week)

Weeks:  01        06        12        18        26 [DEADLINE]   32        38        42
        |---------|---------|---------|---------|---------------|---------|---------|
26-Wk   [========== Available in 26 wks: 390 pd ==========]
Limit                                                     ^ LICENCE EXPIRES (Week 26)

42-Wk   [========= Triage: 350 pd (~23.3 wks) =========][=== Migration: 280 pd (~18.7 wks) ===]
Estimate                                                  |<--- 16-Week Delay / 240 pd Shortfall --->|
```

> [!WARNING]
> Even if triage starts on Day 1 of Week 1 with **zero** development, approval, or integration lead time, the stated **630 person-days** of triage + migration work requires **42 weeks** at **15 person-days/week**. Adding unquantified project initiation, development, QA, and approval overhead pushes calendar completion further beyond Week 26 unless additional capacity or a licence extension is secured.

---

## 2. Project Milestones

| Milestone ID | Milestone | Phase / Gate | Target / Status Note |
| :--- | :--- | :--- | :--- |
| **M1** | Project Initiation | WBS 1.0 | Formalise Charter with Sponsor & PM names; escalate 240 pd shortfall. |
| **M2** | Requirements Approval | WBS 2.0 | CTO approves 11 FRs, 6 measurable NFRs, and MoSCoW scope. |
| **M3** | Architecture Approval | WBS 3.0 | Sign off 10-module architecture, DB schema, and 5 UML diagrams. |
| **M4** | Application Development | WBS 4.0 | Complete WikiMove backend, React frontend, and automated test suite. |
| **M5** | Import Pilot | WBS 5.2 | Validate CSV/JSON import, date parsing, and team mapping on pilot batch. |
| **M6** | Content Triage | WBS 6.0 | 14,000 pages triaged @ 40 pages/pd = **350 pd** (~23.3 weeks at 15 pd/wk). |
| **FB-GATE** | **Week 26 Licence Deadline & Fallback** | **WBS 7.3** | **Mandatory pre-expiry verified export + read-only archive before Week 26.** |
| **M7** | Migration | WBS 7.0 | 7,000 kept pages migrated @ 25 pages/pd = **280 pd** (~18.7 weeks at 15 pd/wk). |
| **M8** | Link Validation & Testing | WBS 8.0 | 100% link integrity (NFR-01) and QA sign-off. |
| **M9** | Final Deployment | WBS 9.0 | Production cutover on new platform. |
| **M10** | Closure & Handover | WBS 10.0 | Permanent ownership & 180-day review cadence transferred to Operations. |
