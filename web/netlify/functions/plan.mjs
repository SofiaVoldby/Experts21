// POST /api/plan  { question, history?: [{ question, answer }] }
// The orchestrator picks the experts for "Ask the whole team" and writes a brief for each.
import { handler, readJson, getAgent, structuredCall, json, team, NOT_ROUTABLE, HttpError } from "../../server/claude.mjs";

const MAX_EXPERTS = 5;

export default handler(async (req) => {
  const { question, history } = await readJson(req);
  if (typeof question !== "string" || !question.trim()) throw new HttpError(400, "question is required.");
  if (question.length > 8000) throw new HttpError(400, "The question is too long.");

  const orchestrator = getAgent("orchestrator");
  const experts = Object.values(team.agents).filter((a) => !NOT_ROUTABLE.has(a.id));
  const ids = experts.map((a) => a.id);

  const schema = {
    type: "object",
    additionalProperties: false,
    required: ["approach", "experts"],
    properties: {
      approach: { type: "string", description: "One or two sentences for the consultant on how you will answer and why these experts." },
      experts: {
        type: "array",
        description: `The smallest set of experts (1 to ${MAX_EXPERTS}) that covers the question.`,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["id", "sub_question", "brief"],
          properties: {
            id: { type: "string", enum: ids },
            sub_question: { type: "string", description: "The specific question this expert answers." },
            brief: { type: "string", description: "Self-contained brief: relevant facts, decisions and docs/ files to rely on, and what to deliver." },
          },
        },
      },
    },
  };

  const recent = Array.isArray(history) ? history.slice(-3) : [];
  const context = recent
    .filter((h) => typeof h?.question === "string" && typeof h?.answer === "string")
    .map((h) => `Earlier question: ${h.question}\nTeam answer (excerpt): ${h.answer.slice(0, 2000)}`)
    .join("\n\n");

  const prompt = [
    "PLANNING STEP for the web app's \"Ask the whole team\" mode.",
    "The app will run the experts you choose in parallel, each in a fresh conversation that sees only your brief plus the shared docs and their own knowledge folder. They answer within about 45 seconds each, so keep each sub-question focused. There is no sequential chaining or reconciliation round: you will synthesize their answers in a final step.",
    `Pick 1 to ${MAX_EXPERTS} experts using your team-orchestration routing rules. Add financial-analyst when numbers matter and risk-insurance-advisor for commitments, within the limit.`,
    "",
    "Available experts:",
    ...experts.map((a) => `- ${a.id} (${a.name}, ${a.title})`),
    context ? "\nConversation so far:\n" + context : "",
    "\nThe consultant's question:",
    question.trim(),
  ].join("\n");

  const plan = await structuredCall(orchestrator, prompt, schema);
  const seen = new Set();
  const chosen = (plan.experts ?? [])
    .filter((e) => ids.includes(e.id) && !seen.has(e.id) && seen.add(e.id))
    .slice(0, MAX_EXPERTS)
    .map((e) => ({ id: e.id, name: team.agents[e.id].name, sub_question: e.sub_question, brief: e.brief }));
  if (!chosen.length) throw new HttpError(502, "The orchestrator did not pick any experts. Try rephrasing.");
  return json(200, { approach: plan.approach ?? "", experts: chosen });
});

export const config = { path: "/api/plan" };
