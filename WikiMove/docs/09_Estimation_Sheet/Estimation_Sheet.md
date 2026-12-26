# Estimation Sheet
## WikiMove – Case Study No. 90

> [!IMPORTANT]
> Every figure below is derived strictly from the fixed Case Study No. 90 source parameters. No productivity rates, team members, or contingency shortcuts have been added to make the timeline appear feasible within 6 months.

---

## 1. Given Source Parameters (Fixed Inputs)

| Parameter | Source Value | Unit |
| :--- | :--- | :--- |
| Existing internal wiki pages ($N_{\text{total}}$) | **14,000** | pages |
| Accumulated content history | **11** | years |
| Percentage of pages outdated | **~50%** | % |
| Percentage of pages to keep ($R_{\text{keep}}$) | **50%** | % |
| Triage productivity rate ($P_{\text{triage}}$) | **40** | pages / person-day |
| Migration productivity rate ($P_{\text{migrate}}$) | **25** | pages / person-day |
| Technical Writer availability ($C_{\text{TW}}$) | **3** | person-days / week |
| Number of Engineering Teams ($T_{\text{count}}$) | **12** | teams |
| Contribution per Engineering Team ($C_{\text{team}}$) | **1** | person-day / week |
| Legacy platform licence expiry ($D_{\text{deadline}}$) | **6 months (~26 weeks)** | weeks |

---

## 2. Step-by-Step Formula Calculations

### Step 1: Pages to Keep
$$N_{\text{keep}} = N_{\text{total}} \times R_{\text{keep}} = 14,000 \times 50\% = \mathbf{7,000\text{ pages}}$$

### Step 2: Triage Effort
$$E_{\text{triage}} = \frac{N_{\text{total}}}{P_{\text{triage}}} = \frac{14,000}{40} = \mathbf{350\text{ person-days}}$$

### Step 3: Migration Effort (for Kept Pages Only)
$$E_{\text{migrate}} = \frac{N_{\text{keep}}}{P_{\text{migrate}}} = \frac{7,000}{25} = \mathbf{280\text{ person-days}}$$

### Step 4: Total Workload Effort
$$E_{\text{total}} = E_{\text{triage}} + E_{\text{migrate}} = 350 + 280 = \mathbf{630\text{ person-days}}$$

### Step 5: Weekly Available Effort Capacity
$$C_{\text{weekly}} = C_{\text{TW}} + (T_{\text{count}} \times C_{\text{team}}) = 3 + (12 \times 1) = 3 + 12 = \mathbf{15\text{ person-days/week}}$$

### Step 6: Estimated Workload Duration
$$D_{\text{est}} = \frac{E_{\text{total}}}{C_{\text{weekly}}} = \frac{630}{15} = \mathbf{42\text{ weeks}}$$

*(Note: Triage alone requires $350 / 15 = 23.33\text{ weeks}$, and Migration alone requires $280 / 15 = 18.67\text{ weeks}$; $23.33 + 18.67 = 42.00\text{ weeks}$.)*

### Step 7: Licence Deadline Comparison & Effort Shortfall
- **Deadline:** $D_{\text{deadline}} = \mathbf{26\text{ weeks}}$
- **Estimated Completion:** $D_{\text{est}} = \mathbf{42\text{ weeks}}$
- **Schedule Delay:**
  $$\Delta D = D_{\text{est}} - D_{\text{deadline}} = 42 - 26 = \mathbf{16\text{ weeks beyond licence expiry}}$$
- **Available Effort within 26 Weeks:**
  $$E_{\text{avail,26}} = D_{\text{deadline}} \times C_{\text{weekly}} = 26 \times 15 = \mathbf{390\text{ person-days}}$$
- **Effort Shortfall:**
  $$E_{\text{shortfall}} = E_{\text{total}} - E_{\text{avail,26}} = 630 - 390 = \mathbf{240\text{ person-days}}$$

---

## 3. Summary Table

| Metric | Value |
| :--- | :--- |
| Total pages | **14,000** |
| Kept pages (50%) | **7,000** |
| Triage effort | **350 person-days** |
| Migration effort | **280 person-days** |
| Total effort | **630 person-days** |
| Available weekly capacity | **15 person-days/week** |
| Workload-based duration | **42 weeks** |
| Licence deadline | **26 weeks** |
| Schedule delay | **16 weeks** |
| Available effort within 26 weeks | **390 person-days** |
| Effort shortfall | **240 person-days** |

---

## 4. Assumptions, Confidence Level & Limitations

### 4.1 Assumptions
1. Exactly 50% of pages (7,000) will be approved as `KEEP` and require migration; the remaining 7,000 are archived or deleted during triage.
2. Productivity averages (40 pages/pd triage, 25 pages/pd migration) remain constant across all 12 teams and all content complexities.
3. All 12 teams consistently deliver 1 person-day/week without holidays, attrition, or production incident interruptions.
4. Technical Writer and team capacities are fungible across triage and migration coordination.

### 4.2 Confidence Level
- **Low-to-Moderate Confidence** for completing *within 42 weeks* (since 42 weeks excludes overhead), and **Zero Confidence (0% feasible)** for completing *all 14,000 pages within 26 weeks* at the stated 15 person-days/week capacity.

### 4.3 Estimation Limitations
- Does **not** quantify software tooling setup, environment provisioning, stakeholder approvals, complex attachment conversion, broken-link investigation, public holidays, or risk contingency buffer.
- Does **not** model uneven page distribution across the 12 engineering teams (if one team owns 3,000 pages at 1 pd/week, that single team becomes a local bottleneck).

### 4.4 Why an Estimate Is Not a Promise
An **estimate** is a quantitative projection derived from explicit inputs, productivity assumptions, and mathematical formulas—subject to uncertainty and risk. A **promise (commitment)** is a delivery guarantee backed by negotiated scope, dedicated capacity, and contingency buffers. Treating the **42-week** workload calculation as a fixed deadline—or falsely promising **26-week** completion without adding **240 person-days** of capacity or extending the licence—violates sound software engineering management.
