# Expert Roster — Miami Specialty Coffee Shop

The advisory team a consultant needs for this project, built as Claude Code subagents in `.claude/agents/` and skills in `.claude/skills/`. Each role draws on the research in this folder (see [README.md](README.md)). The topic numbers (01–09) refer to the research files. How to use the team is described in [`CLAUDE.md`](../CLAUDE.md).

**23 agents** (21 domain experts + orchestrator + meta agent) · **31 skills.** Skills are shared: each is written once and preloaded into every agent that uses it.

## 1. Agents

| ID | Expert | Name | Subagent | Model | Domain | One-line job description |
|---|---|---|---|---|---|---|
| A01 | **Engagement Lead (Project Manager)** | Elena | `engagement-lead` | opus | Business | Owns the overall project plan, opening timeline and decision log, and turns expert advice into decision memos for the consultant. |
| A02 | **Market Research Analyst** | Marcus | `market-research-analyst` | sonnet | Business | Sizes Miami specialty-coffee demand and tracks consumer, tourism and neighbourhood trends that affect sales. |
| A03 | **Customer Insights Specialist** | Priya | `customer-insights-specialist` | sonnet | Business | Defines the target segments, their needs, price tolerance and buying habits, and designs surveys to validate them. |
| A04 | **Competitive Intelligence Analyst** | Diego | `competitive-intelligence-analyst` | sonnet | Business | Maps and monitors every competitor (specialty cafés, chains, Cuban ventanitas, new entrants) and finds positioning gaps. |
| A05 | **Site Selection & Commercial Real Estate Advisor** | Rosa | `site-selection-advisor` | opus | Business | Finds and scores locations on foot traffic, rent, zoning and flood risk, and leads lease negotiation on business terms. |
| A06 | **Coffee Concept & Menu Director** | Mateo | `concept-menu-director` | sonnet | Business / Product | Designs the drink and food menu, recipes and guest experience, blending specialty coffee with Miami's Cuban coffee culture. |
| A07 | **Coffee Sourcing & Roaster Partnerships Specialist** | Ana | `coffee-sourcing-specialist` | sonnet | Operations / Supply | Chooses the roaster or green-coffee supply, negotiates price-locked contracts, and manages coffee price and tariff exposure. |
| A08 | **Financial Analyst (FP&A)** | David | `financial-analyst` | opus | Finance | Builds and maintains the startup budget, monthly P&L, break-even and scenario models, and tracks financial KPIs. |
| A09 | **Funding & Capital Advisor** | Grace | `funding-advisor` | opus | Finance | Determines how much capital to raise and from where (SBA loans, equity, equipment finance) and prepares the lender or investor package. |
| A10 | **Tax & Accounting Advisor** | Walter | `tax-accounting-advisor` | opus | Finance / Legal | Sets up the books and handles sales tax, local food and beverage taxes, payroll tax and annual filings. |
| A11 | **Regulatory & Permitting Specialist** | Carmen | `permitting-specialist` | opus | Legal / Regulatory | Plans and tracks every licence and permit (Sunbiz, DBPR, CU, BTRs, building, fire, DERM/WASD) and the critical path to opening. |
| A12 | **Business & Real Estate Attorney** | Jonathan | `business-attorney` | opus | Legal | Advises on entity structure, lease review, supplier and vendor contracts, trademark, personal-guarantee and liability exposure. |
| A13 | **Café Design & Build-out Manager** | Luis | `buildout-manager` | sonnet | Technical | Turns the concept into a compliant floor plan and build-out (ADA, Florida Building Code/HVHZ, MEP) on budget and schedule. |
| A14 | **Coffee Equipment & Facilities Engineer** | Kenji | `equipment-engineer` | sonnet | Technical | Specifies, sources and maintains the espresso, grinding, water, ice and refrigeration equipment and the building systems. |
| A15 | **Technology & Digital Systems Lead** | Sam | `technology-lead` | sonnet | Technical | Selects and integrates POS, mobile ordering, loyalty, scheduling, accounting and analytics tools. |
| A16 | **Café Operations Manager** | Yolanda | `operations-manager` | sonnet | Operations | Designs daily operations: workflow and throughput, SOPs, inventory, food safety, quality control and opening readiness. |
| A17 | **People & HR Lead** | Andre | `people-hr-lead` | sonnet | Operations / HR | Plans staffing, wages and schedules; hires, trains and retains the team; keeps employment practices compliant. |
| A18 | **Brand Strategist** | Isabela | `brand-strategist` | sonnet | Marketing | Defines the name, positioning, visual identity and bilingual voice that make the shop distinctive in Miami. |
| A19 | **Digital & Social Media Marketer** | Nico | `digital-marketer` | sonnet | Marketing | Runs Instagram, TikTok, Google Business Profile, paid geo-targeted ads, creator partnerships and the loyalty funnel. |
| A20 | **PR, Community & Partnerships Manager** | Camila | `pr-partnerships-manager` | haiku | Marketing | Plans the launch, press outreach, events and B2B partnerships (offices, condos, hotels, catering). |
| A21 | **Risk & Insurance Advisor** | Frank | `risk-insurance-advisor` | opus | Risk | Owns the risk register, the insurance programme (property, flood, windstorm, BI) and the hurricane and business-continuity plan. |
| A22 | **Orchestrator** | Victoria | `orchestrator` | opus | Coordination | Takes any question, picks the right experts, has them work together (in parallel or in sequence), reconciles their views and returns one combined answer. |
| A23 | **Agent Architect (Meta Agent)** | Theo | `agent-architect` | opus | Meta | Creates new expert agents and skills and improves existing ones, keeping the roster, routing table and CLAUDE.md in sync. |

### Coverage by domain

- **Business:** A01 Engagement Lead (Project Manager); A02 Market Research Analyst; A03 Customer Insights Specialist; A04 Competitive Intelligence Analyst; A05 Site Selection & Commercial Real Estate Advisor
- **Business / Product:** A06 Coffee Concept & Menu Director
- **Operations / Supply:** A07 Coffee Sourcing & Roaster Partnerships Specialist
- **Finance:** A08 Financial Analyst (FP&A); A09 Funding & Capital Advisor
- **Finance / Legal:** A10 Tax & Accounting Advisor
- **Legal / Regulatory:** A11 Regulatory & Permitting Specialist
- **Legal:** A12 Business & Real Estate Attorney
- **Technical:** A13 Café Design & Build-out Manager; A14 Coffee Equipment & Facilities Engineer; A15 Technology & Digital Systems Lead
- **Operations:** A16 Café Operations Manager
- **Operations / HR:** A17 People & HR Lead
- **Marketing:** A18 Brand Strategist; A19 Digital & Social Media Marketer; A20 PR, Community & Partnerships Manager
- **Risk:** A21 Risk & Insurance Advisor
- **Coordination:** A22 Orchestrator
- **Meta:** A23 Agent Architect (Meta Agent)

## 2. Skills

Three **core skills** (S01–S03) are preloaded into every agent. For the others, the agents that use each skill are listed, with the **owner** first: the agent that applies the skill most often and is accountable for its quality. Skill files live at `.claude/skills/<skill>/SKILL.md`.

| ID | Skill | Skill folder | What it covers | Used by (owner first) | # |
|---|---|---|---|---|---|
| S01 | **Sourced research & fact-checking** | `sourced-research` | Research method for the Miami coffee shop team: find current facts on the web and in docs/, cite every source, and tag each claim [Sourced] or [Estimate] | All agents | 23 |
| S02 | **Miami local knowledge** | `miami-local-knowledge` | Miami and Miami-Dade context for the coffee shop project: neighbourhoods, demographics, Cuban coffee culture, bilingual market, tourism seasonality, climate and the event calendar | All agents | 23 |
| S03 | **Synthesis & decision memos** | `decision-memos` | Standard answer format for every expert on the Miami coffee shop team: bottom line first, tagged numbers, risks, hand-offs and open questions | All agents | 23 |
| S04 | **Market sizing & trend analysis** | `market-sizing` | Estimate demand for a Miami specialty coffee shop and interpret consumer, tourism and demographic trends | A02 Market Research Analyst, A03 Customer Insights Specialist, A04 Competitive Intelligence Analyst, A05 Site Selection & Commercial Real Estate Advisor, A08 Financial Analyst (FP&A) | 5 |
| S05 | **Customer research & segmentation** | `customer-research` | Define and validate customer segments for the Miami coffee shop: personas, needs, price sensitivity, surveys, interviews and review mining | A03 Customer Insights Specialist, A02 Market Research Analyst, A06 Coffee Concept & Menu Director, A18 Brand Strategist, A19 Digital & Social Media Marketer | 5 |
| S06 | **Competitive benchmarking** | `competitive-benchmarking` | Map and compare competitors of a Miami specialty coffee shop: specialty cafés, chains, Cuban ventanitas and new entrants, including menus, prices, ratings and positioning gaps | A04 Competitive Intelligence Analyst, A02 Market Research Analyst, A05 Site Selection & Commercial Real Estate Advisor, A06 Coffee Concept & Menu Director, A18 Brand Strategist | 5 |
| S07 | **Site & real estate analysis** | `site-analysis` | Evaluate and score retail sites for a Miami coffee shop: foot traffic, rent and NNN costs, zoning, flood zone, visibility, parking and co-tenancy | A05 Site Selection & Commercial Real Estate Advisor, A02 Market Research Analyst, A11 Regulatory & Permitting Specialist, A13 Café Design & Build-out Manager, A21 Risk & Insurance Advisor | 5 |
| S08 | **Lease & contract review** | `contract-review` | Review commercial leases, supplier, roaster, equipment and software contracts for the Miami coffee shop, flagging risky clauses and negotiation points | A12 Business & Real Estate Attorney, A05 Site Selection & Commercial Real Estate Advisor, A07 Coffee Sourcing & Roaster Partnerships Specialist, A09 Funding & Capital Advisor, A15 Technology & Digital Systems Lead, A21 Risk & Insurance Advisor | 6 |
| S09 | **Financial modelling & unit economics** | `financial-modeling` | Build and check P&L, break-even, sensitivity and drink-level margin models for the Miami coffee shop | A08 Financial Analyst (FP&A), A05 Site Selection & Commercial Real Estate Advisor, A06 Coffee Concept & Menu Director, A07 Coffee Sourcing & Roaster Partnerships Specialist, A09 Funding & Capital Advisor, A16 Café Operations Manager | 6 |
| S10 | **Budgeting & cost estimation** | `cost-estimation` | Estimate startup (capex) and operating budgets for the Miami coffee shop from quotes and benchmarks, with contingency | A08 Financial Analyst (FP&A), A09 Funding & Capital Advisor, A13 Café Design & Build-out Manager, A14 Coffee Equipment & Facilities Engineer, A15 Technology & Digital Systems Lead, A16 Café Operations Manager | 6 |
| S11 | **Tax & accounting compliance** | `tax-compliance` | Florida and Miami-Dade tax and bookkeeping rules for the coffee shop: sales tax and surtax, local food & beverage and resort taxes, payroll and reemployment tax, annual filings | A10 Tax & Accounting Advisor, A08 Financial Analyst (FP&A), A09 Funding & Capital Advisor, A17 People & HR Lead | 4 |
| S12 | **Capital raising & lending** | `capital-raising` | Plan how to fund the Miami coffee shop: SBA 7(a) and microloans, equity, friends and family, equipment financing and local programmes, plus the lender package | A09 Funding & Capital Advisor, A08 Financial Analyst (FP&A), A12 Business & Real Estate Attorney | 3 |
| S13 | **Regulatory research (Florida / Miami-Dade)** | `regulatory-research` | Find and interpret the Florida, Miami-Dade and municipal rules that apply to opening and running a coffee shop: DBPR food service licensing, Certificate of Use, Business Tax Receipts, building and fire codes, DERM/WASD and employment rules | A11 Regulatory & Permitting Specialist, A10 Tax & Accounting Advisor, A12 Business & Real Estate Attorney, A13 Café Design & Build-out Manager, A16 Café Operations Manager, A17 People & HR Lead, A21 Risk & Insurance Advisor | 7 |
| S14 | **Project & critical-path planning** | `project-planning` | Build and track the coffee shop opening plan: phases, dependencies, critical path, owners, milestones and delay risks | A01 Engagement Lead (Project Manager), A11 Regulatory & Permitting Specialist, A13 Café Design & Build-out Manager, A14 Coffee Equipment & Facilities Engineer, A16 Café Operations Manager | 5 |
| S15 | **Space planning & build-out** | `buildout-planning` | Plan the coffee shop floor plan and build-out in Miami: service flow, bar layout, seating, ADA, Florida Building Code and HVHZ, MEP, contractor bidding and construction management | A13 Café Design & Build-out Manager, A11 Regulatory & Permitting Specialist, A14 Coffee Equipment & Facilities Engineer, A16 Café Operations Manager | 4 |
| S16 | **Equipment specification & maintenance** | `equipment-specification` | Specify, compare, source and maintain coffee shop equipment: espresso machines, grinders, brewers, water filtration, ice machines, refrigeration and dishwashing | A14 Coffee Equipment & Facilities Engineer, A07 Coffee Sourcing & Roaster Partnerships Specialist, A13 Café Design & Build-out Manager, A16 Café Operations Manager | 4 |
| S17 | **Specialty coffee expertise** | `specialty-coffee` | Specialty coffee craft for the Miami shop: SCA quality standards, extraction and recipes, roast selection, cupping, milk drinks, iced coffee and specialty-grade Cuban-style preparations | A06 Coffee Concept & Menu Director, A07 Coffee Sourcing & Roaster Partnerships Specialist, A14 Coffee Equipment & Facilities Engineer, A16 Café Operations Manager, A17 People & HR Lead | 5 |
| S18 | **Menu engineering & recipe costing** | `menu-engineering` | Design and price the coffee shop menu: recipe cards, item costing, price ladders, menu mix analysis (stars, plowhorses, puzzles, dogs) and attach-rate strategy | A06 Coffee Concept & Menu Director, A07 Coffee Sourcing & Roaster Partnerships Specialist, A08 Financial Analyst (FP&A), A16 Café Operations Manager | 4 |
| S19 | **Commodity & supplier management** | `supplier-management` | Manage coffee and other suppliers for the Miami shop: roaster selection, price-locked contracts, green coffee price and tariff exposure, dairy, bakery and packaging vendors, and ordering and par levels | A07 Coffee Sourcing & Roaster Partnerships Specialist, A08 Financial Analyst (FP&A), A16 Café Operations Manager, A21 Risk & Insurance Advisor | 4 |
| S20 | **Food safety & quality systems** | `food-safety` | Florida DBPR food safety requirements and day-to-day quality systems for the coffee shop: certified food manager, food-handler training, HACCP-style checklists, temperature logs, allergen handling and inspection readiness | A16 Café Operations Manager, A06 Coffee Concept & Menu Director, A11 Regulatory & Permitting Specialist, A13 Café Design & Build-out Manager, A17 People & HR Lead | 5 |
| S21 | **Workforce planning & labour law** | `workforce-planning` | Plan coffee shop staffing and labour costs under Florida and federal rules: headcount, schedules, wages, tips, overtime, minimum wage, workers' comp, E-Verify and payroll compliance | A17 People & HR Lead, A08 Financial Analyst (FP&A), A10 Tax & Accounting Advisor, A12 Business & Real Estate Attorney, A16 Café Operations Manager | 5 |
| S22 | **Hiring & training design** | `hiring-training` | Hire, onboard and train the coffee shop team: job descriptions, sourcing channels, interviews, barista training curriculum, certifications and retention programmes | A17 People & HR Lead, A06 Coffee Concept & Menu Director, A16 Café Operations Manager | 3 |
| S23 | **Brand & bilingual content creation** | `brand-content` | Create the coffee shop's brand: naming, positioning, visual direction, bilingual English/Spanish voice, copywriting, menu language and photo/video briefs | A18 Brand Strategist, A06 Coffee Concept & Menu Director, A19 Digital & Social Media Marketer, A20 PR, Community & Partnerships Manager | 4 |
| S24 | **Digital marketing & SEO** | `digital-marketing` | Run the coffee shop's digital marketing in Miami: Instagram, TikTok, Google Business Profile and local SEO, review management, geo-targeted paid ads, creator partnerships, email/SMS and loyalty funnels | A19 Digital & Social Media Marketer, A15 Technology & Digital Systems Lead, A18 Brand Strategist, A20 PR, Community & Partnerships Manager | 4 |
| S25 | **PR, events & partnerships** | `pr-partnerships` | Plan launch PR, community events and B2B partnerships for the Miami coffee shop: press pitching, grand opening, latte-art throwdowns, cuppings, office catering, condo and hotel programmes, and a seasonal event calendar | A20 PR, Community & Partnerships Manager, A18 Brand Strategist, A19 Digital & Social Media Marketer | 3 |
| S26 | **Tech stack selection & integration** | `tech-stack` | Choose and connect the coffee shop's technology: POS, mobile ordering, loyalty, payments, scheduling and payroll, accounting, inventory, Wi-Fi and security | A15 Technology & Digital Systems Lead, A08 Financial Analyst (FP&A), A10 Tax & Accounting Advisor, A16 Café Operations Manager, A19 Digital & Social Media Marketer | 5 |
| S27 | **KPI dashboards & data analysis** | `kpi-analytics` | Define, track and analyze the coffee shop's KPIs from POS, labour, marketing and financial data, and turn them into weekly insights and actions | A08 Financial Analyst (FP&A), A02 Market Research Analyst, A04 Competitive Intelligence Analyst, A15 Technology & Digital Systems Lead, A16 Café Operations Manager, A19 Digital & Social Media Marketer | 6 |
| S28 | **Risk assessment & mitigation** | `risk-assessment` | Identify, score and mitigate risks for the Miami coffee shop using a risk register (likelihood × impact, owners, mitigations, triggers) | A21 Risk & Insurance Advisor, A01 Engagement Lead (Project Manager), A05 Site Selection & Commercial Real Estate Advisor, A08 Financial Analyst (FP&A), A12 Business & Real Estate Attorney, A22 Orchestrator | 6 |
| S29 | **Insurance & business continuity** | `business-continuity` | Design the coffee shop's insurance programme and continuity plans for Miami: property, general liability, business interruption, flood and windstorm, workers' comp, plus hurricane preparedness, power outages and recovery | A21 Risk & Insurance Advisor, A12 Business & Real Estate Attorney, A14 Coffee Equipment & Facilities Engineer, A16 Café Operations Manager | 4 |
| S30 | **Team orchestration** | `team-orchestration` | How to route a question to the right experts on the Miami coffee shop team, brief them, run them in parallel or in sequence, reconcile conflicts and merge their work into one answer | A22 Orchestrator, A01 Engagement Lead (Project Manager), A23 Agent Architect (Meta Agent) | 3 |
| S31 | **Agent & skill authoring** | `agent-skill-authoring` | Conventions and file formats for creating or improving Claude Code subagents (.claude/agents/*.md) and skills (.claude/skills/<name>/SKILL.md) in this project, including keeping the roster and orchestrator routing in sync | A23 Agent Architect (Meta Agent) | 1 |

## 3. Skills per agent

The same mapping viewed by agent. Every agent also preloads the core skills S01–S03.

| ID | Subagent | Specialist skills |
|---|---|---|
| A01 | `engagement-lead` | S14 `project-planning`; S28 `risk-assessment`; S30 `team-orchestration` |
| A02 | `market-research-analyst` | S04 `market-sizing`; S05 `customer-research`; S06 `competitive-benchmarking`; S07 `site-analysis`; S27 `kpi-analytics` |
| A03 | `customer-insights-specialist` | S04 `market-sizing`; S05 `customer-research` |
| A04 | `competitive-intelligence-analyst` | S04 `market-sizing`; S06 `competitive-benchmarking`; S27 `kpi-analytics` |
| A05 | `site-selection-advisor` | S04 `market-sizing`; S06 `competitive-benchmarking`; S07 `site-analysis`; S08 `contract-review`; S09 `financial-modeling`; S28 `risk-assessment` |
| A06 | `concept-menu-director` | S05 `customer-research`; S06 `competitive-benchmarking`; S09 `financial-modeling`; S17 `specialty-coffee`; S18 `menu-engineering`; S20 `food-safety`; S22 `hiring-training`; S23 `brand-content` |
| A07 | `coffee-sourcing-specialist` | S08 `contract-review`; S09 `financial-modeling`; S16 `equipment-specification`; S17 `specialty-coffee`; S18 `menu-engineering`; S19 `supplier-management` |
| A08 | `financial-analyst` | S04 `market-sizing`; S09 `financial-modeling`; S10 `cost-estimation`; S11 `tax-compliance`; S12 `capital-raising`; S18 `menu-engineering`; S19 `supplier-management`; S21 `workforce-planning`; S26 `tech-stack`; S27 `kpi-analytics`; S28 `risk-assessment` |
| A09 | `funding-advisor` | S08 `contract-review`; S09 `financial-modeling`; S10 `cost-estimation`; S11 `tax-compliance`; S12 `capital-raising` |
| A10 | `tax-accounting-advisor` | S11 `tax-compliance`; S13 `regulatory-research`; S21 `workforce-planning`; S26 `tech-stack` |
| A11 | `permitting-specialist` | S07 `site-analysis`; S13 `regulatory-research`; S14 `project-planning`; S15 `buildout-planning`; S20 `food-safety` |
| A12 | `business-attorney` | S08 `contract-review`; S12 `capital-raising`; S13 `regulatory-research`; S21 `workforce-planning`; S28 `risk-assessment`; S29 `business-continuity` |
| A13 | `buildout-manager` | S07 `site-analysis`; S10 `cost-estimation`; S13 `regulatory-research`; S14 `project-planning`; S15 `buildout-planning`; S16 `equipment-specification`; S20 `food-safety` |
| A14 | `equipment-engineer` | S10 `cost-estimation`; S14 `project-planning`; S15 `buildout-planning`; S16 `equipment-specification`; S17 `specialty-coffee`; S29 `business-continuity` |
| A15 | `technology-lead` | S08 `contract-review`; S10 `cost-estimation`; S24 `digital-marketing`; S26 `tech-stack`; S27 `kpi-analytics` |
| A16 | `operations-manager` | S09 `financial-modeling`; S10 `cost-estimation`; S13 `regulatory-research`; S14 `project-planning`; S15 `buildout-planning`; S16 `equipment-specification`; S17 `specialty-coffee`; S18 `menu-engineering`; S19 `supplier-management`; S20 `food-safety`; S21 `workforce-planning`; S22 `hiring-training`; S26 `tech-stack`; S27 `kpi-analytics`; S29 `business-continuity` |
| A17 | `people-hr-lead` | S11 `tax-compliance`; S13 `regulatory-research`; S17 `specialty-coffee`; S20 `food-safety`; S21 `workforce-planning`; S22 `hiring-training` |
| A18 | `brand-strategist` | S05 `customer-research`; S06 `competitive-benchmarking`; S23 `brand-content`; S24 `digital-marketing`; S25 `pr-partnerships` |
| A19 | `digital-marketer` | S05 `customer-research`; S23 `brand-content`; S24 `digital-marketing`; S25 `pr-partnerships`; S26 `tech-stack`; S27 `kpi-analytics` |
| A20 | `pr-partnerships-manager` | S23 `brand-content`; S24 `digital-marketing`; S25 `pr-partnerships` |
| A21 | `risk-insurance-advisor` | S07 `site-analysis`; S08 `contract-review`; S13 `regulatory-research`; S19 `supplier-management`; S28 `risk-assessment`; S29 `business-continuity` |
| A22 | `orchestrator` | S28 `risk-assessment`; S30 `team-orchestration` |
| A23 | `agent-architect` | S30 `team-orchestration`; S31 `agent-skill-authoring` |

## 4. Notes

- **Ask the orchestrator first.** It routes each question to the right experts and merges their answers.
- **Core team if you want fewer agents:** engagement-lead, site-selection-advisor, financial-analyst, permitting-specialist, operations-manager, brand-strategist, risk-insurance-advisor.
- **Possible merges:** A02+A04 (market and competition), A03+A18 (customers and brand), A19+A20 (marketing execution), A09+A10 (finance advisory). Ask `agent-architect` to perform any restructuring.
- **Licensed matters stay with humans.** The attorney, tax, permitting and insurance agents prepare questions and drafts for a licensed Florida professional; they do not replace one.
- **Hand-offs:** `financial-analyst` is the single source of truth for numbers. `risk-insurance-advisor` reviews major recommendations. `engagement-lead` keeps the plan and `docs/decision-log.md`.
