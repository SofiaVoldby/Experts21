# Ask Marcus from the command line (Claude Agent SDK)

`ask-marcus.mjs` runs **Marcus**, the market-research-analyst, outside Claude Code using the
[Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview). You pass a question on
the command line and it prints his answer.

What the script does:
1. Reads Marcus's definition from `../.claude/agents/market-research-analyst.md`: his description, system prompt, model (`sonnet`), tools and preloaded skills.
2. Loads his knowledge folder, `../knowledge/market-research-analyst/`. It puts text files (`.md`, `.txt`, `.csv`, `.json`, `.tsv` up to 60 KB) straight into his prompt. It lists other files, such as PDFs, by path, and he opens them with the Read tool before answering.
3. Passes all of this to `query()` as a [programmatic subagent](https://code.claude.com/docs/en/agent-sdk/subagents) (`agents`). It uses `agent: "market-research-analyst"` so Marcus is the main agent and answers directly.
4. Uses `settingSources: ["project"]` and the repo root as `cwd`, so the project `CLAUDE.md` and the skills in `.claude/skills/` load too.
5. Prints the final `result` message.

Marcus is read-only here. He gets Read, Grep, Glob, WebSearch, WebFetch and Skill, and his Write and Edit tools are left out, so a question can't change the repo. Tools run without permission prompts (`permissionMode: "dontAsk"` with those tools pre-approved).

## Requirements
- Node.js 18 or later (tested on Node 22). The SDK bundles its own Claude Code, so you don't need to install Claude Code separately.
- An Anthropic API key from <https://console.anthropic.com/>.

## 1. Install
From the repository root:

```bash
cd sdk
```

```bash
npm install
```

## 2. Set your API key
macOS or Linux (current terminal only):

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
```

Windows PowerShell:

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-..."
```

Never commit the key. Don't put it in `knowledge/` or in any file in this repo.

## 3. Check that Marcus loads (no API call, free)

```bash
node ask-marcus.mjs --check
```

You should see `Signs as Marcus: yes`, `SDK registered: yes (model sonnet)` and `SDK skills: all loaded`. The command exits with 1 if anything is missing.

## 4. Ask a question

```bash
node ask-marcus.mjs "Based on the market analysis PDF in your knowledge folder, what should our next move be?"
```

Or use the npm script (put `--` before the question):

```bash
npm run ask -- "How big is specialty coffee demand in Edgewater?"
```

To see which tools Marcus uses while he works (printed to stderr):

```bash
MARCUS_VERBOSE=1 node ask-marcus.mjs "What seasonality should we plan for?"
```

An answer usually takes 1–3 minutes and costs a few cents to a few tens of cents in API usage, depending on how much he reads and searches. `maxTurns` is capped at 30.

## Giving Marcus new documents
Put files in `knowledge/market-research-analyst/` and they are picked up on the next run. Follow that folder's `README.md`: no secrets or personal data, because the folder is committed to git.

## Troubleshooting
| Message | Fix |
|---|---|
| `ANTHROPIC_API_KEY is not set` | Run step 2 in the same terminal you run the script from. |
| `SDK registered: NO` or `SDK skills: missing ...` | Check that `.claude/agents/market-research-analyst.md` and the listed `.claude/skills/<name>/SKILL.md` files exist, then run `python3 scripts/validate_team.py` from the repo root. |
| `Marcus did not finish: error_max_turns` | The question needed more steps. Narrow it, or raise `maxTurns` in `ask-marcus.mjs`. |
