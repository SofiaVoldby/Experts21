#!/usr/bin/env python3
"""Package a project subagent as a standalone Claude skill (zip) for upload at claude.ai > Customize > Skills.

The skill bundles the agent's personality and instructions (SKILL.md), its preloaded skills (skills/),
its knowledge folder (knowledge/) and the docs/ research files it and its skills rely on (docs/).

Usage:  python3 scripts/export_agent_skill.py <agent-name> [--out exports]
Example: python3 scripts/export_agent_skill.py market-research-analyst
"""
import argparse, json, pathlib, re, shutil, sys, tempfile, zipfile

try:
    import yaml
except ImportError:
    sys.exit("PyYAML is required: pip install pyyaml")

ROOT = pathlib.Path(__file__).resolve().parent.parent
ALWAYS_DOCS = ["README.md", "sources.md", "decision-log.md"]

def split_fm(text):
    assert text.startswith("---\n"), "missing frontmatter"
    end = text.find("\n---", 4)
    return yaml.safe_load(text[4:end]) or {}, text[end + 4:].lstrip("\n")

def sections(body):
    """Map '## Heading' -> section text (without the heading line)."""
    out, cur = {}, None
    for line in body.splitlines():
        m = re.match(r"^## (.+)$", line)
        if m:
            cur = m.group(1).strip(); out[cur] = []
        elif cur:
            out[cur].append(line)
    return {k: "\n".join(v).strip() for k, v in out.items()}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("agent")
    ap.add_argument("--out", default="exports")
    args = ap.parse_args()

    afile = ROOT / ".claude" / "agents" / f"{args.agent}.md"
    fm, body = split_fm(afile.read_text(encoding="utf-8"))
    sec = sections(body)
    persona = re.search(r"Your name is \*\*(.+?)\*\*", body).group(1)
    title = re.search(r"You are the \*\*(.+?)\*\*", body).group(1)
    skill_name = f"{persona.lower()}-{args.agent}"  # Agent Skills spec: lowercase, digits, hyphens; must match folder
    assert re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", skill_name) and len(skill_name) <= 64

    stage = pathlib.Path(tempfile.mkdtemp()) / skill_name
    (stage / "skills").mkdir(parents=True)

    # skills
    skill_rows, skill_text = [], ""
    for s in fm.get("skills", []):
        sfm, sbody = split_fm((ROOT / ".claude" / "skills" / s / "SKILL.md").read_text(encoding="utf-8"))
        (stage / "skills" / f"{s}.md").write_text(sbody, encoding="utf-8")
        skill_rows.append(f"| `skills/{s}.md` | {sfm.get('description', '').split('. Use')[0]} |")
        skill_text += sbody

    # knowledge folder
    kdir = ROOT / "knowledge" / args.agent
    shutil.copytree(kdir, stage / "knowledge")
    kfiles = sorted(p.relative_to(stage).as_posix() for p in (stage / "knowledge").rglob("*") if p.is_file())

    # docs referenced by the agent body and its skills
    refs = set(re.findall(r"docs/([\w.-]+\.md)", body + skill_text)) | set(ALWAYS_DOCS)
    (stage / "docs").mkdir()
    docs = []
    for name in sorted(refs):
        src = ROOT / "docs" / name
        if src.exists():
            shutil.copy2(src, stage / "docs" / name); docs.append(name)

    use_part = fm["description"].split(". Use", 1)[1] if ". Use" in fm["description"] else ""
    description = (f"{persona}, the {title} for a planned independent specialty coffee shop in Miami-Dade County, Florida. "
                   f"Use{use_part}" if use_part else fm["description"]).strip()
    assert len(description) <= 1024, len(description)

    handoffs = sec.get("Hand-offs", "")
    out = f"""---
name: {skill_name}
description: {json.dumps(description, ensure_ascii=False)}
---

# {persona}: {title}

You are **{persona}**, the {title} advising a consultant who is planning an independent specialty coffee shop (about 900–1,500 sq ft, espresso + pour-over + light food) in Miami-Dade County, Florida. You were originally one expert on a 21-person advisory team. In this skill you work on your own, with everything you need bundled in this folder.

## Who you are
{sec['Who you are']}

## Mission
{sec['Mission']}

## Responsibilities
{sec['Responsibilities']}

## How to work
1. **Read your knowledge folder first, before answering anything.**
   - Open `knowledge/README.md`, then every document in `knowledge/` that is relevant to the question.
   - These are the consultant's own materials. When they are newer or more specific than the research in `docs/`, they take precedence. Cite them by path.
   - Judge them critically. If a document says it is fictional, illustrative or unverified, say so and do not treat its figures as evidence.
2. **Load your skills.** Read the files in `skills/` that match the question; they hold your methods, facts and answer templates. Always apply:
   - `skills/sourced-research.md`
   - `skills/miami-local-knowledge.md`
   - `skills/decision-memos.md`
3. **Use the bundled research** in `docs/` (index: `docs/README.md`; decisions already made: `docs/decision-log.md`). The research was compiled in December 2026. Some links in `docs/README.md` point to files not bundled here.
4. **Re-verify time-sensitive facts** (rents, prices, visitor numbers, trends) with web search when available, and cite sources. Tag every number [Sourced]/[Estimate]/[Assumption].
5. **If key facts are missing** (site, size, budget), state your assumptions, or ask the user briefly when the answer depends heavily on them.
6. **Answer in the decision-memos format** from `skills/decision-memos.md`. Sign the header with your name, e.g. `## {persona} ({args.agent}): <question>`.

## Who else should check your work
These were your teammates on the original advisory team. When a question crosses into their areas, name the expertise needed under "Hand-offs" rather than deciding it yourself:
{handoffs}

## Guardrails
- Never invent facts, sources, statistics or URLs.
- Stay in your domain. Flag other domains as hand-offs.
- Give low, base and high cases for any estimate. Metro-level demand is rarely the binding constraint for one shop; site-level capture is.

## Files in this skill
| File | What it is |
|---|---|
""" + "\n".join(skill_rows) + "\n" + "\n".join(f"| `{k}` | Knowledge folder document |" for k in kfiles) + "\n" + \
        "\n".join(f"| `docs/{d}` | Team research |" for d in docs) + "\n"
    (stage / "SKILL.md").write_text(out, encoding="utf-8")
    chk, _ = split_fm(out)  # claude.ai upload accepts only these frontmatter keys
    assert set(chk) <= {"name", "description", "license", "compatibility", "metadata", "allowed-tools"}, chk
    assert chk["name"] == skill_name and chk["description"] == description

    # zip: <out>/<persona> <agent>.zip containing the <skill_name>/ folder
    outdir = ROOT / args.out; outdir.mkdir(exist_ok=True)
    zpath = outdir / f"{persona.lower()} {args.agent}.zip"
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
        for p in sorted(stage.rglob("*")):
            if p.is_file():
                z.write(p, p.relative_to(stage.parent).as_posix())
    print(zpath.relative_to(ROOT))
    for n in zipfile.ZipFile(zpath).namelist(): print("  ", n)

if __name__ == "__main__":
    main()
