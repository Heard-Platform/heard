import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { isValidAgentEventsHours } from "./agent-utils.ts";

Deno.test("isValidAgentEventsHours - accepts 1 hour to 30 days", () => {
  assertEquals(isValidAgentEventsHours(1), true);
  assertEquals(isValidAgentEventsHours(720), true);
});

Deno.test("isValidAgentEventsHours - rejects anything else", () => {
  for (const hours of [0, -3, 1.5, 721]) {
    assertEquals(isValidAgentEventsHours(hours), false);
  }
});
