import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  buildCard,
  readCardAnswer,
  CARD_QUESTION_MAX_LENGTH,
  describeCardAuthor,
  isValidNewCard,
  MAXIMUM_OPTION_LENGTH,
  pickAuthorAnimal,
  pickSeedCardTimes,
  pickSeedStatementTime,
  toEventPostCard,
} from "./card-utils.ts";
import type {
  Card,
  CardAnswer,
  CardResponse,
  NewCard,
} from "./card-types.ts";

const NOW = 1_764_000_000_000;

const PICKER: NewCard = {
  type: "picker",
  text: " Best snack? ",
  selection: "one",
  layout: "list",
  optionLabels: [" Chips ", "Fruit"],
};

const RANKER: NewCard = {
  type: "ranker",
  text: "Rank these",
  optionLabels: ["Parks", "Housing", "Transit"],
};

const SLIDER: NewCard = {
  type: "slider",
  text: "How hungry are you?",
  lowLabel: "Least",
  highLabel: "Most",
};

Deno.test("isValidNewCard - accepts each card type", () => {
  assertEquals(isValidNewCard(PICKER), true);
  assertEquals(isValidNewCard(RANKER), true);
  assertEquals(isValidNewCard(SLIDER), true);
});

Deno.test("isValidNewCard - rejects statements and unknown types", () => {
  assertEquals(isValidNewCard({ type: "statement", text: "Hi" }), false);
  assertEquals(isValidNewCard({ type: "poll", text: "Hi" }), false);
  assertEquals(isValidNewCard(null), false);
});

Deno.test("isValidNewCard - rejects blank or long questions", () => {
  assertEquals(isValidNewCard({ ...SLIDER, text: "   " }), false);
  assertEquals(
    isValidNewCard({
      ...SLIDER,
      text: "a".repeat(CARD_QUESTION_MAX_LENGTH + 1),
    }),
    false,
  );
});

Deno.test("isValidNewCard - needs 2 to 6 filled options", () => {
  assertEquals(isValidNewCard({ ...RANKER, optionLabels: ["One"] }), false);
  assertEquals(
    isValidNewCard({
      ...RANKER,
      optionLabels: ["1", "2", "3", "4", "5", "6", "7"],
    }),
    false,
  );
  assertEquals(
    isValidNewCard({ ...RANKER, optionLabels: ["One", " "] }),
    false,
  );
  assertEquals(
    isValidNewCard({
      ...RANKER,
      optionLabels: ["One", "a".repeat(MAXIMUM_OPTION_LENGTH + 1)],
    }),
    false,
  );
});

Deno.test("isValidNewCard - checks picker selection and layout", () => {
  assertEquals(isValidNewCard({ ...PICKER, selection: "two" }), false);
  assertEquals(isValidNewCard({ ...PICKER, layout: "grid" }), false);
});

Deno.test("isValidNewCard - needs both slider labels", () => {
  assertEquals(isValidNewCard({ ...SLIDER, lowLabel: "" }), false);
  assertEquals(isValidNewCard({ ...SLIDER, highLabel: 3 }), false);
});

Deno.test("buildCard - trims text and gives options ids", () => {
  const card = buildCard(PICKER, "room-1", "user-1", NOW);
  assertEquals(card.text, "Best snack?");
  assertEquals(card.roomId, "room-1");
  assertEquals(card.authorId, "user-1");
  assertEquals(card.createdAt, NOW);
  if (card.type !== "picker") throw new Error("Expected a picker");
  assertEquals(
    card.settings.options.map((option) => option.label),
    ["Chips", "Fruit"],
  );
  assertEquals(
    new Set(card.settings.options.map((option) => option.id)).size,
    2,
  );
});

Deno.test("describeCardAuthor - host, you, then participant", () => {
  assertEquals(describeCardAuthor("user-1", "user-1", true), {
    kind: "host",
  });
  assertEquals(describeCardAuthor("user-1", "user-1", false), {
    kind: "you",
    animal: pickAuthorAnimal("user-1"),
  });
  assertEquals(describeCardAuthor("user-1", "user-2", false), {
    kind: "participant",
    animal: pickAuthorAnimal("user-1"),
  });
});

Deno.test("toEventPostCard - starts with empty results", () => {
  const author = { kind: "host" } as const;
  const ranker = toEventPostCard(
    buildCard(RANKER, "room-1", "user-1", NOW),
    author,
    [],
  );
  if (ranker.type !== "ranker") throw new Error("Expected a ranker");
  assertEquals(ranker.responderCount, 0);
  assertEquals(ranker.options[0].rankCounts, [0, 0, 0]);
  assertEquals(ranker.createdAt, NOW);

  const slider = toEventPostCard(
    buildCard(SLIDER, "room-1", "user-1", NOW),
    author,
    [],
  );
  if (slider.type !== "slider") throw new Error("Expected a slider");
  assertEquals(slider.answerCountsByValue.length, 11);
  assertEquals(slider.lowLabel, "Least");
});

const PICKER_CARD: Card = {
  id: "picker-1",
  roomId: "room-1",
  text: "Best snack?",
  authorId: "user-1",
  isHidden: false,
  createdAt: NOW,
  type: "picker",
  settings: {
    selection: "one",
    layout: "list",
    options: [
      { id: "chips", label: "Chips" },
      { id: "fruit", label: "Fruit" },
    ],
  },
};

const RANKER_CARD: Card = {
  ...PICKER_CARD,
  id: "ranker-1",
  type: "ranker",
  settings: { options: PICKER_CARD.settings.options },
};

const SLIDER_CARD: Card = {
  ...PICKER_CARD,
  id: "slider-1",
  type: "slider",
  settings: { lowLabel: "Least", highLabel: "Most" },
};

const isReadable = (card: Card, answer: unknown): boolean =>
  readCardAnswer(card, answer) !== null;

const toResponse = (
  itemId: string,
  userId: string,
  answer: CardAnswer,
): CardResponse => ({
  id: `${itemId}-${userId}`,
  itemId,
  itemType: "card",
  userId,
  answer,
  timestamp: NOW,
});

Deno.test("readCardAnswer - picker takes known options once", () => {
  const answer = { type: "picker", optionIds: ["chips"] };
  assertEquals(isReadable(PICKER_CARD, answer), true);
  assertEquals(
    isReadable(PICKER_CARD, { ...answer, optionIds: ["nope"] }),
    false,
  );
  assertEquals(
    isReadable(PICKER_CARD, { ...answer, optionIds: [] }),
    false,
  );
  assertEquals(
    isReadable(PICKER_CARD, {
      ...answer,
      optionIds: ["chips", "chips"],
    }),
    false,
  );
});

Deno.test("readCardAnswer - pick one allows one, pick any many", () => {
  const both = { type: "picker", optionIds: ["chips", "fruit"] };
  assertEquals(isReadable(PICKER_CARD, both), false);
  const anyCard: Card = {
    ...PICKER_CARD,
    settings: { ...PICKER_CARD.settings, selection: "any" },
  };
  assertEquals(isReadable(anyCard, both), true);
});

Deno.test("readCardAnswer - ranker ranks every option", () => {
  assertEquals(
    isReadable(RANKER_CARD, {
      type: "ranker",
      optionIds: ["fruit", "chips"],
    }),
    true,
  );
  assertEquals(
    isReadable(RANKER_CARD, { type: "ranker", optionIds: ["fruit"] }),
    false,
  );
});

Deno.test("readCardAnswer - slider takes whole numbers 0 to 10", () => {
  assertEquals(isReadable(SLIDER_CARD, { type: "slider", value: 0 }), true);
  assertEquals(isReadable(SLIDER_CARD, { type: "slider", value: 10 }), true);
  assertEquals(isReadable(SLIDER_CARD, { type: "slider", value: 11 }), false);
  assertEquals(isReadable(SLIDER_CARD, { type: "slider", value: 2.5 }), false);
});

Deno.test("readCardAnswer - answer type must match the card", () => {
  assertEquals(
    isReadable(PICKER_CARD, { type: "slider", value: 3 }),
    false,
  );
  assertEquals(isReadable(PICKER_CARD, null), false);
});

Deno.test("toEventPostCard - counts picks for this card only", () => {
  const card = toEventPostCard(PICKER_CARD, { kind: "host" }, [
    toResponse("picker-1", "a", { type: "picker", optionIds: ["chips"] }),
    toResponse("picker-1", "b", { type: "picker", optionIds: ["chips"] }),
    toResponse("picker-1", "c", { type: "picker", optionIds: ["fruit"] }),
    toResponse("other", "d", { type: "picker", optionIds: ["fruit"] }),
  ]);
  if (card.type !== "picker") throw new Error("Expected a picker");
  assertEquals(card.options.map((option) => option.pickCount), [2, 1]);
  assertEquals(card.responderCount, 3);
});

Deno.test("toEventPostCard - counts each rank position", () => {
  const card = toEventPostCard(RANKER_CARD, { kind: "host" }, [
    toResponse("ranker-1", "a", {
      type: "ranker",
      optionIds: ["fruit", "chips"],
    }),
    toResponse("ranker-1", "b", {
      type: "ranker",
      optionIds: ["chips", "fruit"],
    }),
    toResponse("ranker-1", "c", {
      type: "ranker",
      optionIds: ["fruit", "chips"],
    }),
  ]);
  if (card.type !== "ranker") throw new Error("Expected a ranker");
  assertEquals(card.options[0].rankCounts, [1, 2]);
  assertEquals(card.options[1].rankCounts, [2, 1]);
});

Deno.test("toEventPostCard - counts slider values", () => {
  const card = toEventPostCard(SLIDER_CARD, { kind: "host" }, [
    toResponse("slider-1", "a", { type: "slider", value: 3 }),
    toResponse("slider-1", "b", { type: "slider", value: 3 }),
    toResponse("slider-1", "c", { type: "slider", value: 10 }),
  ]);
  if (card.type !== "slider") throw new Error("Expected a slider");
  assertEquals(card.answerCountsByValue[3], 2);
  assertEquals(card.answerCountsByValue[10], 1);
});

Deno.test("readCardAnswer - keeps only the answer's own fields", () => {
  assertEquals(
    readCardAnswer(SLIDER_CARD, { type: "slider", value: 3, junk: "x" }),
    { type: "slider", value: 3 },
  );
});

const placeSeedCards = (statementCount: number, cardCount: number) => {
  const statements = Array.from({ length: statementCount }, (_, index) => ({
    id: `s${index + 1}`,
    time: pickSeedStatementTime(NOW, index),
  }));
  const cards = pickSeedCardTimes(NOW, statementCount, cardCount).map(
    (time, index) => ({ id: `c${index + 1}`, time }),
  );
  return [...statements, ...cards]
    .sort((first, second) => first.time - second.time)
    .map(({ id }) => id);
};

Deno.test("pickSeedCardTimes spreads seed cards evenly between seed statements", () => {
  assertEquals(placeSeedCards(6, 2), ["s1", "s2", "c1", "s3", "s4", "c2", "s5", "s6"]);
  assertEquals(placeSeedCards(7, 3), ["s1", "c1", "s2", "s3", "c2", "s4", "s5", "c3", "s6", "s7"]);
});

Deno.test("pickSeedCardTimes puts cards in order when there are no statements", () => {
  assertEquals(placeSeedCards(0, 2), ["c1", "c2"]);
});
