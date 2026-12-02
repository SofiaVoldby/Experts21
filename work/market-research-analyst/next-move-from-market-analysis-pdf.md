## Marcus (market-research-analyst): Next move after the "Miami Coffee Shop Market Analysis" PDF

**Bottom line:** Do not use this PDF to decide anything. It labels itself a fictional case study for "The Daily Grind", says all statistics are invented, and says "No actual Miami market research was conducted" (p.1 and p.4). It is a template, not evidence. The same file is already in `knowledge/market-research-analyst/miami_coffee_shop_market_analysis (1).pdf`; the two copies appear identical, so it adds nothing beyond that copy. The single most important next step is a 2–3 week site-level demand validation sprint on 3 shortlisted neighbourhoods. `docs/01-market.md` already concludes that site foot traffic and local competition, not metro demand, decide whether a shop works.

### 1. What the document says, and how far to trust it

| Item in PDF | Value | Tag | Comparison with docs/ and my check |
|---|---|---|---|
| Coffee shops in Miami | 620 | [Assumption: invented] | docs/01 lists café counts as a known gap, so no real number exists to compare. |
| Market revenue 2026 and growth | $285M, 6.5% a year (2024 $251.3M to 2028 $323.3M) | [Assumption: invented] | The growth maths is consistent (251.3 x 1.065 = 267.6). Nothing is sourced. |
| Spend per visit, customers per shop | $9.50, 145 a day | [Assumption: invented] | docs/05 base ticket is $8.50. docs/02 young-professional ticket is $7–$10. |
| Reconciliation of the market table | 620 x 145 x $9.50 x 360 days = about $307.5M | [Estimate, my calculation] | Does not match the stated $285M (about 8% gap). The PDF admits indicators are "not necessarily reconciled". |
| Revenue per average shop | $285M / 620 = about $460k a year, or $38k a month | [Estimate, my calculation] | docs/05 puts break-even at about $55–60k a month. On the PDF's own numbers the average Miami shop would be below our break-even. That is either wrong or means our cost base is not average. |
| Chain vs independent share | 55% / 45% | [Assumption: invented] | None. |
| Segments | Young professionals 35%, students 25%, tourists 20%, residents 15%, remote workers 5% | [Assumption: invented] | Conflicts with docs/02: students are low priority there, remote workers medium, and Latin coffee loyalists are a core volume segment. The PDF has no Latin or Cuban-coffee segment at all. |
| Competitors | Miami Brew Co., Coastal Coffee, Urban Beans, Palm & Roast (all fictional) | [Assumption: invented] | None are real. docs/03 names real players (Panther, Vice City Bean, Grou, The Coffee, Black Sheep, ventanitas). The PDF ignores ventanitas, the "hidden competitor" in docs/03. |
| Survey of 500 | Quality 82%, price 74%, atmosphere 68%, Wi-Fi 61%, healthy food 54%, sustainable packaging 43% | [Assumption: "hypothetical"] | Generic, multi-response, and no price or neighbourhood detail. Not usable. |
| Unit forecast | 130 customers a day x $9.50 = $37,050 a month, $444,600 a year | [Assumption] | The maths checks. 130 a day is well below docs/05 break-even of 215–235 a day and base case of 275. |
| Costs | $31,400 a month, 15.2% margin | [Assumption] | Sums correctly. Rent $5,900 uses a fictional Boca Raton lease (Palm Beach County) as a proxy, and that is 15.9% of revenue, above the 10–15% occupancy rule in the site-analysis skill. Payroll $13,500 looks thin for a 360-day operation and omits owner or manager pay. No listed utilities, insurance, card fees or sales tax. COGS is 24% against the 25–30% benchmark. Costs are roughly half of the docs/05 model. |
| 3-year projection | Revenue +10% a year, expenses +6% a year, profit $67.8k, $89.7k, $114.6k | [Assumption] | Unexplained: revenue grows faster than the 6.5% market, so it implies share gain or price rises. There is no ramp-up (docs say months 1–4 run at 50–70% of steady state [Estimate]), no startup costs, financing or tax. "Profitable in year 1" is a conclusion from invented inputs. |

**Usable parts (structure only):** the layout (market size, segments, competitors, survey, SWOT, P&L) is a reasonable skeleton for our own report. The SWOT threats (rent, ingredient prices, seasonality) match what we already hold. Nothing in it should enter `docs/` as fact.

### 2. Recommended next move

**Single most important next step:** run a 2–3 week [Estimate] site-level validation sprint on 3 candidate areas, producing low/base/high transactions-a-day for each site compared with break-even (215–235 a day at $8.50). Until that exists, the project is choosing a location without any site-level demand evidence.

Order of actions and owners:
1. **Shortlist 3 areas or sites** (owner: Rosa, site-selection-advisor). docs/02 suggests evaluating Edgewater, MiMo/Little River, Coral Gables side streets, Coconut Grove, Miami Shores and Doral for a resident-first strategy, with one higher-rent contrast such as Brickell or Wynwood. Confirm the municipality for each.
2. **Foot-traffic counts and demand data** (owners: Rosa for site access, Marcus for analysis). Do manual door counts on weekdays 7–10am and Saturdays, on 2 weekdays and 1 weekend day per site. Get a Placer.ai-type quote if the budget allows; I have not checked pricing. Add workers and residents within a 10-minute walk.
3. **Competitor radius map** (owner: Diego, competitive-intelligence-analyst). All coffee sellers within 0.5 and 1 mile of each site, including ventanitas, with prices, ratings and review counts. This also gives me the café-count-by-neighbourhood figures that are a known gap.
4. **Intercept surveys and review mining** (owner: Priya, customer-insights-specialist). 10 questions, English and Spanish, morning and afternoon, covering current spend, switching triggers and the price ceiling for a 12oz iced latte. Pull reviews from 5–10 nearby cafés.
5. **Rebuild the P&L on real inputs** (owner: David, financial-analyst). Use my low/base/high transactions per site, a ramp-up, the real NNN occupancy and full labour. Reconcile against the PDF's smaller cost base so nobody quotes its "15.2% margin" or year-1 profit.

Also for Elena (engagement-lead): consider logging "the PDF is a fictional case study and is not to be cited as research", and "resident-first is the working hypothesis, pending the sprint". Both are proposals, not accepted decisions.

### 3. What the document does not answer, and how to validate fast

| Gap | Why it matters | Quick validation | Target time |
|---|---|---|---|
| Site-level foot traffic and capture | Decides tx/day | Manual counts plus an optional Placer.ai quote. Illustration [Estimate]: with 1–4% capture, 275 a day needs about 6,900–27,500 passers-by a day, and break-even (225 a day) needs about 5,600–22,500. | 1–2 weeks |
| Real café count and density by neighbourhood | Saturation | Miami-Dade BTR data or a Google Maps scrape, plus the radius map | 1 week |
| Real Miami specialty market size | Only a sanity check. docs/01 top-down is about 970k daily specialty drinkers [Estimate], so metro demand is not the constraint. | Keep the docs/01 method and do not buy the PDF's $285M | Done |
| Price ceiling by area | Ticket assumptions ($8.50 vs $9.50) | Intercept survey and Van Westendorp or "would you pay" ladders | 2 weeks |
| Latin and Cuban-coffee demand | The PDF ignores the core local habit | Survey in Doral, Westchester, Kendall, Little Havana, and a spec-grade cafecito price test | 2 weeks |
| Seasonality | The PDF only says "seasonal demand" | Build the monthly curve from GMCVB data, which is an open item in docs/01. Tourist-heavy sites swing far more than resident sites. | 1 week |
| Occupancy and labour for Miami | PDF uses Boca Raton rent and thin payroll | Real quotes, via Rosa and Andre (people-hr-lead) | Ongoing |

### Risks and caveats
- The main risk is anchoring: the PDF's tidy 15.2% margin and "attractive opportunity" conclusion could be quoted to a lender or partner. Likelihood is moderate. It should be labelled invented wherever it appears.
- My capture-rate ranges (1–4%) and break-even come from team skills and docs/05, not from fresh sourcing. I have not re-verified market facts in docs/ for this memo, because the PDF contributes no sourced facts.
- Manual counts are a snapshot, and December (Art Basel, high season) will overstate a typical month. Correct with the seasonality curve.

### Hand-offs
- **site-selection-advisor (Rosa):** shortlist 3 sites, confirm municipality and zoning, and provide site-level traffic.
- **competitive-intelligence-analyst (Diego):** radius maps and price lists, including ventanitas.
- **customer-insights-specialist (Priya):** survey, review mining and segment validation (students, remote workers and Latin loyalists conflict with the PDF).
- **financial-analyst (David):** rebuild the P&L with ramp-up, real occupancy and labour; do not reuse the PDF forecast.
- **engagement-lead (Elena):** log the proposed decisions above.

### Open questions
- Is there a budget for paid foot-traffic data, or should we go manual?
- Do you already have candidate sites or listings? If so, drop them in `knowledge/site-selection-advisor/` and I will size demand for those first.
- Where did the PDF come from (a class exercise, a template)? If anyone has presented it as research, we should correct that.
- Resident-first or tourist-first: the sprint can test both, but the shortlist needs your preference.
