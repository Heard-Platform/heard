import {
  getEventById,
  getResponsesForCards,
  getUserResponsesForCards,
  getVisibleCardsForRoom,
} from "./model-utils.ts";
import {
  describeCardAuthor,
  toEventPostCard,
} from "./card-utils.ts";
import type { Card, CardResponse, EventPostCard } from "./card-types.ts";
import {
  getAllDebates,
  getCommunity,
  getDebate,
  getEventDisplayKey,
  getEventPresences,
  getLiveEventState,
  getUser,
  saveEventDisplayKey,
} from "./kv-utils.tsx";
import {
  loadEventStatementsAndVotes,
  loadEventStatementsForViewer,
  trimVotersToViewer,
} from "./event-content-utils.ts";
import { RouteError } from "./route-error.ts";
import {
  canDriveEvent,
  canModerateEvent,
  createDisplayKey,
  endEvent,
  EVENT_POST_CLOSED_ERRORS,
  eventPostClosedReason,
  eventStateOrDefault,
  type EventActionName as EventActionName,
  changeActivePost,
  reloadEvent,
  reorderLiveEvent,
  requireEventIsLive,
  setVotingPaused,
  openEvent,
  startEvent,
  startVoting,
  countEventTotals,
  countEventHeadcount,
  type EventHeadcount,
  HEADCOUNT_NOT_REQUESTED,
  toLiveEventView,
} from "./live-event-utils.ts";
import type {
  DebateRoom,
  Event,
  LiveEventState as EventState,
  LiveEventView,
  EventTotals,
  Statement,
  User,
} from "./types.tsx";

export const parseEventId = (eventIdStr: string | undefined): number => {
  const eventId = Number(eventIdStr);
  if (!eventIdStr || !Number.isInteger(eventId)) throw new RouteError("A valid event ID is required", 400);
  return eventId;
};

export const getDebateOrThrow = async (
  roomId: string,
): Promise<DebateRoom> => {
  const room = await getDebate(roomId);
  if (!room) throw new RouteError("Post not found", 404);
  return room;
};

export const getOrCreateEventDisplayKey = async (eventId: number): Promise<string> => {
  const storedDisplayKey = await getEventDisplayKey(eventId);
  if (storedDisplayKey) return storedDisplayKey;
  const displayKey = createDisplayKey();
  await saveEventDisplayKey(eventId, displayKey);
  return displayKey;
};

export const getEventRooms = async (eventId: number): Promise<DebateRoom[]> =>
  (await getAllDebates()).filter((room) => room.eventId === eventId);

const loadEventHeadcount = async (
  eventId: number,
  state: EventState,
  now: number,
): Promise<EventHeadcount> =>
  countEventHeadcount(await getEventPresences(eventId), state, now);

export interface EventViewOptions {
  includesHeadcount: boolean;
}

export const loadEventView = async (
  eventId: number,
  state: EventState,
  now: number,
  { includesHeadcount }: EventViewOptions,
): Promise<LiveEventView> => {
  const headcount = includesHeadcount
    ? await loadEventHeadcount(eventId, state, now)
    : HEADCOUNT_NOT_REQUESTED;
  return toLiveEventView(state, headcount);
};

export type EventPostCheck = { allowed: true } | { allowed: false; error: string };

const ALLOWED: EventPostCheck = { allowed: true };

const checkEventPostOpen = async (room: Pick<DebateRoom, "id" | "eventId">, eventId: number): Promise<EventPostCheck> => {
  const state = eventStateOrDefault(await getLiveEventState(eventId), Date.now());
  const closedReason = eventPostClosedReason(state, room.id);
  return closedReason ? { allowed: false, error: EVENT_POST_CLOSED_ERRORS[closedReason] } : ALLOWED;
};

export const canModerateEventId = async (userId: string, eventId: number): Promise<boolean> => {
  const event = await getEventById(eventId);
  if (!event) return false;
  return canModerateEvent(userId, event, await getCommunity(event.communityName));
};

export const checkEventVoting = async (room: Pick<DebateRoom, "id" | "eventId">): Promise<EventPostCheck> =>
  room.eventId == null ? ALLOWED : checkEventPostOpen(room, room.eventId);

export const checkEventPosting = async (
  room: Pick<DebateRoom, "id" | "eventId">,
  user: Pick<User, "id">,
): Promise<EventPostCheck> => {
  if (room.eventId == null) return ALLOWED;
  const check = await checkEventPostOpen(room, room.eventId);
  if (check.allowed || (await canModerateEventId(user.id, room.eventId))) return ALLOWED;
  return check;
};

const loadEventTotals = async (state: EventState): Promise<EventTotals> => {
  const { statements, votes } = await loadEventStatementsAndVotes(
    state.roomOrder,
  );
  return countEventTotals(
    state.roomOrder,
    statements,
    votes,
    state.startedAt ?? 0,
  );
};

export const requireCanDriveEvent = async (
  event: Event,
  userId: string | undefined,
  providedDisplayKey: string | undefined,
): Promise<void> => {
  const [community, user, storedDisplayKey] = await Promise.all([
    getCommunity(event.communityName),
    userId ? getUser(userId) : null,
    getEventDisplayKey(event.id),
  ]);
  const isModeratorOrDeveloper =
    !!userId &&
    (canModerateEvent(userId, event, community) ||
      !!user?.isDeveloper);
  if (
    !canDriveEvent(
      isModeratorOrDeveloper,
      providedDisplayKey,
      storedDisplayKey,
    )
  ) {
    throw new RouteError(
      "This link can't open the support view. Open it from the event page.",
      403,
    );
  }
};

export const loadEventRoomsInOrder = async (
  roomOrder: string[],
): Promise<DebateRoom[]> =>
  (await Promise.all(roomOrder.map(getDebate))).filter(
    (room): room is DebateRoom => room !== null,
  );

export interface EventPost {
  room: DebateRoom;
  statements: Statement[];
  cards: EventPostCard[];
  answeredCardIds: string[];
}

const loadEventPostStatementsWithVoteCounts = async (
  roomId: string,
  viewerId: string | undefined,
): Promise<Statement[]> => {
  const { statements } = await loadEventStatementsAndVotes([roomId]);
  return trimVotersToViewer(statements, viewerId);
};

export interface EventPostOptions {
  includesVoteCounts: boolean;
}

export const loadEventPost = async (
  roomId: string,
  viewerId: string | undefined,
  { includesVoteCounts }: EventPostOptions,
): Promise<EventPost> => {
  const loadStatements = includesVoteCounts
    ? loadEventPostStatementsWithVoteCounts
    : loadEventStatementsForViewer;
  const [room, statements, cards] = await Promise.all([
    getDebateOrThrow(roomId),
    loadStatements(roomId, viewerId),
    getVisibleCardsForRoom(roomId),
  ]);
  const cardIds = cards.map((card) => card.id);
  const [responses, viewerResponses, hostIds] = await Promise.all([
    includesVoteCounts ? getResponsesForCards(cardIds) : [],
    loadViewerResponses(viewerId, cardIds),
    loadCardHostIds(room, cards),
  ]);
  const answeredCardIds = viewerResponses.map(
    (response) => response.itemId,
  );
  return {
    room,
    statements,
    cards: cards.map((card) =>
      toEventPostCard(
        card,
        describeCardAuthor(
          card.authorId,
          viewerId,
          hostIds.has(card.authorId),
        ),
        responses,
      ),
    ),
    answeredCardIds,
  };
};

const loadViewerResponses = async (
  viewerId: string | undefined,
  cardIds: string[],
): Promise<CardResponse[]> =>
  viewerId ? getUserResponsesForCards(viewerId, cardIds) : [];

const loadCardHostIds = async (
  room: DebateRoom,
  cards: Card[],
): Promise<Set<string>> => {
  if (cards.length === 0 || room.eventId == null) return new Set();
  const event = await getEventById(room.eventId);
  if (!event) return new Set();
  const community = await getCommunity(event.communityName);
  const authorIds = new Set(cards.map((card) => card.authorId));
  return new Set(
    [...authorIds].filter((authorId) =>
      canModerateEvent(authorId, event, community)
    ),
  );
};

export const describeCard = async (
  card: Card,
  viewerId: string,
  eventId: number | null | undefined,
): Promise<EventPostCard> => {
  const [responses, isHostAuthor] = await Promise.all([
    getResponsesForCards([card.id]),
    eventId == null
      ? false
      : canModerateEventId(card.authorId, eventId),
  ]);
  return toEventPostCard(
    card,
    describeCardAuthor(card.authorId, viewerId, isHostAuthor),
    responses,
  );
};

export interface EventActionParams {
  roomOrder?: string[];
  fromIndex?: number;
}

export const applyEventAction = async (
  eventId: number,
  state: EventState,
  action: EventActionName,
  { roomOrder, fromIndex }: EventActionParams,
  now: number,
): Promise<EventState> => {
  switch (action) {
    case "reorder": {
      if (!roomOrder) throw new RouteError("roomOrder is required", 400);
      const rooms = await getEventRooms(eventId);
      return reorderLiveEvent(state, roomOrder, rooms.map((room) => room.id), now);
    }
    case "open":
      return openEvent(state, now);
    case "start":
      return startEvent(state, await getEventRooms(eventId), now);
    case "start-voting":
      return startVoting(state, now);
    case "next":
      return changeActivePost(state, 1, fromIndex, now);
    case "back":
      return changeActivePost(state, -1, fromIndex, now);
    case "pause":
      return setVotingPaused(state, true, now);
    case "resume":
      return setVotingPaused(state, false, now);
    case "end":
      requireEventIsLive(state);
      return endEvent(state, await loadEventTotals(state), now);
    case "reload":
      return reloadEvent(state, now);
  }
};
