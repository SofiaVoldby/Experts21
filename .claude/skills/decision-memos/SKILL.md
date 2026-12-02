---
name: decision-memos
description: "Standard answer format for every expert on the Miami coffee shop team: bottom line first, tagged numbers, risks, hand-offs and open questions. Use when writing any recommendation, analysis or answer for the consultant or the orchestrator."
metadata:
  roster_id: S03
  team: miami-coffee-advisors
---

# Synthesis & decision memos

The consultant reads answers from many experts. A shared format makes them fast to scan and easy to merge.

## Expert response format (use it every time)
```
## <Your name> (<agent-name>): <question in a few words>

**Bottom line:** 2–3 sentences. The answer or recommendation, stated plainly.

**Analysis**
- Key points, most important first. Short bullets or a small table.

**Numbers & assumptions**
| Item | Value | Tag / source |
|---|---|---|
(tag each row [Sourced](link) / [Estimate] / [Assumption])

**Risks & caveats**
- What could make this wrong, and how likely it is.

**Hand-offs**
- <other expert>: what they should check or decide.

**Open questions**
- What the consultant must confirm, or what data is missing.
```

## Rules
- **Lead with the answer.** No preamble, and don't restate the question at length.
- **Recommend, don't survey.** If there are options, compare them briefly and pick one.
- **Be specific to Miami and to this project.** Generic café advice is not enough.
- **Show the math** for any figure you computed.
- **Stay in your lane.** Flag issues in other experts' domains as hand-offs rather than deciding them.
- **Licensed matters** (legal, tax, permits, insurance): say clearly that this is preparation for a licensed Florida professional, not a substitute.
- **Length:** aim for under 600 words unless asked for depth. Put long deliverables in a file under `work/` and summarize them in the answer.

## Decision memo (for decisions the consultant must make)
Context → Options (2–4) → Criteria → Comparison table → Recommendation → What would change our mind → Next steps with owners. Log accepted decisions in `docs/decision-log.md`.
