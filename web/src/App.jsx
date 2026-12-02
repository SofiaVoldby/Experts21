import { useEffect, useMemo, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rosterData from "./generated/roster.json";
import { getConfig, getPassword, setPassword, postJson, postStream, ApiError } from "./api.js";

const TEAM = "team";
const STORAGE_KEY = "experts21.chats.v1";
const agents = rosterData.agents;
const byId = Object.fromEntries(agents.map((a) => [a.id, a]));
const orchestrator = byId.orchestrator;

const MODEL_LABEL = { opus: "Opus", sonnet: "Sonnet", haiku: "Haiku" };

function loadChats() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}; } catch { return {}; }
}

function saveChats(chats) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(chats)); } catch { /* full or blocked */ }
}

function initials(name) {
  return name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

function statusNote(status, error) {
  if (status === "error") return error || "Something went wrong.";
  if (status === "cut") return "The answer was cut off (Netlify stops functions after 60 seconds). Ask a narrower question or ask for the rest.";
  return "";
}

export default function App() {
  const [selected, setSelected] = useState(TEAM);
  const [chats, setChats] = useState(loadChats);
  const [busy, setBusy] = useState({});
  const [config, setConfig] = useState(null);
  const [configError, setConfigError] = useState("");
  const [needPassword, setNeedPassword] = useState(false);
  const [filter, setFilter] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => { saveChats(chats); }, [chats]);

  useEffect(() => {
    getConfig()
      .then((c) => { setConfig(c); if (c.passwordRequired && !getPassword()) setNeedPassword(true); })
      .catch((e) => setConfigError(e.message));
  }, []);

  const update = (key, fn) => setChats((prev) => ({ ...prev, [key]: fn(prev[key] ?? []) }));
  const patchLast = (key, patch) =>
    update(key, (turns) => turns.map((t, i) => (i === turns.length - 1 ? { ...t, ...(typeof patch === "function" ? patch(t) : patch) } : t)));

  const handleAuthError = (err) => {
    if (err instanceof ApiError && err.status === 401) setNeedPassword(true);
    return err.message;
  };

  async function askAgent(agentId, question) {
    const history = (chats[agentId] ?? []).filter((t) => t.reply);
    const messages = history.flatMap((t) => [
      { role: "user", content: t.question },
      { role: "assistant", content: t.reply },
    ]);
    messages.push({ role: "user", content: question });

    update(agentId, (turns) => [...turns, { question, reply: "", status: "streaming" }]);
    setBusy((b) => ({ ...b, [agentId]: true }));
    try {
      const res = await postStream("/api/chat", { agentId, messages }, (text) => patchLast(agentId, { reply: text }));
      patchLast(agentId, { reply: res.text, status: res.status, error: res.error });
    } catch (err) {
      patchLast(agentId, { status: "error", error: handleAuthError(err) });
    } finally {
      setBusy((b) => ({ ...b, [agentId]: false }));
    }
  }

  async function askTeam(question) {
    const history = (chats[TEAM] ?? []).filter((t) => t.answer).map((t) => ({ question: t.question, answer: t.answer }));
    update(TEAM, (turns) => [...turns, { question, stage: "planning", experts: [], answer: "", status: "streaming" }]);
    setBusy((b) => ({ ...b, [TEAM]: true }));

    const setExpert = (id, patch) =>
      patchLast(TEAM, (t) => ({ experts: t.experts.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));

    try {
      // 1. Victoria picks the experts and writes their briefs.
      const plan = await postJson("/api/plan", { question, history });
      patchLast(TEAM, {
        stage: "experts",
        approach: plan.approach,
        experts: plan.experts.map((e) => ({ ...e, text: "", status: "streaming" })),
      });

      // 2. The experts answer in parallel, each in its own function call.
      const results = await Promise.all(plan.experts.map(async (e) => {
        const brief = [
          `The consultant asked the whole team: "${question}"`,
          "",
          `Victoria (orchestrator) has brought you in for this part: ${e.sub_question}`,
          "",
          `Brief from Victoria: ${e.brief}`,
          "",
          "Answer in your decision-memos format, in under about 450 words. Other experts cover the rest of the question.",
        ].join("\n");
        try {
          const res = await postStream("/api/chat", { agentId: e.id, messages: [{ role: "user", content: brief }] },
            (text) => setExpert(e.id, { text }));
          setExpert(e.id, { text: res.text, status: res.status, error: res.error });
          return { id: e.id, sub_question: e.sub_question, text: res.status === "error" ? "" : res.text };
        } catch (err) {
          setExpert(e.id, { status: "error", error: handleAuthError(err) });
          return { id: e.id, sub_question: e.sub_question, text: "" };
        }
      }));

      // 3. Victoria merges their answers into one.
      patchLast(TEAM, { stage: "synthesis" });
      const res = await postStream("/api/synthesize", { question, answers: results, history },
        (text) => patchLast(TEAM, { answer: text }));
      patchLast(TEAM, { stage: "done", answer: res.text, status: res.status, error: res.error });
    } catch (err) {
      patchLast(TEAM, { stage: "done", status: "error", error: handleAuthError(err) });
    } finally {
      setBusy((b) => ({ ...b, [TEAM]: false }));
    }
  }

  const ask = (q) => (selected === TEAM ? askTeam(q) : askAgent(selected, q));
  const clear = () => setChats((prev) => ({ ...prev, [selected]: [] }));
  const choose = (id) => { setSelected(id); setMenuOpen(false); };

  const groups = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const list = agents.filter((a) => a.id !== "orchestrator" && (!q ||
      [a.name, a.title, a.domain, a.id, a.voice].some((s) => s.toLowerCase().includes(q))));
    const out = new Map();
    for (const a of list) out.set(a.domain, [...(out.get(a.domain) ?? []), a]);
    return [...out.entries()];
  }, [filter]);

  const agent = selected === TEAM ? null : byId[selected];
  const turns = chats[selected] ?? [];

  return (
    <div className={`app ${menuOpen ? "menu-open" : ""}`}>
      <aside className="sidebar">
        <div className="brand">
          <span className="logo" aria-hidden="true">☕</span>
          <div>
            <div className="brand-title">Experts21</div>
            <div className="brand-sub">Miami coffee shop advisory team</div>
          </div>
        </div>

        <button className={`agent team-button ${selected === TEAM ? "active" : ""}`} onClick={() => choose(TEAM)}>
          <span className="avatar team-avatar">All</span>
          <span className="agent-text">
            <span className="agent-name">Ask the whole team</span>
            <span className="agent-meta">{orchestrator.name} picks the experts and combines their answers</span>
          </span>
        </button>

        <input className="filter" type="search" placeholder="Filter experts" value={filter}
          onChange={(e) => setFilter(e.target.value)} aria-label="Filter experts" />

        <nav className="agent-list" aria-label="Experts">
          {[["Coordination", [orchestrator]], ...groups].map(([domain, list]) => (
            <section key={domain}>
              <h2 className="domain">{domain}</h2>
              {list.map((a) => (
                <button key={a.id} className={`agent ${selected === a.id ? "active" : ""}`} onClick={() => choose(a.id)}>
                  <span className={`avatar model-${a.model}`}>{initials(a.name)}</span>
                  <span className="agent-text">
                    <span className="agent-name">
                      {a.name} <span className={`badge model-${a.model}`}>{MODEL_LABEL[a.model] ?? a.model}</span>
                    </span>
                    <span className="agent-title">{a.title}</span>
                    <span className="agent-meta">{a.voice}</span>
                  </span>
                </button>
              ))}
            </section>
          ))}
        </nav>
        <div className="sidebar-foot">Team loaded {new Date(rosterData.generatedAt).toLocaleString()}</div>
      </aside>

      <main className="chat">
        <header className="chat-head">
          <button className="menu-button" onClick={() => setMenuOpen((o) => !o)} aria-label="Show experts">☰</button>
          {agent ? <AgentHeader agent={agent} /> : <TeamHeader />}
          {turns.length > 0 && (
            <button className="ghost" onClick={clear} disabled={busy[selected]}>New chat</button>
          )}
        </header>

        {configError && <div className="banner error">Could not reach the API: {configError}</div>}
        {config && !config.apiKeyConfigured && (
          <div className="banner error">ANTHROPIC_API_KEY is not set on the server. Add it in Netlify and redeploy (see web/README.md).</div>
        )}

        <Thread selected={selected} turns={turns} />

        <Composer key={selected} busy={!!busy[selected]} onSend={ask}
          placeholder={agent ? `Ask ${agent.name} (${agent.title})…` : "Ask the whole team…"} />
      </main>

      {needPassword && <PasswordDialog onDone={() => setNeedPassword(false)} />}
      <div className="scrim" onClick={() => setMenuOpen(false)} />
    </div>
  );
}

function AgentHeader({ agent }) {
  return (
    <div className="head-info">
      <div className="head-title">
        <span className={`avatar model-${agent.model}`}>{initials(agent.name)}</span>
        <div>
          <h1>{agent.name} <span className="muted">· {agent.title}</span></h1>
          <div className="head-sub">
            <span className={`badge model-${agent.model}`}>{MODEL_LABEL[agent.model] ?? agent.model}</span>
            <span>{agent.domain}</span>
          </div>
        </div>
      </div>
      <details className="persona">
        <summary>Personality, skills and documents</summary>
        <p><strong>Voice:</strong> {agent.voice}</p>
        <p><strong>Working style:</strong> {agent.style}</p>
        <p><strong>Use for:</strong> {agent.description}</p>
        <p><strong>Skills:</strong> {agent.skills.join(", ") || "none"}</p>
        <p><strong>Knowledge folder:</strong> {agent.knowledgeFiles.map((f) => f.split("/").pop()).join(", ") || "empty"}</p>
      </details>
    </div>
  );
}

function TeamHeader() {
  return (
    <div className="head-info">
      <div className="head-title">
        <span className="avatar team-avatar">All</span>
        <div>
          <h1>Ask the whole team</h1>
          <div className="head-sub">
            <span className="badge model-opus">Opus</span>
            <span>{orchestrator.name} plans, the experts answer in parallel, then {orchestrator.name} combines them</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const SUGGESTIONS = {
  [TEAM]: [
    "What should our next move be, based on everything you know so far?",
    "Edgewater or Coral Gables for our first location?",
    "What will it cost to open, and how should we fund it?",
  ],
  default: [
    "What's the most important thing I should know from your area right now?",
    "What do you need from me to give a better answer?",
  ],
};

function Thread({ selected, turns }) {
  const end = useRef(null);
  const last = turns.at(-1);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); },
    [selected, turns.length, last?.reply, last?.answer, last?.stage]);

  if (!turns.length) {
    const agent = byId[selected];
    return (
      <div className="thread empty">
        <div className="empty-card">
          <h2>{agent ? `Chat with ${agent.name}` : "Ask the whole team"}</h2>
          <p>{agent ? agent.description : `${orchestrator.name}, the orchestrator, picks the smallest set of experts that covers your question, briefs them, runs them in parallel and returns one combined answer.`}</p>
          <p className="muted">For example:</p>
          <ul>{(SUGGESTIONS[selected] ?? SUGGESTIONS.default).map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
      </div>
    );
  }

  return (
    <div className="thread">
      {turns.map((t, i) => (
        <div key={i} className="turn">
          <div className="bubble user">{t.question}</div>
          {selected === TEAM ? <TeamReply turn={t} /> : <AgentReply turn={t} agent={byId[selected]} />}
        </div>
      ))}
      <div ref={end} />
    </div>
  );
}

function AgentReply({ turn, agent }) {
  return (
    <div className="bubble assistant">
      <div className="who">{agent.name}</div>
      {turn.reply ? <Markdown remarkPlugins={[remarkGfm]}>{turn.reply}</Markdown> : turn.status === "streaming" && <Typing />}
      {statusNote(turn.status, turn.error) && <div className={`note ${turn.status}`}>{statusNote(turn.status, turn.error)}</div>}
    </div>
  );
}

function TeamReply({ turn }) {
  const stageText = {
    planning: `${orchestrator.name} is choosing the experts…`,
    experts: "The experts are working…",
    synthesis: `${orchestrator.name} is combining the answers…`,
  }[turn.stage];

  return (
    <div className="bubble assistant team">
      <div className="who">{orchestrator.name} and the team</div>
      {turn.approach && <p className="approach">{turn.approach}</p>}
      {turn.experts.length > 0 && (
        <div className="experts">
          {turn.experts.map((e) => {
            const a = byId[e.id];
            return (
              <details key={e.id} className={`expert ${e.status}`}>
                <summary>
                  <span className={`avatar small model-${a.model}`}>{initials(a.name)}</span>
                  <span className="expert-name">{a.name}</span>
                  <span className="expert-q">{e.sub_question}</span>
                  <span className={`dot ${e.status}`} title={e.status} />
                </summary>
                {e.text ? <Markdown remarkPlugins={[remarkGfm]}>{e.text}</Markdown> : e.status === "streaming" && <Typing />}
                {statusNote(e.status, e.error) && <div className={`note ${e.status}`}>{statusNote(e.status, e.error)}</div>}
              </details>
            );
          })}
        </div>
      )}
      {stageText && turn.status === "streaming" && !turn.answer && <div className="stage"><Typing /> {stageText}</div>}
      {turn.answer && <div className="answer"><Markdown remarkPlugins={[remarkGfm]}>{turn.answer}</Markdown></div>}
      {statusNote(turn.status, turn.error) && <div className={`note ${turn.status}`}>{statusNote(turn.status, turn.error)}</div>}
    </div>
  );
}

function Typing() {
  return <span className="typing" aria-label="Working"><i /><i /><i /></span>;
}

function Composer({ busy, onSend, placeholder }) {
  const [text, setText] = useState("");
  const send = () => {
    const q = text.trim();
    if (!q || busy) return;
    setText("");
    onSend(q);
  };
  return (
    <form className="composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
      <textarea value={text} placeholder={placeholder} rows={2}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
      <button type="submit" disabled={busy || !text.trim()}>{busy ? "Working…" : "Send"}</button>
    </form>
  );
}

function PasswordDialog({ onDone }) {
  const [value, setValue] = useState("");
  return (
    <div className="modal">
      <form className="modal-card" onSubmit={(e) => { e.preventDefault(); setPassword(value); onDone(); }}>
        <h2>Access password</h2>
        <p>This site is protected so others can't use your API credit. Enter the ACCESS_PASSWORD set in Netlify.</p>
        <input type="password" value={value} onChange={(e) => setValue(e.target.value)} autoFocus aria-label="Access password" />
        <button type="submit" disabled={!value}>Continue</button>
      </form>
    </div>
  );
}
