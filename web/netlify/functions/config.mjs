// GET /api/config: tells the browser whether a password is needed and whether the key is set.
import { json } from "../../server/claude.mjs";

export default async () =>
  json(200, {
    passwordRequired: Boolean(process.env.ACCESS_PASSWORD),
    apiKeyConfigured: Boolean(process.env.ANTHROPIC_API_KEY),
  });

export const config = { path: "/api/config" };
