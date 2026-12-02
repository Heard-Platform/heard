import { ANONYMOUS_ACTION_NOT_ALLOWED_ERROR } from "./constants.tsx";
import { readCardAnswer } from "./card-utils.ts";
import type { EventPostCard } from "./card-types.ts";
import {
  checkEventVoting,
  describeCard,
  getDebateOrThrow,
} from "./event-utils.ts";
import { getUserOrThrow } from "./kv-utils.tsx";
import { getCardOrThrow, saveCardResponse } from "./model-utils.ts";
import { RouteError } from "./route-error.ts";
import { generateId } from "./utils.tsx";

export const answerCard = async (
  cardId: string,
  userId: string | undefined,
  answer: unknown,
  now: number,
): Promise<EventPostCard> => {
  if (!userId) throw new RouteError("User session not found", 404);
  const [card, user] = await Promise.all([
    getCardOrThrow(cardId),
    getUserOrThrow(userId),
  ]);
  if (card.isHidden) throw new RouteError("That card is hidden", 404);
  const cardAnswer = readCardAnswer(card, answer);
  if (!cardAnswer) {
    throw new RouteError("That answer doesn't fit this card", 400);
  }
  const room = await getDebateOrThrow(card.roomId);
  const canAnswer = await checkEventVoting(room);
  if (!canAnswer.allowed) throw new RouteError(canAnswer.error, 423);
  if (user.isAnonymous && !room.allowAnonymous) {
    throw new RouteError(ANONYMOUS_ACTION_NOT_ALLOWED_ERROR, 403);
  }
  await saveCardResponse({
    id: generateId(),
    itemId: card.id,
    itemType: "card",
    userId,
    answer: cardAnswer,
    timestamp: now,
  });
  return describeCard(card, userId, room.eventId);
};
