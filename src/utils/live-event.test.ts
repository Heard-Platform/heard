import { describe, expect, it } from "vitest";
import type {
  DebateRoom,
  EventPost,
  EventPostCard,
  Statement,
} from "../types";
import {
  buildCardDeck,
  buildPostDeck,
  getAttendeeScreen,
  HEARTBEAT_INTERVAL_MS,
  shouldSendHeartbeat,
  toLiveScreen,
  moveInOrder,
  isBeforeSessionStart,
  orderByRoomOrder,
  pickNewestState,
} from "./live-event";

const room = (id: string) => ({ id });
const ids = (rooms: { id: string }[]) => rooms.map((r) => r.id);

describe("orderByRoomOrder", () => {
  it("returns rooms in the stored order", () => {
    const rooms = [room("a"), room("b"), room("c")];
    expect(ids(orderByRoomOrder(rooms, ["c", "a", "b"]))).toEqual(["c", "a", "b"]);
  });

  it("appends rooms missing from the order in their original order", () => {
    const rooms = [room("a"), room("b"), room("c"), room("d")];
    expect(ids(orderByRoomOrder(rooms, ["c", "a"]))).toEqual(["c", "a", "b", "d"]);
  });

  it("drops ids in the order that no longer match a room", () => {
    const rooms = [room("a"), room("b")];
    expect(ids(orderByRoomOrder(rooms, ["gone", "b", "a"]))).toEqual(["b", "a"]);
  });

  it("keeps the given order when nothing is stored yet", () => {
    const rooms = [room("a"), room("b")];
    expect(ids(orderByRoomOrder(rooms, []))).toEqual(["a", "b"]);
  });
});

describe("moveInOrder", () => {
  const order = ["a", "b", "c"];

  it("moves an item up", () => {
    expect(moveInOrder(order, 1, -1)).toEqual(["b", "a", "c"]);
  });

  it("moves an item down", () => {
    expect(moveInOrder(order, 1, 1)).toEqual(["a", "c", "b"]);
  });

  it("leaves the first item in place when moved up", () => {
    expect(moveInOrder(order, 0, -1)).toBe(order);
  });

  it("leaves the last item in place when moved down", () => {
    expect(moveInOrder(order, 2, 1)).toBe(order);
  });

  it("does not mutate the input", () => {
    moveInOrder(order, 0, 1);
    expect(order).toEqual(["a", "b", "c"]);
  });
});

describe("isBeforeSessionStart", () => {
  it("is true while setting up or with the doors open", () => {
    expect(isBeforeSessionStart("setup")).toBe(true);
    expect(isBeforeSessionStart("open")).toBe(true);
  });

  it("is false once the session is live or ended", () => {
    expect(isBeforeSessionStart("live")).toBe(false);
    expect(isBeforeSessionStart("ended")).toBe(false);
  });
});


describe("pickNewestState", () => {
  const at = (updatedAt: number) => ({ updatedAt });

  it("takes the incoming state when there is none yet", () => {
    expect(pickNewestState(null, at(5))).toEqual(at(5));
  });

  it("takes a newer or equal incoming state", () => {
    expect(pickNewestState(at(5), at(6))).toEqual(at(6));
    expect(pickNewestState(at(5), at(5))).toEqual(at(5));
  });

  it("ignores a stale poll that lands after a newer action result", () => {
    const current = at(9);
    expect(pickNewestState(current, at(5))).toBe(current);
  });
});

describe("getAttendeeScreen", () => {
  const live = {
    status: "live" as const,
    isIntroducingPost: false,
    votingPaused: false,
  };
  const answering = {
    isAnsweringQuestions: true,
    hasCardsLeft: true,
    isWritingStatement: false,
  };
  const withCards = {
    isAnsweringQuestions: false,
    hasCardsLeft: true,
    isWritingStatement: false,
  };
  const noCardsLeft = { ...withCards, hasCardsLeft: false };
  const writing = { ...withCards, isWritingStatement: true };

  it("shows the closed screen before the doors open", () => {
    expect(
      getAttendeeScreen(
        { ...live, status: "setup" },
        withCards,
      ),
    ).toBe("closed");
  });

  it("waits in the lobby once the doors are open", () => {
    expect(
      getAttendeeScreen(
        { ...live, status: "open" },
        withCards,
      ),
    ).toBe("starting");
  });

  it("shows the end screen once the event ends", () => {
    expect(
      getAttendeeScreen(
        { ...live, status: "ended" },
        withCards,
      ),
    ).toBe("end");
  });

  it("pauses even with cards left", () => {
    expect(
      getAttendeeScreen({ ...live, votingPaused: true }, withCards),
    ).toBe("paused");
  });

  it("shows paused while the post is introduced", () => {
    expect(
      getAttendeeScreen(
        { ...live, isIntroducingPost: true },
        withCards,
      ),
    ).toBe("paused");
  });

  it("pauses even while writing a statement", () => {
    expect(
      getAttendeeScreen({ ...live, votingPaused: true }, writing),
    ).toBe("paused");
  });

  it("swipes while cards are left, then waits for the others", () => {
    expect(getAttendeeScreen(live, withCards)).toBe("swiping");
    expect(getAttendeeScreen(live, noCardsLeft)).toBe("waiting");
  });

  it("keeps waiting while a statement is being written, even when new cards arrive", () => {
    expect(getAttendeeScreen(live, writing)).toBe("waiting");
  });

  it("asks the questions before the lobby once the doors are open", () => {
    const open = { ...live, status: "open" as const };
    expect(getAttendeeScreen(open, answering)).toBe("onboarding");
  });

  it("asks late joiners the questions before they swipe, even while paused", () => {
    expect(getAttendeeScreen(live, answering)).toBe("onboarding");
    expect(
      getAttendeeScreen({ ...live, votingPaused: true }, answering),
    ).toBe("onboarding");
  });

  it("never asks the questions before the doors open or after the end", () => {
    expect(
      getAttendeeScreen(
        { ...live, status: "setup" },
        answering,
      ),
    ).toBe("closed");
    expect(
      getAttendeeScreen(
        { ...live, status: "ended" },
        answering,
      ),
    ).toBe("end");
  });

  it("reports both lobby wordings as the lobby screen", () => {
    expect(toLiveScreen("closed")).toBeNull();
    expect(toLiveScreen("starting")).toBe("lobby");
    expect(toLiveScreen("paused")).toBe("lobby");
    expect(toLiveScreen("waiting")).toBe("waiting");
  });

  it("reports answering questions as its own screen", () => {
    expect(toLiveScreen("onboarding")).toBe("onboarding");
  });
});

describe("shouldSendHeartbeat", () => {
  const heartbeat = { shownRoomId: "a", screen: "swiping" as const };

  it("sends the first heartbeat", () => {
    expect(shouldSendHeartbeat(null, heartbeat, 0)).toBe(true);
  });

  it("holds an unchanged heartbeat until the interval passes", () => {
    const last = { heartbeat, sentAt: 1_000 };
    expect(shouldSendHeartbeat(last, heartbeat, 1_000 + HEARTBEAT_INTERVAL_MS - 1)).toBe(false);
    expect(shouldSendHeartbeat(last, heartbeat, 1_000 + HEARTBEAT_INTERVAL_MS)).toBe(true);
  });

  it("sends at once when the screen or post changes", () => {
    const last = { heartbeat, sentAt: 1_000 };
    expect(shouldSendHeartbeat(last, { ...heartbeat, screen: "waiting" }, 1_001)).toBe(true);
    expect(shouldSendHeartbeat(last, { ...heartbeat, shownRoomId: "b" }, 1_001)).toBe(true);
  });
});

describe("buildPostDeck", () => {
  const statement = (id: string, overrides: Partial<Statement> = {}) =>
    ({ id, author: "host", voters: {}, ...overrides }) as Statement;
  const deckIds = (statements: Statement[]) => statements.map((s) => s.id);

  it("puts statements already voted on first and counts them", () => {
    const deck = buildPostDeck(
      [statement("a"), statement("b", { voters: { me: "agree" } }), statement("c")],
      "me",
      new Set(),
    );
    expect(deckIds(deck.statements)).toEqual(["b", "a", "c"]);
    expect(deck.votedCount).toBe(1);
  });

  it("counts votes made on this phone before the server knows", () => {
    const deck = buildPostDeck([statement("a"), statement("b")], "me", new Set(["a"]));
    expect(deck.votedCount).toBe(1);
    expect(deckIds(deck.statements)).toEqual(["a", "b"]);
  });

  it("deals your own statements like any other", () => {
    const deck = buildPostDeck([statement("a"), statement("mine", { author: "me" })], "me", new Set());
    expect(deckIds(deck.statements)).toEqual(["a", "mine"]);
    expect(deck.votedCount).toBe(0);
  });

  it("is empty for a post with no statements", () => {
    expect(buildPostDeck([], "me", new Set())).toEqual({ statements: [], votedCount: 0 });
  });
});

describe("buildCardDeck", () => {
  const statement = (id: string, overrides: Partial<Statement> = {}) =>
    ({
      id,
      text: id,
      author: "host",
      agrees: 0,
      disagrees: 0,
      passes: 0,
      timestamp: 0,
      voters: {},
      ...overrides,
    }) as Statement;
  const slider = (id: string, createdAt = 0): EventPostCard => ({
    type: "slider",
    id,
    text: id,
    author: { kind: "participant", animal: "koala" },
    lowLabel: "Least",
    highLabel: "Most",
    answerCountsByValue: [],
    createdAt,
  });
  const post = (
    statements: Statement[],
    cards: EventPostCard[],
  ): EventPost => ({
    room: { id: "room" } as DebateRoom,
    statements,
    cards,
    answeredCardIds: ["e"],
  });
  const deckIds = (deck: { cards: { id: string }[] }) =>
    deck.cards.map((card) => card.id);

  it("mixes statements and cards by creation time", () => {
    const deck = buildCardDeck(
      post(
        [statement("a", { timestamp: 1 }), statement("c", { timestamp: 3 })],
        [slider("b", 2), slider("d", 4)],
      ),
      "me",
      new Set(),
      null,
    );
    expect(deckIds(deck)).toEqual(["a", "b", "c", "d"]);
  });

  it("counts cards answered before a reload", () => {
    const deck = buildCardDeck(
      post([], [slider("d", 1), slider("e", 2)]),
      "me",
      new Set(),
      null,
    );
    expect(deckIds(deck)).toEqual(["e", "d"]);
    expect(deck.answeredCount).toBe(1);
  });

  it("puts answered ones first and counts them", () => {
    const deck = buildCardDeck(
      post(
        [statement("a"), statement("b", { voters: { me: "agree" } })],
        [slider("c", 1), slider("d", 2)],
      ),
      "me",
      new Set(["d"]),
      null,
    );
    expect(deckIds(deck)).toEqual(["b", "d", "a", "c"]);
    expect(deck.answeredCount).toBe(2);
  });

  it("counts statement votes made on this phone", () => {
    const deck = buildCardDeck(
      post([statement("a"), statement("b")], []),
      "me",
      new Set(["b"]),
      null,
    );
    expect(deckIds(deck)).toEqual(["b", "a"]);
    expect(deck.answeredCount).toBe(1);
  });

  it("keeps its place when an answered card is hidden", () => {
    const deck = buildCardDeck(
      post([], [slider("b", 2), slider("c", 3)]),
      "me",
      new Set(["hidden", "b"]),
      null,
    );
    expect(deckIds(deck)).toEqual(["b", "c"]);
    expect(deck.answeredCount).toBe(1);
  });

  it("marks your own statements as yours", () => {
    const deck = buildCardDeck(
      post([statement("mine", { author: "me", timestamp: 5 })], []),
      "me",
      new Set(),
      1,
    );
    expect(deck.cards[0].author.kind).toBe("you");
  });
});
