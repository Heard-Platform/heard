import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  buildCard,
  CARD_QUESTION_MAX_LENGTH,
  describeCardAuthor,
  isValidNewCard,
  MAXIMUM_OPTION_LENGTH,
  pickAuthorAnimal,
  toEventPostCard,
} from "./card-utils.ts";
import type { NewCard } from "./card-types.ts";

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
  );
  if (ranker.type !== "ranker") throw new Error("Expected a ranker");
  assertEquals(ranker.responderCount, 0);
  assertEquals(ranker.options[0].rankCounts, [0, 0, 0]);
  assertEquals(ranker.createdAt, NOW);

  const slider = toEventPostCard(
    buildCard(SLIDER, "room-1", "user-1", NOW),
    author,
  );
  if (slider.type !== "slider") throw new Error("Expected a slider");
  assertEquals(slider.answerCountsByValue.length, 11);
  assertEquals(slider.lowLabel, "Least");
});
