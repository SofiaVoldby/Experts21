---
name: tech-stack
description: "Choose and connect the coffee shop's technology: POS, mobile ordering, loyalty, payments, scheduling and payroll, accounting, inventory, Wi-Fi and security. Use for software, systems, payments or data questions."
metadata:
  roster_id: S26
  team: miami-coffee-advisors
---

# Tech stack selection & integration

## Core stack [Estimate]
| Need | Options to evaluate | Notes |
|---|---|---|
| POS + payments | Square, Toast, Clover, Shopify POS | Must have native online/mobile ordering, loyalty, modifiers (milks, sizes), tip prompts, offline mode |
| Mobile order-ahead | POS-native first; joe.coffee or an app later | A pickup shelf is essential for the Brickell/Downtown rush |
| Loyalty & CRM | POS-native | Digital punch card, birthday offer, SMS/email |
| Scheduling & payroll | 7shifts, Homebase, Gusto, POS payroll | Tip pooling, Florida compliance, labour % vs sales |
| Accounting | QuickBooks Online or Xero | POS integration, restaurant chart of accounts |
| Inventory | POS add-on or a spreadsheet at first | Par levels, COGS tracking |
| Delivery (optional) | Uber Eats, DoorDash via POS integration | Mark-up pricing |
| Network | Business Wi-Fi with a separate guest network, failover (LTE) | POS must keep working in outages and storms |
| Security | Cameras, alarm, cloud backup | Insurance may require them |
| Music | Licensed business music service | Avoid unlicensed streaming |

## Selection criteria
Total monthly cost plus processing rate (about 2.6–2.9% + fees [Estimate]), contract length and termination fees, data export, integrations, hardware cost, offline mode, bilingual receipts and kiosk options, and local support.

## Data & reporting
Set up from day 1:
- sales by hour and by item
- average ticket
- transactions
- attach rate
- labour % (scheduling ↔ POS)
- COGS (inventory ↔ purchases)
- loyalty repeat rate
- online order share

Feed these to kpi-analytics.

## Resilience (Miami)
Battery backup (UPS) for POS and network, cellular failover, offline card acceptance, cloud backups, and a manual fallback procedure.
