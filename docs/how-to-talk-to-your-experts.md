# How to Talk to Your Experts

A quick guide to asking the Miami coffee shop advisory team questions. The team is 21 domain experts, an orchestrator and a meta agent, defined in `.claude/agents/`. See [expert-roster.md](expert-roster.md) for who does what.

## 1. Ask the whole team (through the orchestrator)

Use the orchestrator when a question touches more than one area, or when you're not sure who should answer. It picks the experts, briefs them, runs them in parallel or in sequence, reconciles any disagreements, and returns **one combined answer** that ends with the list of experts it consulted.

**Option A: @-mention the orchestrator** (best for a one-off question). Type `@`, pick `orchestrator (agent)` from the list, or type it out:

```
@agent-orchestrator Should our first location be in Edgewater or Coral Gables?
```

**Option B: ask in plain language.** Name the orchestrator and Claude hands the question over:

```
Use the orchestrator to work out how much money we need to raise and where it should come from.
```

**Option C: make the whole session the orchestrator** (best for a long working session). Start Claude Code from the project folder with:

```bash
claude --agent orchestrator
```

Every message you send in that session goes to the orchestrator, and it calls the experts as needed.

## 2. Ask one specific expert

Use this for a narrow question that clearly belongs to one domain. It's faster and cheaper than involving the whole team.

**@-mention the expert:**

```
@agent-permitting-specialist What permits and licences do we need to open in the City of Miami, and in what order?
```

**Or name the expert in plain language:**

```
Ask the financial-analyst how many drinks a day we need to sell to break even if rent is $80 per square foot.
```

Agent names to use (full list in [expert-roster.md](expert-roster.md)):
- **Business:** `engagement-lead`, `market-research-analyst`, `customer-insights-specialist`, `competitive-intelligence-analyst`, `site-selection-advisor`, `concept-menu-director`
- **Finance:** `financial-analyst`, `funding-advisor`, `tax-accounting-advisor`
- **Legal:** `permitting-specialist`, `business-attorney`
- **Technical:** `buildout-manager`, `equipment-engineer`, `technology-lead`
- **Operations:** `operations-manager`, `people-hr-lead`, `coffee-sourcing-specialist`
- **Marketing:** `brand-strategist`, `digital-marketer`, `pr-partnerships-manager`
- **Risk:** `risk-insurance-advisor`

To change the team itself, ask the meta agent, Theo:

```
@agent-agent-architect Add an expert for running an espresso cart at events, and give it the skills it needs.
```

## 3. Example prompts that bring several experts together

Each of these is written to make the orchestrator coordinate several experts and return one answer. The experts listed are the ones it is likely to bring in; it decides the final team itself.

### Example 1: Choose the first location
```
@agent-orchestrator We're choosing between two spaces: a 1,100 sq ft second-generation café in Edgewater at $58/sq ft plus $16 NNN, and a 1,300 sq ft raw space in Wynwood at $85/sq ft plus $20 NNN. Which should we pursue? Compare foot traffic and demand, competition nearby, build-out cost, monthly P&L and break-even, permit risk, and flood and insurance exposure. Give one recommendation and the lease terms we should ask for.
```
**Likely experts:** `site-selection-advisor`, `market-research-analyst`, `competitive-intelligence-analyst`, `buildout-manager`, `financial-analyst`, `permitting-specialist`, `risk-insurance-advisor`, `business-attorney`

### Example 2: Fund the project
```
@agent-orchestrator We have $90,000 of our own money. Build a startup budget for the mid-case plan, tell us how much we need to raise in total including reserves, and recommend a funding mix (SBA loan, equipment financing, friends and family). What will the monthly debt payments be, can the business cover them in a slow first year, and what entity structure and tax registrations do we need before applying?
```
**Likely experts:** `financial-analyst`, `funding-advisor`, `tax-accounting-advisor`, `business-attorney`, `risk-insurance-advisor`

### Example 3: Design the concept, menu and launch
```
@agent-orchestrator Design our concept around "Miami's coffee ritual, made specialty": a bilingual café serving specialty-grade cafecito and an iced-first menu. Give us the target customers, a 15-item drink menu with prices and margins, the roaster we should look for, the equipment the menu requires, three name ideas, and an 8-week launch plan aimed at opening in October.
```
**Likely experts:** `customer-insights-specialist`, `concept-menu-director`, `coffee-sourcing-specialist`, `equipment-engineer`, `financial-analyst`, `brand-strategist`, `digital-marketer`, `pr-partnerships-manager`

### Example 4: Build the opening plan and hurricane readiness
```
@agent-orchestrator Assume we sign a lease on March 1. Give us a week-by-week plan to opening day covering permits and inspections, build-out, equipment orders, hiring and training, POS setup and marketing. Show the critical path, what a one-month permit delay would cost us, and what has to be in place before hurricane season starts on June 1.
```
**Likely experts:** `engagement-lead`, `permitting-specialist`, `buildout-manager`, `equipment-engineer`, `people-hr-lead`, `technology-lead`, `operations-manager`, `financial-analyst`, `risk-insurance-advisor`

## 4. Give an expert your own documents

Each agent has a folder, `knowledge/<agent-name>/`, and reads it **before every answer**. Drop in quotes, leases, broker flyers, data exports or notes, and the expert will use them and cite them. Each folder's `README.md` lists what belongs there.

```
knowledge/site-selection-advisor/2026-12-02-edgewater-broker-flyer.pdf
knowledge/financial-analyst/2026-12-02-contractor-bid-a.pdf
```

Then just ask: `@agent-site-selection-advisor Review the Edgewater flyer in your knowledge folder. Is the rent reasonable?`

Every expert has a name, such as Rosa (site selection), David (finance) or Carmen (permits), and signs its answers. See [agent-brains.md](agent-brains.md) for the full cast and which model each one runs on.

## 5. Tips for better answers

- **Give the facts you already know:** neighbourhood, square footage, rent, budget, opening date. Experts can't ask you follow-up questions mid-task, so they will state assumptions where facts are missing.
- **Ask for one decision.** "Which should we choose and why?" gets a clearer answer than "tell me about locations".
- **Set the length** if you want something short: "Keep the answer under 300 words."
- **Long answers are saved** to `work/answers/`, and individual experts may save drafts in `work/<agent-name>/`.
- **Record accepted decisions** so every expert builds on them: "Log in the decision log that we chose the Edgewater site."
- **Check licensed matters.** Treat legal, tax, permit and insurance answers as preparation for a licensed Florida professional.
- **If the orchestrator says it couldn't delegate,** start a session with `claude --agent orchestrator`, or see the nesting note in `CLAUDE.md`.
