import {
  ANONYMOUS_ACTION_NOT_ALLOWED_ERROR,
  RATE_LIMITED_ERROR,
} from "./constants.tsx";
import {
  buildCard,
  describeCardAuthor,
  pickSeedCardTimes,
  toEventPostCard,
} from "./card-utils.ts";
import type { EventPostCard, NewCard } from "./card-types.ts";
import { canModerateEventId, checkEventPosting } from "./event-utils.ts";
import { getDebate, getUserOrThrow } from "./kv-utils.tsx";
import { insertCard } from "./model-utils.ts";
import { logActionUnlessRateLimited } from "./rate-limit-utils.ts";
import { RouteError } from "./route-error.ts";

export const addSeedCards = async (
  roomId: string,
  authorId: string,
  seedCards: NewCard[],
  seedTime: number,
  statementCount: number,
) => {
  const cardTimes = pickSeedCardTimes(
    seedTime,
    statementCount,
    seedCards.length,
  );
  for (const [index, newCard] of seedCards.entries()) {
    await insertCard(
      buildCard(newCard, roomId, authorId, cardTimes[index]),
    );
  }
};

export const addCard = async (
  roomId: string,
  userId: string | undefined,
  newCard: NewCard,
  now: number,
): Promise<EventPostCard> => {
  if (!userId) throw new RouteError("User session not found", 404);
  const [isRateLimited, room, user] = await Promise.all([
    logActionUnlessRateLimited(userId, "card", now),
    getDebate(roomId),
    getUserOrThrow(userId),
  ]);
  if (isRateLimited) throw new RouteError(RATE_LIMITED_ERROR, 429);
  if (!room || !room.isActive) {
    throw new RouteError("Room not found or inactive", 404);
  }
  if (room.responsesPaused) {
    throw new RouteError("Responses are paused for this room.", 423);
  }
  const canAdd = await checkEventPosting(room, user);
  if (!canAdd.allowed) throw new RouteError(canAdd.error, 423);
  if (user.isAnonymous && !room.allowAnonymous) {
    throw new RouteError(ANONYMOUS_ACTION_NOT_ALLOWED_ERROR, 403);
  }
  const card = buildCard(newCard, roomId, userId, now);
  await insertCard(card);
  const isHostAuthor =
    room.eventId != null &&
    (await canModerateEventId(userId, room.eventId));
  return toEventPostCard(
    card,
    describeCardAuthor(userId, userId, isHostAuthor),
    [],
  );
};
