import _ from "lodash";
import { getAllRealNonDevUsers } from "./kv-utils.tsx";
import {
  FIRST_INTERACTION_TRACKING_START,
  isLikelyHuman,
} from "./bot-detection-utils.ts";
import {
  getAllUserEventsSince,
  getUniqueUserIdsForEvent,
} from "./model-utils.ts";
import {
  getEasternDate,
  getEasternDatesEndingAt,
  ONE_WEEK_MS,
} from "./time-utils.ts";
import type { DailyUserCount, User, UserEvent } from "./types.tsx";

const DAYS_COUNTED = 7;

const getUserIds = (events: UserEvent[]) =>
  new Set(events.map((event) => event.userId));

export const buildDailyUserCounts = (
  users: User[],
  events: UserEvent[],
  interactedUserIds: Set<string>,
  now: number,
): DailyUserCount[] => {
  const eventsByDate = _.groupBy(events, (event) =>
    getEasternDate(event.createdAt),
  );

  return getEasternDatesEndingAt(now, DAYS_COUNTED).map((date) => {
    const activeUserIds = getUserIds(eventsByDate[date] ?? []);
    const activeUsers = users.filter((user) =>
      activeUserIds.has(user.id),
    );
    const realUsers = activeUsers.filter((user) =>
      isLikelyHuman({
        user,
        hasPhysicallyInteracted: interactedUserIds.has(user.id),
        activeAt: now,
      }),
    );
    return {
      date,
      users: activeUsers.length,
      realUsers: realUsers.length,
    };
  });
};

export const loadDailyUserCounts = async (): Promise<
  DailyUserCount[]
> => {
  const now = Date.now();
  const since = Math.max(
    now - ONE_WEEK_MS,
    FIRST_INTERACTION_TRACKING_START,
  );
  const [users, events, interactedUserIds] = await Promise.all([
    getAllRealNonDevUsers(),
    getAllUserEventsSince(since),
    getUniqueUserIdsForEvent("first_interaction"),
  ]);
  return buildDailyUserCounts(users, events, interactedUserIds, now);
};
