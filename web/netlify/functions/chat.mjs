// POST /api/chat  { agentId, messages: [{ role, content }] }
// Streams one expert's answer (newline-delimited JSON).
import { handler, readJson, getAgent, cleanMessages, streamAgent } from "../../server/claude.mjs";

export default handler(async (req) => {
  const { agentId, messages } = await readJson(req);
  return streamAgent(getAgent(agentId), cleanMessages(messages));
});

export const config = { path: "/api/chat" };
