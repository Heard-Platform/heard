import { describe, expect, it } from "vitest";
import type { EventCard, Statement } from "../types";
import {
  buildFeedCards,
  buildHighlightCards,
  pickAuthorAnimal,
  pickNextCardId,
  pickStageStatements,
  pickTickerStatements,
  toStatementCard,
  TICKER_STATEMENT_LIMIT,
} from "./display-stage";

const STARTED_AT = 1_000;

const statement = (
  id: string,
  votes: { agrees?: number; disagrees?: number; passes?: number } = {},
  overrides: Partial<Statement> = {},
): Statement => ({
  id,
  text: id,
  author: "host",
  agrees: votes.agrees ?? 0,
  disagrees: votes.disagrees ?? 0,
  passes: votes.passes ?? 0,
  superAgrees: 0,
  roomId: "room",
  timestamp: 0,
  round: 1,
  voters: {},
  ...overrides,
});

const attendeeStatement = (
  id: string,
  votes: Parameters<typeof statement>[1],
  timestamp = STARTED_AT + 1,
) => statement(id, votes, { timestamp, author: `user-${id}` });

const SLIDER_CARD: EventCard = {
  type: "slider",
  id: "slider",
  text: "How hopeful?",
  author: { kind: "host" },
  lowLabel: "Not at all",
  highLabel: "Very",
  answerCountsByValue: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
};

describe("pickAuthorAnimal", () => {
  it("gives the same author the same animal", () => {
    expect(pickAuthorAnimal("user-42")).toBe(
      pickAuthorAnimal("user-42"),
    );
  });
});

describe("toStatementCard", () => {
  it("credits seed statements to the host", () => {
    const card = toStatementCard(
      statement("s1", { agrees: 3, disagrees: 1, passes: 2 }),
      STARTED_AT,
    );
    expect(card.author).toEqual({ kind: "host" });
    expect(card.voteCounts).toEqual({
      agree: 3,
      disagree: 1,
      pass: 2,
    });
  });

  it("credits attendee statements to a participant", () => {
    const card = toStatementCard(
      attendeeStatement("a1", {}),
      STARTED_AT,
    );
    expect(card.author.kind).toBe("participant");
  });
});

describe("pickStageStatements", () => {
  it("keeps every seed statement, sorted by agree share", () => {
    const statements = Array.from({ length: 15 }, (_, index) =>
      statement(`s${index}`, { agrees: index, disagrees: 1 }),
    );
    const picked = pickStageStatements(statements, STARTED_AT);
    expect(picked).toHaveLength(15);
    expect(picked[0].id).toBe("s14");
  });

  it("leaves out hidden statements and barely voted attendee ones", () => {
    const picked = pickStageStatements(
      [
        statement("hidden", { agrees: 9 }, { isHidden: true }),
        attendeeStatement("new", { agrees: 1 }),
        attendeeStatement("voted", { agrees: 5 }),
      ],
      STARTED_AT,
    );
    expect(picked.map(({ id }) => id)).toEqual(["voted"]);
  });

  it("shows attendee statements once they pass 2 votes", () => {
    const picked = pickStageStatements(
      [
        attendeeStatement("two", { agrees: 1, disagrees: 1 }),
        attendeeStatement("three", { agrees: 1, disagrees: 1, passes: 1 }),
      ],
      STARTED_AT,
    );
    expect(picked.map(({ id }) => id)).toEqual(["three"]);
  });
});

describe("buildFeedCards", () => {
  it("mixes statements and cards by opinionated votes", () => {
    const cards = buildFeedCards(
      [
        statement("few", { agrees: 1, passes: 9 }),
        statement("many", { agrees: 3, disagrees: 2 }),
      ],
      [{ ...SLIDER_CARD, answerCountsByValue: [1, 2] }],
      STARTED_AT,
    );
    expect(cards.map(({ id }) => id)).toEqual(["many", "slider", "few"]);
  });

  it("keeps unvoted attendee statements but not hidden ones", () => {
    const cards = buildFeedCards(
      [
        attendeeStatement("new", {}),
        statement("hidden", { agrees: 9 }, { isHidden: true }),
      ],
      [],
      STARTED_AT,
    );
    expect(cards.map(({ id }) => id)).toEqual(["new"]);
  });
});

describe("buildHighlightCards", () => {
  it("adds cards after the board statements", () => {
    const cards = buildHighlightCards(
      [statement("s1", { agrees: 2 })],
      [SLIDER_CARD],
      STARTED_AT,
    );
    expect(cards.map(({ id }) => id)).toEqual(["s1", "slider"]);
  });
});

describe("pickTickerStatements", () => {
  it("shows the newest attendee statements first, up to the limit", () => {
    const statements = Array.from(
      { length: TICKER_STATEMENT_LIMIT + 2 },
      (_, index) =>
        attendeeStatement(`a${index}`, {}, STARTED_AT + index),
    );
    const picked = pickTickerStatements(
      [statement("seed"), ...statements],
      STARTED_AT,
    );
    expect(picked).toHaveLength(TICKER_STATEMENT_LIMIT);
    expect(picked[0].id).toBe(`a${TICKER_STATEMENT_LIMIT + 1}`);
  });
});

describe("pickNextCardId", () => {
  it("moves to the card after the current one and wraps", () => {
    expect(pickNextCardId(["a", "b", "c"], "b")).toBe("c");
    expect(pickNextCardId(["a", "b", "c"], "c")).toBe("a");
  });

  it("treats a missing current card as the first one", () => {
    expect(pickNextCardId(["a", "b"], null)).toBe("b");
    expect(pickNextCardId(["a", "b"], "gone")).toBe("b");
  });

  it("stays on the same card when the list moves around it", () => {
    expect(pickNextCardId(["c", "a", "b"], "a")).toBe("b");
  });
});
