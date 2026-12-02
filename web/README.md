# Experts21 web app

A chat website for the Miami coffee shop advisory team. A sidebar lists every expert with their name, personality and model. You can chat with one expert, or choose **Ask the whole team** and Victoria (the orchestrator) runs the experts for you.

- **The team is read from this repo at build time.** The build step (`scripts/build-team.mjs`) reads:
  - every agent in `.claude/agents/`
  - the skills each agent preloads (`.claude/skills/`)
  - the shared research in `docs/`
  - each agent's `knowledge/<agent>/` folder

  To change the team, edit those files and push. Netlify rebuilds the site.
- **Your API key stays on the server.** The browser only calls this site's own `/api/*` endpoints. Those are Netlify Functions, and only they call Claude, using the `ANTHROPIC_API_KEY` environment variable you set in Netlify. The agents' prompts and documents never reach the browser either. Only names, personalities and models do.

## Deploy to Netlify (step by step)

You need:
- a free Netlify account (<https://app.netlify.com/signup>, you can sign up with GitHub)
- an Anthropic API key (<https://console.anthropic.com/> > API Keys > Create Key)

1. **Import the repo.** In Netlify, click **Add new project** (called **Add new site** in some versions), then **Import an existing project**, then **GitHub**. Authorise Netlify and choose the `Experts21` repository.
2. **Leave the build settings as they are.** The `netlify.toml` at the root of the repo already sets:
   - base directory `web`
   - build command `npm run build`
   - publish directory `dist`
   - functions directory `netlify/functions`
   - Node 22

   The branch to deploy should be `main`.
3. **Add your API key before the first deploy.** On the same screen, click **Add environment variables** (or after creating the site: **Site configuration > Environment variables > Add a variable**):
   - Key: `ANTHROPIC_API_KEY`
   - Value: your key (starts with `sk-ant-`)
   - Scopes: make sure **Functions** is included. "All scopes" is fine.
   - Mark it as a secret if offered.
4. **Strongly recommended: add a password.** Add a second variable:
   - Key: `ACCESS_PASSWORD`
   - Value: a password of your choice

   Without it, anyone who finds your site's URL can use your API credit. With it, the site asks for the password once per browser.
5. **Deploy.** Click **Deploy**. The first build takes about a minute.
6. **Open the site** at the `https://<name>.netlify.app` link Netlify shows you. Pick an expert or **Ask the whole team** and start chatting.

If you add or change an environment variable later, redeploy so the functions pick it up: **Deploys > Trigger deploy > Deploy site**.

### Optional settings (environment variables)
| Variable | Default | What it does |
|---|---|---|
| `ANTHROPIC_API_KEY` | required | Your Anthropic API key. Only the functions read it. |
| `ACCESS_PASSWORD` | not set | If set, the site and API require this password. |
| `EXPERTS_EFFORT` | `low` | Claude's effort level: `low`, `medium` or `high`. Higher means more thorough but slower answers, which may hit the 60-second limit below. |

## How it works
| Piece | File |
|---|---|
| Build step that reads agents, skills, docs and knowledge | `scripts/build-team.mjs`. It writes `server/generated/team.mjs` (server only) and `src/generated/roster.json` (sidebar). Both are generated, not committed. |
| Shared Claude code: prompts, caching, streaming, password check | `server/claude.mjs` |
| Chat with one expert (streams) | `netlify/functions/chat.mjs` → `/api/chat` |
| Team mode, step 1: Victoria picks 1–5 experts and writes their briefs | `netlify/functions/plan.mjs` → `/api/plan` |
| Team mode, step 2: each expert answers in parallel | `/api/chat`, one call per expert |
| Team mode, step 3: Victoria combines the answers (streams) | `netlify/functions/synthesize.mjs` → `/api/synthesize` |
| Does the server have a key and a password set? | `netlify/functions/config.mjs` → `/api/config` |
| React interface | `src/App.jsx`, `src/api.js`, `src/styles.css` |

**What each agent sees:**
- its own definition from `.claude/agents/<agent>.md`, with its preloaded skills
- the shared research in `docs/`
- the files in its `knowledge/<agent>/` folder

Text files are included as text, and PDFs and images are attached as documents. Word and Excel files are skipped: save them as PDF. The build prints a warning for any file it skips. Each file can be up to 4 MB, and each folder up to 12 MB in total.

**Models** come from each agent's `model:` line: `opus` uses `claude-opus-5-5`, `sonnet` uses `claude-sonnet-5-5` and `haiku` uses `claude-haiku-5-5`. Opus and Sonnet calls have Anthropic's server-side refusal fallback turned on, which re-runs a declined request on a fallback model. Prompts are cached, so follow-up questions to the same expert cost less.

## Limits to know
- **60 seconds per answer.** Netlify stops a function after 60 seconds. Effort defaults to `low` and answers are kept to about 700 words, so most finish well within that. Team mode splits the work into separate calls (plan, experts in parallel, synthesis), and each call gets its own 60 seconds. If an answer is cut off, the app says so. Ask a narrower question or ask for the rest.
- **No tools in the web app.** Here the experts can't search the web, open files, save files to `work/`, or log decisions. They answer from the loaded docs and knowledge and flag facts to re-verify. Use Claude Code in this repo for research that needs the web or for saving deliverables.
- **No reconciliation round.** In team mode, Victoria merges the answers in one pass. Claude Code's orchestrator can run a reconciliation round when experts disagree.
- **Chats are stored in your browser only** (localStorage). Use **New chat** to clear one.
- **Cost:** every question is billed to your API key. A whole-team question is about 3–7 Claude calls. Check usage at <https://console.anthropic.com/>.

## Run it on your own computer (optional)
From the repository root:

```bash
cd web
```

```bash
npm install
```

```bash
npm run build
```

This checks that the site builds and that the team loads. To chat locally you need the functions too, so use the Netlify CLI from the repository root:

```bash
cd ..
```

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
```

```bash
npx netlify-cli dev
```

Then open <http://localhost:8888>.
