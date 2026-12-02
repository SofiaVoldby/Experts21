#!/usr/bin/env python3
"""Validate the expert-agent team: agent and skill files, skill wiring, and sync with the docs.

Usage: python3 scripts/validate_team.py   (run from anywhere inside the repo)
Exit code 0 = OK, 1 = errors found.
"""
import pathlib, re, sys

try:
    import yaml
except ImportError:
    sys.exit("PyYAML is required: pip install pyyaml")

ROOT = pathlib.Path(__file__).resolve().parent.parent
AGENTS_DIR = ROOT / ".claude" / "agents"
SKILLS_DIR = ROOT / ".claude" / "skills"
CORE = {"sourced-research", "miami-local-knowledge", "decision-memos"}
COORDINATORS = {"orchestrator", "agent-architect"}  # not required in the routing table as targets
VALID_AGENT_FIELDS = {"name", "description", "tools", "disallowedTools", "model", "permissionMode", "maxTurns",
                      "autoCompactWindow", "skills", "mcpServers", "hooks", "memory", "background", "omitClaudeMd",
                      "effort", "isolation", "color", "initialPrompt", "experimental"}
VALID_SKILL_FIELDS = {"name", "description", "when_to_use", "argument-hint", "arguments", "disable-model-invocation",
                      "user-invocable", "allowed-tools", "disallowed-tools", "model", "effort", "context", "agent",
                      "background", "hooks", "paths", "shell", "metadata", "license", "compatibility"}
NAME_RE = re.compile(r"^[a-z0-9][a-z0-9-]*$")

errors, warnings = [], []

def frontmatter(path):
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        errors.append(f"{path.relative_to(ROOT)}: opening '---' must be the first line")
        return None, text
    end = text.find("\n---", 4)
    if end == -1:
        errors.append(f"{path.relative_to(ROOT)}: no closing '---'")
        return None, text
    try:
        data = yaml.safe_load(text[4:end]) or {}
    except yaml.YAMLError as e:
        errors.append(f"{path.relative_to(ROOT)}: YAML does not parse: {e}")
        return None, text
    return data, text[end + 4:]

# ---- skills ----
skills = {}
for d in sorted(p for p in SKILLS_DIR.iterdir() if p.is_dir()):
    f = d / "SKILL.md"
    if not f.exists():
        errors.append(f"skill folder {d.name}: missing SKILL.md"); continue
    fm, body = frontmatter(f)
    if fm is None: continue
    rel = f.relative_to(ROOT)
    for k in fm:
        if k not in VALID_SKILL_FIELDS: errors.append(f"{rel}: unknown frontmatter field '{k}'")
    if fm.get("name", d.name) != d.name: errors.append(f"{rel}: name '{fm.get('name')}' != folder '{d.name}'")
    if not NAME_RE.match(d.name): errors.append(f"{rel}: folder name should be lowercase-hyphens")
    desc = (fm.get("description") or "") + (fm.get("when_to_use") or "")
    if not desc.strip(): errors.append(f"{rel}: missing description")
    if len(desc) > 1536: errors.append(f"{rel}: description + when_to_use is {len(desc)} chars (> 1536)")
    if fm.get("disable-model-invocation") is True: errors.append(f"{rel}: disable-model-invocation blocks preloading into agents")
    if len(body.splitlines()) > 500: warnings.append(f"{rel}: body over 500 lines; move reference material to supporting files")
    skills[d.name] = fm

# ---- agents ----
agents, used = {}, set()
for f in sorted(AGENTS_DIR.rglob("*.md")):
    rel = f.relative_to(ROOT)
    fm, body = frontmatter(f)
    if fm is None: continue
    for k in fm:
        if k not in VALID_AGENT_FIELDS: errors.append(f"{rel}: unknown frontmatter field '{k}' (ignored by Claude Code)")
    name = fm.get("name")
    if not name: errors.append(f"{rel}: missing name"); continue
    if not NAME_RE.match(name) or len(name) > 256: errors.append(f"{rel}: invalid name '{name}'")
    if name in agents: errors.append(f"{rel}: duplicate agent name '{name}'")
    if name != f.stem: warnings.append(f"{rel}: file name differs from agent name '{name}'")
    if not fm.get("description"): errors.append(f"{rel}: missing description")
    sk = fm.get("skills") or []
    if isinstance(sk, str): sk = [s.strip() for s in sk.split(",")]
    if len(sk) > 32: errors.append(f"{rel}: more than 32 preloaded skills")
    for s in sk:
        if s not in skills: errors.append(f"{rel}: preloads unknown skill '{s}'")
        used.add(s)
    missing_core = CORE - set(sk)
    if missing_core: errors.append(f"{rel}: missing core skills {sorted(missing_core)}")
    if not re.search(r"^Roster ID: A\d+", body.strip(), re.M): warnings.append(f"{rel}: body should start with 'Roster ID: Axx'")
    tools = fm.get("tools", "")
    tools_str = ", ".join(tools) if isinstance(tools, list) else str(tools)
    if name not in COORDINATORS and re.search(r"\bAgent\b", tools_str):
        warnings.append(f"{rel}: expert agents should not have the Agent tool")
    model = fm.get("model")
    if model not in {"opus", "sonnet", "haiku", "inherit", "fable"} and not str(model or "").startswith("claude-"):
        errors.append(f"{rel}: set model to opus, sonnet or haiku (got {model!r})")
    if not (ROOT / "knowledge" / name / "README.md").exists():
        errors.append(f"{rel}: missing knowledge/{name}/README.md")
    if f"knowledge/{name}/" not in body:
        errors.append(f"{rel}: body must tell the agent to read knowledge/{name}/ first")
    if "## Who you are" not in body:
        errors.append(f"{rel}: missing 'Who you are' personality section")
    agents[name] = fm

for s in skills:
    if s not in used: errors.append(f"skill '{s}' is not preloaded by any agent")

n = len(agents)
if not 10 <= n <= 50: errors.append(f"team has {n} agents; keep it between 10 and 50")

# ---- sync with docs ----
def check_mentions(path, names, what, exclude=()):
    p = ROOT / path
    if not p.exists(): errors.append(f"{path} is missing"); return
    text = p.read_text(encoding="utf-8")
    for nm in sorted(set(names) - set(exclude)):
        if f"`{nm}`" not in text: errors.append(f"{path}: {what} `{nm}` is not listed")

check_mentions("docs/expert-roster.md", agents, "agent")
check_mentions("docs/expert-roster.md", skills, "skill")
check_mentions("CLAUDE.md", agents, "agent")
check_mentions("docs/agent-brains.md", agents, "agent")
check_mentions("knowledge/README.md", agents, "agent")
for d in (ROOT / "knowledge").iterdir() if (ROOT / "knowledge").exists() else []:
    if d.is_dir() and d.name not in agents:
        warnings.append(f"knowledge/{d.name}/ has no matching agent")
check_mentions(".claude/skills/team-orchestration/SKILL.md", agents, "agent", exclude={"orchestrator"})

for w in warnings: print("WARN ", w)
for e in errors: print("ERROR", e)
print(f"\n{n} agents, {len(skills)} skills, {len(errors)} errors, {len(warnings)} warnings")
sys.exit(1 if errors else 0)
