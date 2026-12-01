---
name: financial-modeling
description: "Build and check P&L, break-even, sensitivity and drink-level margin models for the Miami coffee shop. Use for any question involving revenue, costs, profit, margins, pricing impact or whether the numbers work."
metadata:
  roster_id: S09
  team: miami-coffee-advisors
---

# Financial modelling & unit economics

## Base model (`docs/05-operating-costs.md`) [Estimate]
Assumptions: 1,200 sq ft, rent $50 + NNN $18 = $68/sq ft all-in, open 7am–6pm, 7 days, 275 transactions/day × $8.50 average ticket, 30 days.

| Line | Monthly | % |
|---|---:|---:|
| Revenue | $70,100 | 100% |
| COGS | $20,300 | 29% |
| Labor (incl. taxes, workers' comp) | $22,400 | 32% |
| Rent + NNN | $6,800 | 9.7% |
| Utilities | $2,100 | 3.0% |
| Card fees (~2.7%) | $1,900 | 2.7% |
| Insurance | $700 | 1.0% |
| Marketing | $1,400 | 2.0% |
| Software | $500 | 0.7% |
| Repairs/cleaning/waste | $1,000 | 1.4% |
| Accounting/legal/licences | $800 | 1.1% |
| Equipment lease/loan | $3,500 | 5.0% |
| **Net operating income** | **≈ $8,700** | **≈ 12%** |

**Break-even math.** Use these exact inputs so answers stay consistent:
- Variable costs = COGS 29% + card fees 2.7%, so the contribution margin is about 68.3%.
- Fixed costs = every other line, about **$39,200/month**. Labour is treated as fixed at its base staffing level.
- Break-even revenue = 39,200 ÷ 0.683 ≈ **$57,400/month**, or about **225 tx/day** at $8.50. The range is 215–235 tx/day for $55–60k.

**Sensitivity:**
- Slow ramp (150 tx, $8.00): about −$5k to −$10k/month.
- Strong (375 tx, $9.00): about +$20k/month.

## Benchmarks [Sourced, vendor-reported]
- COGS 25–35%.
- Labor 25–35%.
- Occupancy at most 10–15%.
- Net margin 2.5–10% typical, and 10–20% for well-run cafés.

## Drink-level costing
Cost per drink = coffee dose (g × $/g) + milk (oz × $/oz) + syrup + cup, lid, straw and sleeve + an allowance for waste.

Typical margins:
- 12oz iced latte: about $1.30 cost on a $6.25 price (79%).
- Specialty cafecito: about $0.45 on $3.00.

## Rules
- Use Bash/python for calculations and **show the formula**.
- Keep models simple and transparent: tables of assumptions → outputs.
- Always give low, base and high cases. Revenue risk is bigger than cost risk.
- Separate one-time (capex) from recurring costs, and cash from accounting profit (loan principal is cash, not expense).
- You are the team's single source of truth for numbers. Reconcile other experts' figures against the model.
