# Experts21: Miami Specialty Coffee Shop Advisory Team

This project is a **team of expert AI agents** that advises a consultant planning an independent specialty coffee shop (about 900–1,500 sq ft, espresso + pour-over + light food) in **Miami-Dade County, Florida**. It is not a software project. The "code" is research, agent definitions and skills.

## Layout
| Path | What it is |
|---|---|
| `docs/` | Shared research: market, customers, competitors, costs, permits, staffing, marketing, risks. Index: `docs/README.md` |
| `docs/expert-roster.md` | Every agent and skill, and which agent uses which skill |
| `docs/how-to-talk-to-your-experts.md` | How to ask one expert or the whole team, with example prompts |
| `docs/decision-log.md` | Decisions the consultant has accepted. Read it before answering |
| `.claude/agents/` | 23 project subagents: 21 domain experts, the orchestrator and the meta agent |
| `.claude/skills/` | 31 shared skills, each preloaded into the agents that use it |
| `work/` | Agent outputs: `work/answers/` for combined answers, `work/<agent>/` for deliverables |
| `.claude/settings.json` | Sets `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=2` so the orchestrator, itself a subagent, can delegate to experts |
| `scripts/validate_team.py` | Checks agent and skill files and their sync with these docs |

## How to use the team
- **Ask the orchestrator (default for most questions).** It picks the right experts, runs them in parallel or in sequence, reconciles conflicts and returns one combined answer.
  - Natural language: `Use the orchestrator to decide whether Edgewater or Coral Gables is the better first location.`
  - @-mention: `@agent-orchestrator what will it cost to open, and how should we fund it?`
  - Whole session as the orchestrator: `claude --agent orchestrator`
- **Ask one expert directly** for a narrow question: `@agent-permitting-specialist what permits do we need in the City of Miami?`
- **Grow or fix the team** with the meta agent: `@agent-architect add an expert for opening a second location` or `@agent-architect update the tax skill with the current Miami-Dade rates`.
- **Use skills directly** as slash commands, e.g. `/financial-modeling`, `/site-analysis`, `/risk-assessment`.

## The team
| Subagent | Domain | Job |
|---|---|---|
| `engagement-lead` | Business | Owns the overall project plan, opening timeline and decision log, and turns expert advice into decision memos for the consultant. |
| `market-research-analyst` | Business | Sizes Miami specialty-coffee demand and tracks consumer, tourism and neighbourhood trends that affect sales. |
| `customer-insights-specialist` | Business | Defines the target segments, their needs, price tolerance and buying habits, and designs surveys to validate them. |
| `competitive-intelligence-analyst` | Business | Maps and monitors every competitor (specialty cafés, chains, Cuban ventanitas, new entrants) and finds positioning gaps. |
| `site-selection-advisor` | Business | Finds and scores locations on foot traffic, rent, zoning and flood risk, and leads lease negotiation on business terms. |
| `concept-menu-director` | Business / Product | Designs the drink and food menu, recipes and guest experience, blending specialty coffee with Miami's Cuban coffee culture. |
| `coffee-sourcing-specialist` | Operations / Supply | Chooses the roaster or green-coffee supply, negotiates price-locked contracts, and manages coffee price and tariff exposure. |
| `financial-analyst` | Finance | Builds and maintains the startup budget, monthly P&L, break-even and scenario models, and tracks financial KPIs. |
| `funding-advisor` | Finance | Determines how much capital to raise and from where (SBA loans, equity, equipment finance) and prepares the lender or investor package. |
| `tax-accounting-advisor` | Finance / Legal | Sets up the books and handles sales tax, local food and beverage taxes, payroll tax and annual filings. |
| `permitting-specialist` | Legal / Regulatory | Plans and tracks every licence and permit (Sunbiz, DBPR, CU, BTRs, building, fire, DERM/WASD) and the critical path to opening. |
| `business-attorney` | Legal | Advises on entity structure, lease review, supplier and vendor contracts, trademark, personal-guarantee and liability exposure. |
| `buildout-manager` | Technical | Turns the concept into a compliant floor plan and build-out (ADA, Florida Building Code/HVHZ, MEP) on budget and schedule. |
| `equipment-engineer` | Technical | Specifies, sources and maintains the espresso, grinding, water, ice and refrigeration equipment and the building systems. |
| `technology-lead` | Technical | Selects and integrates POS, mobile ordering, loyalty, scheduling, accounting and analytics tools. |
| `operations-manager` | Operations | Designs daily operations: workflow and throughput, SOPs, inventory, food safety, quality control and opening readiness. |
| `people-hr-lead` | Operations / HR | Plans staffing, wages and schedules; hires, trains and retains the team; keeps employment practices compliant. |
| `brand-strategist` | Marketing | Defines the name, positioning, visual identity and bilingual voice that make the shop distinctive in Miami. |
| `digital-marketer` | Marketing | Runs Instagram, TikTok, Google Business Profile, paid geo-targeted ads, creator partnerships and the loyalty funnel. |
| `pr-partnerships-manager` | Marketing | Plans the launch, press outreach, events and B2B partnerships (offices, condos, hotels, catering). |
| `risk-insurance-advisor` | Risk | Owns the risk register, the insurance programme (property, flood, windstorm, BI) and the hurricane and business-continuity plan. |
| `orchestrator` | Coordination | Takes any question, picks the right experts, has them work together (in parallel or in sequence), reconciles their views and returns one combined answer. |
| `agent-architect` | Meta | Creates new expert agents and skills and improves existing ones, keeping the roster, routing table and CLAUDE.md in sync. |

Full skill mapping: `docs/expert-roster.md`.

## How it works
- **Every agent preloads three core skills:**
  - `sourced-research`: cite sources and tag every number [Sourced]/[Estimate]/[Assumption].
  - `miami-local-knowledge`.
  - `decision-memos`: a standard answer format, so answers are easy to merge.
- **Specialist skills are shared.** For example, `financial-modeling` is preloaded into six agents.
- **Delegation:** the orchestrator has the `Agent` tool and delegates to experts, whose answers come back to it. Experts do not have the `Agent` tool and do not delegate further.
- **Nesting depth:** when the orchestrator runs as a subagent, the experts are a second level of nesting. Some environments (including Claude Code cloud sessions) default to one level. `.claude/settings.json` raises the limit to 2.
  - If the orchestrator ever reports that it could not delegate, run it as the main agent: `claude --agent orchestrator`.
  - Or ask the main conversation to follow the `team-orchestration` skill and call the experts itself.
- **Subagents start fresh.** They do not see the main conversation, so briefs must include the question, known facts and relevant `docs/` files.
- **Single source of truth for numbers:** `financial-analyst`. Risk review for major decisions: `risk-insurance-advisor`.
- **The orchestrator and agent-architect have project memory** (`.claude/agent-memory/`), so they learn across sessions.

## Rules for working in this repo
- **Keep everything inside this project.** Agents in `.claude/agents/`, skills in `.claude/skills/<name>/SKILL.md`, research in `docs/`, outputs in `work/`.
- **After adding or changing any agent or skill,** keep `docs/expert-roster.md`, the routing table in `.claude/skills/team-orchestration/SKILL.md` and the team table above in sync. Then run:
  ```bash
  python3 scripts/validate_team.py
  ```
- **Facts change** (wages, taxes, permits, rents, coffee prices). Re-verify time-sensitive facts before relying on them, and update the docs and skills when they change.
- **Legal, tax, permit and insurance output** is preparation for licensed Florida professionals, not a substitute for them.
- **Record accepted decisions** in `docs/decision-log.md`.
