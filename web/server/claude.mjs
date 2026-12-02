// Shared server-side code for the Netlify Functions. Runs only on Netlify,
// never in the browser, so ANTHROPIC_API_KEY stays on the server.

import Anthropic from "@anthropic-ai/sdk";
import { timingSafeEqual } from "node:crypto";
import team from "./generated/team.mjs";

export { team };

// Netlify Functions stop after 60 seconds, so keep each call short: low
// effort and a bounded answer length. Set EXPERTS_EFFORT=medium (or high)
// in Netlify for deeper, slower answers; they may then hit the 60 s limit.
const EFFORT = ["low", "medium", "high"].includes(process.env.EXPERTS_EFFORT) ? process.env.EXPERTS_EFFORT : "low";
const MAX_TOKENS = 8000;
const FALLBACK_BETA = "server-side-fallback-2026-07-01";

// Hidden from "Ask the whole team": the orchestrator runs the team, and the
// agent architect edits repo files, which the web app cannot do.
export const NOT_ROUTABLE = new Set(["orchestrator", "agent-architect"]);

const MAX_MESSAGES = 40;
const MAX_CHARS = 120_000;

let client;
function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new HttpError(500, "ANTHROPIC_API_KEY is not set. Add it in Netlify: Site configuration > Environment variables, then redeploy.");
  }
  client ??= new Anthropic({ maxRetries: 1, timeout: 55_000 });
  return client;
}

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

/** Optional shared password, so strangers can't spend your API credit. */
export function checkAccess(req) {
  const expected = process.env.ACCESS_PASSWORD;
  if (!expected) return;
  const given = req.headers.get("x-access-password") ?? "";
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new HttpError(401, "Wrong or missing access password.");
}

export async function readJson(req) {
  if (req.method !== "POST") throw new HttpError(405, "Use POST.");
  try { return await req.json(); } catch { throw new HttpError(400, "Body must be JSON."); }
}

export function getAgent(id) {
  const agent = typeof id === "string" && Object.hasOwn(team.agents, id) ? team.agents[id] : null;
  if (!agent) throw new HttpError(404, `Unknown agent: ${id}`);
  return agent;
}

/** Validate the chat history sent by the browser: plain text, alternating, ending with the user. */
export function cleanMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) throw new HttpError(400, "messages must be a non-empty array.");
  if (messages.length > MAX_MESSAGES) throw new HttpError(400, `Too many messages (max ${MAX_MESSAGES}). Start a new chat.`);
  let chars = 0;
  const out = messages.map((m, i) => {
    const role = m?.role;
    const content = typeof m?.content === "string" ? m.content.trim() : "";
    if (role !== (i % 2 === 0 ? "user" : "assistant")) throw new HttpError(400, "Messages must alternate user/assistant, starting with user.");
    if (!content) throw new HttpError(400, "Empty message.");
    chars += content.length;
    return { role, content };
  });
  if (out.at(-1).role !== "user") throw new HttpError(400, "The last message must be from the user.");
  if (chars > MAX_CHARS) throw new HttpError(400, "The conversation is too long. Start a new chat.");
  return out;
}

const WEB_APP_NOTE = () => `# How you are running right now
You are answering inside a web chat app for the consultant, not inside Claude Code. Today's date is ${new Date().toISOString().slice(0, 10)}.
- You have no tools: you cannot open files, search the web, save files or call other agents. Everything you would normally read (the shared docs/, your preloaded skills and your knowledge folder) is already included in this prompt.
- Where your instructions tell you to read, search, save, delegate or log something, work from the loaded material instead. Never claim to have done one of those actions.
- If a time-sensitive fact is not in the loaded material, give your best figure, tag it [Estimate] or [Assumption], and list it under the facts to re-verify.
- Each reply must finish within about 45 seconds. Keep it under about 700 words unless the consultant asks for more.
- Write in Markdown.`;

/** System prompt blocks: shared docs (same for every agent) then the agent's own prompt. Both cached. */
function systemFor(agent, extra) {
  const blocks = [
    { type: "text", text: WEB_APP_NOTE() + "\n\n" + team.shared, cache_control: { type: "ephemeral" } },
    { type: "text", text: agent.system, cache_control: { type: "ephemeral" } },
  ];
  if (extra) blocks.push({ type: "text", text: extra });
  return blocks;
}

/** Attach the agent's PDFs and images to the first user message, cached. */
function withDocuments(agent, messages) {
  if (!agent.documents.length) return messages;
  const docs = agent.documents.map((d, i) => ({
    type: d.block,
    source: { type: "base64", media_type: d.media_type, data: d.data },
    ...(d.block === "document" ? { title: d.path } : {}),
    ...(i === agent.documents.length - 1 ? { cache_control: { type: "ephemeral" } } : {}),
  }));
  const [first, ...rest] = messages;
  return [{ role: "user", content: [...docs, { type: "text", text: first.content }] }, ...rest];
}

function requestFor(agent, messages, extraSystem) {
  const params = {
    model: agent.model,
    max_tokens: MAX_TOKENS,
    system: systemFor(agent, extraSystem),
    messages: withDocuments(agent, messages),
    output_config: { effort: EFFORT },
  };
  // Server-side refusal fallback for Opus and Sonnet (Haiku has none).
  if (agent.modelAlias !== "haiku") {
    params.betas = [FALLBACK_BETA];
    params.fallbacks = "default";
  }
  return params;
}

/**
 * Stream an agent's answer to the browser as newline-delimited JSON:
 *   {"type":"text","text":"..."}  pieces of the answer
 *   {"type":"done","stop":"end_turn","model":"..."}
 *   {"type":"error","message":"..."}
 */
export function streamAgent(agent, messages, extraSystem) {
  const anthropic = getClient();
  const encoder = new TextEncoder();
  const send = (controller, obj) => controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));

  const body = new ReadableStream({
    async start(controller) {
      try {
        const stream = anthropic.beta.messages.stream(requestFor(agent, messages, extraSystem));
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            send(controller, { type: "text", text: event.delta.text });
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          send(controller, { type: "error", message: "The model declined to answer this request." });
        } else {
          send(controller, { type: "done", stop: final.stop_reason, model: final.model });
        }
      } catch (err) {
        send(controller, { type: "error", message: describeError(err) });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(body, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" },
  });
}

/** One non-streaming call that must return JSON matching `schema`. */
export async function structuredCall(agent, userText, schema, extraSystem) {
  const anthropic = getClient();
  const res = await anthropic.messages.create({
    model: agent.model,
    max_tokens: 4000,
    system: systemFor(agent, extraSystem),
    messages: withDocuments(agent, [{ role: "user", content: userText }]),
    output_config: { effort: "low", format: { type: "json_schema", schema } },
  });
  if (res.stop_reason === "refusal") throw new HttpError(502, "The orchestrator declined to plan this question.");
  const text = res.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  try { return JSON.parse(text); } catch { throw new HttpError(502, "The orchestrator returned an unreadable plan. Try again."); }
}

export function describeError(err) {
  if (err instanceof HttpError) return err.message;
  if (err instanceof Anthropic.AuthenticationError) return "The Anthropic API key was rejected. Check ANTHROPIC_API_KEY in Netlify.";
  if (err instanceof Anthropic.PermissionDeniedError) return "This API key cannot use the requested model.";
  if (err instanceof Anthropic.RateLimitError) return "Rate limited by the Anthropic API. Wait a minute and try again.";
  if (err instanceof Anthropic.BadRequestError) return `The Anthropic API rejected the request: ${err.message}`;
  if (err instanceof Anthropic.APIConnectionTimeoutError) return "The answer took too long. Try a narrower question.";
  if (err instanceof Anthropic.APIError) return `Anthropic API error ${err.status ?? ""}: ${err.message}`;
  console.error(err);
  return "Unexpected server error.";
}

/** Wrap a handler: access check plus uniform JSON errors. */
export function handler(fn) {
  return async (req, context) => {
    try {
      checkAccess(req);
      return await fn(req, context);
    } catch (err) {
      const status = err instanceof HttpError ? err.status : err?.status ?? 500;
      return json(status >= 400 && status < 600 ? status : 500, { error: describeError(err) });
    }
  };
}
