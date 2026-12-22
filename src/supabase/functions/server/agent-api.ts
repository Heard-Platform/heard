import { Hono } from "npm:hono";
import { defineRoute } from "./route-wrapper.tsx";
import {
  isValidAgentEventsHours,
  MAX_AGENT_EVENTS_HOURS,
  verifyAgentKey,
} from "./agent-utils.ts";
import { loadDailyUserCounts } from "./daily-user-counts-utils.ts";
import { ONE_MIN_MS } from "./time-utils.ts";
import { loadRealUserEventsSince } from "./user-events-utils.ts";

const app = new Hono();

app.use("/make-server-f1a393b4/agent/*", verifyAgentKey);

app.post(
  "/make-server-f1a393b4/agent/events",
  defineRoute(
    {
      hours: {
        type: "number",
        required: true,
        validate: isValidAgentEventsHours,
        errorMessage:
          `hours must be a whole number from 1 to ${MAX_AGENT_EVENTS_HOURS}`,
      },
    },
    async ({ hours }: { hours: number }) => ({
      events: await loadRealUserEventsSince(
        Date.now() - hours * 60 * ONE_MIN_MS,
      ),
    }),
    "Failed to load agent events",
  ),
);

app.post(
  "/make-server-f1a393b4/agent/daily-user-counts",
  defineRoute(
    {},
    async () => ({ dailyUserCounts: await loadDailyUserCounts() }),
    "Failed to load agent daily user counts",
  ),
);

export { app as agentApi };
