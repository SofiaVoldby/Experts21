---
name: agent-skill-authoring
description: "Conventions and file formats for creating or improving Claude Code subagents (.claude/agents/*.md) and skills (.claude/skills/<name>/SKILL.md) in this project, including keeping the roster and orchestrator routing in sync. Use when adding, editing, merging or retiring an agent or skill."
metadata:
  roster_id: S31
  team: miami-coffee-advisors
---

# Agent & skill authoring

Source: the official Claude Code docs at https://code.claude.com/docs/en/sub-agents and https://code.claude.com/docs/en/skills. Re-check them if behaviour seems different.

## Subagent file: `.claude/agents/<slug>.md`
```
---
name: <slug>                      # required; lowercase-hyphens; no ':'; unique
description: <when to delegate>   # required; brief; include "Use for ..." triggers
tools: Read, Grep, Glob, Write, Edit, WebSearch, WebFetch, Skill
skills:                           # preloaded: the FULL skill content is injected at startup (max 32)
  - sourced-research
  - miami-local-knowledge
  - decision-memos
  - <specialist skills>
color: blue                       # optional: red, blue, green, yellow, purple, orange, pink, cyan
---
<system prompt in markdown>
```
- **`name` and `description` are required.** A file without `name` is treated as documentation, and YAML that doesn't parse makes the agent skip.
- **The opening `---` must be the first line.**
- **Tool lists are allowlists.** Add `Agent` only for agents that must delegate (the orchestrator). Experts should not spawn agents.
- **Other optional fields:** `model` (sonnet/opus/haiku/inherit), `effort`, `maxTurns`, `memory` (user/project/local), `disallowedTools`, `permissionMode`, `isolation`.
- **Unknown fields are silently ignored,** so spell field names exactly (camelCase, e.g. `disallowedTools`).
- **Subagents start fresh.** They get their own prompt, CLAUDE.md, preloaded skills and the delegation message, but not the conversation. Prompts must be self-contained.
- **No restart needed.** Files are watched; changes apply on the next delegation.

## Skill file: `.claude/skills/<slug>/SKILL.md`
```
---
name: <slug>
description: <what it does + when to use it; key use case first; <= ~1,500 chars incl. when_to_use>
---
<instructions in markdown; keep under ~500 lines; put long reference material in sibling files and link them>
```
- **Don't set `disable-model-invocation: true` on skills that agents preload.** Preloading requires model-invocable skills.
- **Optional fields:** `when_to_use`, `allowed-tools`, `user-invocable`, `argument-hint`, `context: fork`, `agent`, `paths`.

## Project conventions (must keep in sync)
1. **Every agent** preloads the core skills `sourced-research`, `miami-local-knowledge` and `decision-memos`.
2. **Every agent body starts with** `Roster ID: Axx`, then "Who you are", mission, responsibilities, key docs, how to work, hand-offs and guardrails.
   - **Who you are:** a unique first name, a voice and a working style.
   - **How to work:** step 1 must be "Always read your knowledge folder first".
3. **Every agent sets `model:`.**
   - `opus` for deep strategy, legal and finance judgment.
   - `sonnet` for most specialist work.
   - `haiku` for fast, simple lookups.

   Record the choice, the reason and the persona in `docs/agent-brains.md`.
4. **Every agent has `knowledge/<agent-name>/README.md`,** listing the documents that belong there. Also add a row to `knowledge/README.md`.
5. **Every skill** is used by at least one agent, and lists its facts with tags and pointers to `docs/`.
6. **When adding, renaming or removing an agent or skill, update all of these:**
   - `docs/expert-roster.md` (agent table, skill table, skills-per-agent table)
   - the routing table in `.claude/skills/team-orchestration/SKILL.md`
   - the team table in `CLAUDE.md`
   - `docs/agent-brains.md`
7. **Run `python3 scripts/validate_team.py`** and fix every error before finishing.
8. **Keep the team size within 10–50 agents.** Prefer extending an existing agent or skill over creating overlap.

## Improving an existing agent or skill
1. Read the file and the roster.
2. Identify the gap (wrong facts, missing method, weak description triggers, overlap).
3. Make the minimal change and keep facts tagged and sourced.
4. Validate.
5. Summarize the change.
