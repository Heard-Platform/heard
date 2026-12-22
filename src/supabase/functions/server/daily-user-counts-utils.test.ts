import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { buildDailyUserCounts } from "./daily-user-counts-utils.ts";
import type { User, UserEvent } from "./types.tsx";

const JAN_4_LATE_NIGHT = Date.parse("2027-01-04T23:30:00-05:00");
const JAN_5_NOON = Date.parse("2027-01-05T12:00:00-05:00");

const makeUser = (id: string, properties: Partial<User> = {}) =>
  ({ id, ...properties }) as User;

const makeEvent = (
  userId: string | null,
  createdAt: number,
): UserEvent => ({ type: "post_viewed", userId, createdAt });

const countToday = (
  users: User[],
  events: UserEvent[],
  interactedUserIds: string[] = [],
) =>
  buildDailyUserCounts(
    users,
    events,
    new Set(interactedUserIds),
    JAN_5_NOON,
  ).at(-1);

Deno.test("buildDailyUserCounts - splits users who interacted from users who did nothing", () => {
  const users = [makeUser("active"), makeUser("inactive")];
  const events = [
    makeEvent("active", JAN_5_NOON),
    makeEvent("active", JAN_5_NOON),
    makeEvent("inactive", JAN_5_NOON),
  ];
  assertEquals(countToday(users, events, ["active"]), {
    date: "2027-01-05",
    users: 2,
    realUsers: 1,
  });
});

Deno.test("buildDailyUserCounts - counts a flyer user who did nothing as real", () => {
  const users = [makeUser("flyer", { flyerId: "flyer-1" })];
  const events = [makeEvent("flyer", JAN_5_NOON)];
  assertEquals(countToday(users, events), {
    date: "2027-01-05",
    users: 1,
    realUsers: 1,
  });
});

Deno.test("buildDailyUserCounts - ignores events from users not in the list", () => {
  const events = [
    makeEvent("developer", JAN_5_NOON),
    makeEvent(null, JAN_5_NOON),
  ];
  assertEquals(countToday([], events, ["developer"]), {
    date: "2027-01-05",
    users: 0,
    realUsers: 0,
  });
});

Deno.test("buildDailyUserCounts - returns the last 7 Eastern days, oldest first", () => {
  const counts = buildDailyUserCounts(
    [makeUser("active")],
    [makeEvent("active", JAN_4_LATE_NIGHT)],
    new Set(["active"]),
    JAN_5_NOON,
  );
  assertEquals(counts.length, 7);
  assertEquals(counts[0].date, "2026-12-30");
  assertEquals(counts.slice(-2), [
    { date: "2027-01-04", users: 1, realUsers: 1 },
    { date: "2027-01-05", users: 0, realUsers: 0 },
  ]);
});
