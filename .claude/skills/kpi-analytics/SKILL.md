---
name: kpi-analytics
description: "Define, track and analyze the coffee shop's KPIs from POS, labour, marketing and financial data, and turn them into weekly insights and actions. Use for performance tracking, dashboards or data analysis questions."
metadata:
  roster_id: S27
  team: miami-coffee-advisors
---

# KPI dashboards & data analysis

## KPI set (weekly unless noted)
| KPI | Target / benchmark | Source |
|---|---|---|
| Transactions/day | Break-even ≈ 215–235; base 275 | POS |
| Transactions/hour at peak; ticket time | < 3 min per order | POS |
| Average ticket | $8.50 base | POS |
| Attach rate (food, add-ons) | Track trend | POS |
| Revenue vs plan | ±10% | POS/model |
| COGS % | 25–30% | Inventory + purchases |
| Labour % | 30–34% | Scheduling/payroll |
| Prime cost (COGS + labour) | ≤ 60–65% | Combined |
| Waste % | < 3–5% | Waste log |
| Google rating; new reviews/week | ≥ 4.7 | Google |
| Loyalty members; repeat rate | Growing | POS |
| Online/mobile order share | Growing | POS |
| Cost per new customer (paid) | Below first-month gross profit per customer | Ads + codes |
| Cash on hand (weeks of fixed costs) | ≥ 8 weeks | Bank (monthly) |

## Method
1. Pull data (CSV exports or POS reports). Use python/pandas or a spreadsheet for analysis.
2. Compare against plan, last week and the same weekday. Separate seasonality from trend.
3. Explain every variance over 10% with a cause and an action.
4. Present a one-page dashboard: a table plus at most 3 charts, then the top 3 insights and actions with owners.

## Pre-opening use
Before real data exists, build the dashboard on model assumptions so tracking starts on day 1.
