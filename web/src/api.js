// Browser side of the API. Only talks to our own Netlify Functions; the
// Anthropic key never reaches the browser.

const PASSWORD_KEY = "experts21.password";

export function getPassword() {
  try { return localStorage.getItem(PASSWORD_KEY) ?? ""; } catch { return ""; }
}

export function setPassword(value) {
  try { localStorage.setItem(PASSWORD_KEY, value); } catch { /* private mode */ }
}

function headers() {
  const h = { "content-type": "application/json" };
  const pw = getPassword();
  if (pw) h["x-access-password"] = pw;
  return h;
}

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

async function failure(res) {
  let message = `Request failed (${res.status}).`;
  try { message = (await res.json()).error ?? message; } catch { /* not JSON */ }
  if (res.status === 404 && message.startsWith("Request failed")) {
    message = "The API was not found. Run the app with `netlify dev` locally, or deploy it to Netlify.";
  }
  return new ApiError(res.status, message);
}

export async function getConfig() {
  const res = await fetch("/api/config");
  if (!res.ok) throw await failure(res);
  return res.json();
}

export async function postJson(path, body, signal) {
  const res = await fetch(path, { method: "POST", headers: headers(), body: JSON.stringify(body), signal });
  if (!res.ok) throw await failure(res);
  return res.json();
}

/**
 * POST and read a newline-delimited JSON stream. Calls onText for each piece
 * of text. Resolves with { text, status } where status is "done", "error" or
 * "cut" (the stream ended early, usually Netlify's 60-second limit).
 */
export async function postStream(path, body, onText, signal) {
  const res = await fetch(path, { method: "POST", headers: headers(), body: JSON.stringify(body), signal });
  if (!res.ok) throw await failure(res);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  let status = "cut";
  let error = "";

  const handle = (line) => {
    if (!line.trim()) return;
    let evt;
    try { evt = JSON.parse(line); } catch { return; }
    if (evt.type === "text") { text += evt.text; onText(text); }
    else if (evt.type === "done") status = "done";
    else if (evt.type === "error") { status = "error"; error = evt.message; }
  };

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop();
    lines.forEach(handle);
  }
  handle(buffer + decoder.decode());
  return { text, status, error };
}
