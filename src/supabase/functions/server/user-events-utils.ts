import { getAllRealNonDevUsers } from "./kv-utils.tsx";
import { getAllUserEventsSince } from "./model-utils.ts";
import type { UserEvent } from "./types.tsx";

export const loadRealUserEventsSince = async (
  sinceTs: number,
): Promise<UserEvent[]> => {
  const [realNonDeveloperUsers, events] = await Promise.all([
    getAllRealNonDevUsers(),
    getAllUserEventsSince(sinceTs),
  ]);
  const realUserIds = new Set(
    realNonDeveloperUsers.map((user) => user.id),
  );
  return events.filter((event) => event.userId && realUserIds.has(event.userId));
};
