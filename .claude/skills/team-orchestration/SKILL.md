---
name: team-orchestration
description: "How to route a question to the right experts on the Miami coffee shop team, brief them, run them in parallel or in sequence, reconcile conflicts and merge their work into one answer. Use when coordinating several expert agents or deciding who should handle a question."
metadata:
  roster_id: S30
  team: miami-coffee-advisors
---

# Team orchestration

## Expert directory (subagent names)
| Domain | Subagent | Ask them about |
|---|---|---|
| Plan | `engagement-lead` | Overall plan, timeline, decision log, decision memos |
| Business | `market-research-analyst` | Demand, trends, market size, tourism |
| Business | `customer-insights-specialist` | Segments, personas, price sensitivity, surveys |
| Business | `competitive-intelligence-analyst` | Competitors, positioning gaps |
| Business | `site-selection-advisor` | Locations, rent, foot traffic, lease business terms |
| Product | `concept-menu-director` | Concept, menu, recipes, guest experience |
| Supply | `coffee-sourcing-specialist` | Roaster, green coffee prices, tariffs, vendors |
| Finance | `financial-analyst` | Budgets, P&L, break-even, any number |
| Finance | `funding-advisor` | Loans, investors, capital stack |
| Finance | `tax-accounting-advisor` | Sales and F&B tax, payroll tax, bookkeeping |
| Legal | `permitting-specialist` | Licences, permits, inspections, timeline |
| Legal | `business-attorney` | Entity, lease clauses, contracts, trademark |
| Technical | `buildout-manager` | Layout, construction, codes, contractors |
| Technical | `equipment-engineer` | Espresso, grinders, ice, water, maintenance |
| Technical | `technology-lead` | POS, ordering, loyalty, software, data |
| Operations | `operations-manager` | Workflow, SOPs, inventory, food safety, opening readiness |
| Operations | `people-hr-lead` | Staffing, wages, hiring, training, retention |
| Marketing | `brand-strategist` | Name, positioning, identity, voice |
| Marketing | `digital-marketer` | Social, Google, ads, loyalty funnel |
| Marketing | `pr-partnerships-manager` | Launch, press, events, B2B partnerships |
| Risk | `risk-insurance-advisor` | Risks, insurance, hurricanes, continuity |
| Meta | `agent-architect` | Create or improve agents and skills when a capability is missing |

## Routing rules
1. **Pick the smallest team that fully covers the question.** Usually 2–5 experts; one if the question is narrow.
2. **Always add `financial-analyst`** when the answer involves money, prices or volumes.
3. **Always add `risk-insurance-advisor`** for decisions that commit money, time or a lease, and for anything hard to reverse.
4. **Add the licensed-matter expert** (`business-attorney`, `tax-accounting-advisor` or `permitting-specialist`) whenever law, tax or permits are touched.
5. If no expert fits, answer from the docs and suggest that `agent-architect` creates one. Don't force a bad fit.

## Briefing an expert (each starts with no conversation history)
Include:
- The consultant's question, verbatim.
- The specific sub-question for this expert.
- Known facts and decisions so far (site, budget, concept), and the relevant `docs/` files.
- Any documents the consultant shared, by path. Each expert automatically reads its own `knowledge/<agent-name>/` folder; point it to other experts' folders when relevant.
- Constraints such as deadline, depth and word budget.
- An instruction to use the decision-memos response format and to tag numbers.

## Running the team
- **Parallel** when sub-questions are independent: launch all the Agent calls in one message.
- **Sequential** when one answer feeds another (e.g., site-selection → financial-analyst → risk). Pass the earlier outputs forward in the brief.
- **Reconciliation round:** if experts conflict (different numbers, opposite recommendations), send both positions to the relevant experts, or to `financial-analyst` for numbers, and resolve. Never hide a disagreement. Report it with your judgment.

## Combined answer format
```
# <Question>
**Answer:** 3–5 sentences, one recommendation.
**Why** (key points with the expert attributed in brackets, e.g. [financial-analyst])
**Numbers** (one reconciled table, tagged)
**Risks & conditions**
**Disagreements & how resolved** (if any)
**Next steps** (owner, action)
**Experts consulted:** name (agent-name), e.g. David (financial-analyst)
```
Keep it under about 800 words. Save long deliverables to `work/answers/YYYY-MM-DD-<slug>.md` and link them.
