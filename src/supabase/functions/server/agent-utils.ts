import type { Context, Next } from "npm:hono";

export const MAX_AGENT_EVENTS_HOURS = 30 * 24;

export const verifyAgentKey = async (c: Context, next: Next) => {
  const agentKey = c.req.header("X-Agent-Key");
  const validAgentKey = Deno.env.get("AGENT_API_KEY");

  if (!agentKey || !validAgentKey || agentKey !== validAgentKey) {
    return c.json({ error: "Unauthorized - Invalid agent key" }, 401);
  }

  await next();
};

export const isValidAgentEventsHours = (hours: number): boolean =>
  Number.isInteger(hours) &&
  hours >= 1 &&
  hours <= MAX_AGENT_EVENTS_HOURS;
