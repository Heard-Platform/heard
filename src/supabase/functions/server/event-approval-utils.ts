import { eventStateOrDefault } from "./live-event-utils.ts";
import type { Card } from "./card-types.ts";
import {
  getEventOrThrow,
  getLiveEventState,
  getStatementsForRoomIncludingHidden,
} from "./kv-utils.tsx";
import {
  getCardOrThrow,
  saveCardHidden,
} from "./model-utils.ts";
import { isEventStatement } from "./event-content-utils.ts";
import { requireCanDriveEvent } from "./event-utils.ts";
import { listAttendeeStatements } from "./support-view-utils.ts";
import { RouteError } from "./route-error.ts";
import type {
  EventApprovalView,
  LiveEventState,
  Statement,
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
  const roomStatements = await Promise.all(
    state.roomOrder.map(getStatementsForRoomIncludingHidden),
  );
  return {
    eventName: event.name,
    attendeeStatements: listStatementsForApproval(state, roomStatements),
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
