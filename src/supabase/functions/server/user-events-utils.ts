import { getAllRealUsers } from "./kv-utils.tsx";
import { getAllUserEventsSince } from "./model-utils.ts";
import type { UserEvent } from "./types.tsx";

export const loadRealUserEventsSince = async (
  sinceTs: number,
): Promise<UserEvent[]> => {
  const [users, events] = await Promise.all([
    getAllRealUsers(),
    getAllUserEventsSince(sinceTs),
  ]);
  const realUserIds = new Set(users.filter((user) => !user.isDeveloper).map((user) => user.id));
  return events.filter((event) => event.userId && realUserIds.has(event.userId));
};
