import {
  canModerateEvent,
  eventStateOrDefault,
} from "./live-event-utils.ts";
import type { Card } from "./card-types.ts";
import {
  getCommunity,
  getEventOrThrow,
  getLiveEventState,
  getStatementsForRoomIncludingHidden,
} from "./kv-utils.tsx";
import {
  getCardOrThrow,
  getCardsForRoom,
  saveCardHidden,
} from "./model-utils.ts";
import { isEventStatement } from "./event-content-utils.ts";
import { requireCanDriveEvent } from "./event-utils.ts";
import { listAttendeeStatements } from "./support-view-utils.ts";
import { RouteError } from "./route-error.ts";
import type {
  Community,
  Event,
  EventApprovalView,
  LiveEventState,
  Statement,
  SupportViewAttendeeCard,
  SupportViewAttendeeStatement,
} from "./types.tsx";

export const listStatementsForApproval = (
  state: Pick<LiveEventState, "roomOrder" | "startedAt">,
  roomStatements: Statement[][],
): SupportViewAttendeeStatement[] => {
  const eventStatements = roomStatements
    .flat()
    .filter(isEventStatement);
  return listAttendeeStatements(state, eventStatements);
};

export const listCardsForApproval = (
  state: Pick<LiveEventState, "roomOrder">,
  roomCards: Card[][],
  event: Pick<Event, "creatorId">,
  community: Pick<Community, "adminId" | "modIds"> | null,
): SupportViewAttendeeCard[] =>
  roomCards
    .flat()
    .filter(
      (card) =>
        state.roomOrder.includes(card.roomId) &&
        !canModerateEvent(card.authorId, event, community),
    )
    .map((card) => ({
      id: card.id,
      roomId: card.roomId,
      postNumber: state.roomOrder.indexOf(card.roomId) + 1,
      type: card.type,
      text: card.text,
      isHidden: card.isHidden,
      createdAt: card.createdAt,
    }));

export const loadEventApprovalView = async (
  eventId: number,
  userId: string | undefined,
  displayKey: string | undefined,
): Promise<EventApprovalView> => {
  const event = await getEventOrThrow(eventId);
  await requireCanDriveEvent(event, userId, displayKey);
  const state = eventStateOrDefault(
    await getLiveEventState(eventId),
    Date.now(),
  );
  const [roomStatements, roomCards, community] = await Promise.all([
    Promise.all(
      state.roomOrder.map(getStatementsForRoomIncludingHidden),
    ),
    Promise.all(state.roomOrder.map(getCardsForRoom)),
    getCommunity(event.communityName),
  ]);
  return {
    eventName: event.name,
    attendeeStatements: listStatementsForApproval(state, roomStatements),
    attendeeCards: listCardsForApproval(
      state,
      roomCards,
      event,
      community,
    ),
  };
};

export const setEventCardHidden = async (
  eventId: number,
  userId: string | undefined,
  displayKey: string | undefined,
  cardId: string,
  isHidden: boolean,
): Promise<Card> => {
  if (!userId) throw new RouteError("User session not found", 404);
  const [event, card] = await Promise.all([
    getEventOrThrow(eventId),
    getCardOrThrow(cardId),
  ]);
  await requireCanDriveEvent(event, userId, displayKey);
  const state = eventStateOrDefault(
    await getLiveEventState(eventId),
    Date.now(),
  );
  if (!state.roomOrder.includes(card.roomId)) {
    throw new RouteError("That card isn't part of this event", 404);
  }
  await saveCardHidden(cardId, isHidden);
  return { ...card, isHidden };
};
