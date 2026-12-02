import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import type {
  DemographicQuestion,
  EventPostCard,
  Statement,
} from "../../src/types/index.ts";
import { OPT_OUT_ANSWER } from "../../src/utils/demographic-questions.ts";
import {
  AGREE_SHARE,
  DISAGREE_SHARE,
  findCardsLeftToVote,
  findDeckItemsLeft,
  OPT_OUT_SHARE,
  pickCardAnswer,
  pickCardThinkingMs,
  pickFromList,
  pickJoinDelayMs,
  pickOnboardingAnswers,
  pickQuestionAnsweringMs,
  pickVote,
  planAttendeePost,
  SKIP_SHARE,
} from "./attendee-behavior.ts";

const alwaysReturn = (value: number) => () => value;

const returnInOrder = (values: number[]) => {
  let index = 0;
  return () => values[index++];
};

const statement = (overrides: Partial<Statement>): Statement => ({
  id: "statement",
  text: "A statement.",
  author: "host",
  agrees: 0,
  disagrees: 0,
  passes: 0,
  superAgrees: 0,
  roomId: "room",
  timestamp: 0,
  round: 1,
  voters: {},
  ...overrides,
});

Deno.test("pickVote splits votes into agree, disagree and pass by share", () => {
  assertEquals(pickVote(alwaysReturn(0)), "agree");
  assertEquals(pickVote(alwaysReturn(AGREE_SHARE)), "disagree");
  assertEquals(pickVote(alwaysReturn(AGREE_SHARE + DISAGREE_SHARE)), "pass");
  assertEquals(pickVote(alwaysReturn(0.999)), "pass");
});

Deno.test("pickJoinDelayMs spreads joins across the window", () => {
  assertEquals(pickJoinDelayMs(alwaysReturn(0), 60_000), 0);
  assertEquals(pickJoinDelayMs(alwaysReturn(0.5), 60_000), 30_000);
});

Deno.test("pickCardThinkingMs leans toward quick swipes", () => {
  assertEquals(pickCardThinkingMs(alwaysReturn(0)), 1500);
  assertEquals(pickCardThinkingMs(alwaysReturn(0.5)), 3375);
  assertEquals(pickCardThinkingMs(alwaysReturn(1)), 9000);
});

Deno.test("planAttendeePost decides writing and phone locking per post", () => {
  assertEquals(planAttendeePost(returnInOrder([0.99, 0.99, 0.99])), {
    statementTiming: null,
    willAddCard: false,
    phoneLock: null,
  });
  assertEquals(planAttendeePost(returnInOrder([0, 0, 0, 0, 0, 1])), {
    statementTiming: "mid_deck",
    willAddCard: true,
    phoneLock: { startsAfterMs: 5000, lastsMs: 90_000 },
  });
});

Deno.test("planAttendeePost sends the other writers after the deck", () => {
  assertEquals(planAttendeePost(returnInOrder([0, 0.99, 0.99, 0.99])), {
    statementTiming: "after_deck",
    willAddCard: false,
    phoneLock: null,
  });
});

Deno.test("pickFromList never reads past the end", () => {
  assertEquals(pickFromList(alwaysReturn(0.999999), ["a", "b"]), "b");
  assertEquals(pickFromList(alwaysReturn(0), ["a", "b"]), "a");
});

Deno.test("findCardsLeftToVote skips voted, own and hidden statements", () => {
  const statements = [
    statement({ id: "open" }),
    statement({ id: "voted-here", voters: {} }),
    statement({ id: "voted-on-server", voters: { me: "agree" } }),
    statement({ id: "mine", author: "me" }),
    statement({ id: "hidden", isHidden: true }),
  ];
  assertEquals(
    findCardsLeftToVote(statements, "me", new Set(["voted-here"])).map((card) => card.id),
    ["open"],
  );
});

const AUTHOR = { kind: "participant", animal: "koala" } as const;

const PICK_ONE_CARD: EventPostCard = {
  type: "picker",
  id: "pick-one",
  text: "Pick one",
  author: AUTHOR,
  selection: "one",
  layout: "list",
  options: [
    { id: "a", label: "A", pickCount: 0 },
    { id: "b", label: "B", pickCount: 0 },
    { id: "c", label: "C", pickCount: 0 },
  ],
  responderCount: 0,
  createdAt: 2,
};

const RANKER_CARD: EventPostCard = {
  type: "ranker",
  id: "ranker",
  text: "Rank",
  author: AUTHOR,
  options: [
    { id: "x", label: "X", rankCounts: [] },
    { id: "y", label: "Y", rankCounts: [] },
    { id: "z", label: "Z", rankCounts: [] },
  ],
  responderCount: 0,
  createdAt: 4,
};

const SLIDER_CARD: EventPostCard = {
  type: "slider",
  id: "slider",
  text: "Slide",
  author: AUTHOR,
  lowLabel: "Low",
  highLabel: "High",
  answerCountsByValue: [],
  createdAt: 6,
};

Deno.test("findDeckItemsLeft mixes statements and cards by creation time", () => {
  const items = findDeckItemsLeft(
    [statement({ id: "first", timestamp: 1 }), statement({ id: "third", timestamp: 3 })],
    [PICK_ONE_CARD, RANKER_CARD],
    "me",
    new Set(),
  );
  assertEquals(
    items.map((item) => item.type === "card" ? item.card.id : item.statement.id),
    ["first", "pick-one", "third", "ranker"],
  );
});

Deno.test("findDeckItemsLeft drops answered cards", () => {
  const items = findDeckItemsLeft([], [PICK_ONE_CARD, RANKER_CARD], "me", new Set(["pick-one"]));
  assertEquals(items.map((item) => item.type === "card" && item.card.id), ["ranker"]);
});

Deno.test("pickCardAnswer picks one option on a pick-one card", () => {
  assertEquals(pickCardAnswer(alwaysReturn(0.5), PICK_ONE_CARD), { type: "picker", optionIds: ["b"] });
});

Deno.test("pickCardAnswer picks one or two different options on a pick-any card", () => {
  const pickAny: EventPostCard = { ...PICK_ONE_CARD, selection: "any" };
  assertEquals(pickCardAnswer(returnInOrder([0.99, 0, 0]), pickAny), { type: "picker", optionIds: ["a", "b"] });
  assertEquals(pickCardAnswer(returnInOrder([0, 0.99]), pickAny), { type: "picker", optionIds: ["c"] });
});

Deno.test("pickCardAnswer ranks every option once", () => {
  const answer = pickCardAnswer(returnInOrder([0.99, 0, 0]), RANKER_CARD);
  assertEquals(answer, { type: "ranker", optionIds: ["z", "x", "y"] });
});

Deno.test("pickCardAnswer keeps slider answers between 0 and 10", () => {
  assertEquals(pickCardAnswer(alwaysReturn(0), SLIDER_CARD), { type: "slider", value: 0 });
  assertEquals(pickCardAnswer(alwaysReturn(0.999999), SLIDER_CARD), { type: "slider", value: 10 });
});

const onboardingQuestion = (
  overrides: Partial<DemographicQuestion>,
): DemographicQuestion => ({
  id: "question",
  roomId: null,
  eventId: 1,
  type: "custom",
  text: "Are you a...",
  options: ["Student", "Faculty", "Staff"],
  multiSelect: false,
  position: 0,
  ...overrides,
});

const singleChoiceQuestion = onboardingQuestion({});
const pickAnyQuestion = onboardingQuestion({ multiSelect: true });

Deno.test("pickOnboardingAnswers - single choice picks one option", () => {
  const answers = pickOnboardingAnswers(
    returnInOrder([OPT_OUT_SHARE, 0.5]),
    singleChoiceQuestion,
  );
  assertEquals(answers, ["Faculty"]);
});

Deno.test("pickOnboardingAnswers - some people prefer not to say", () => {
  const answers = pickOnboardingAnswers(
    alwaysReturn(0),
    singleChoiceQuestion,
  );
  assertEquals(answers, [OPT_OUT_ANSWER]);
});

Deno.test("pickOnboardingAnswers - some people skip a pick-any question", () => {
  const answers = pickOnboardingAnswers(
    alwaysReturn(0),
    pickAnyQuestion,
  );
  assertEquals(answers, []);
});

Deno.test("pickOnboardingAnswers - pick any can opt out on its own", () => {
  const answers = pickOnboardingAnswers(
    alwaysReturn(SKIP_SHARE),
    pickAnyQuestion,
  );
  assertEquals(answers, [OPT_OUT_ANSWER]);
});

Deno.test("pickOnboardingAnswers - pick any picks up to two different options", () => {
  const answers = pickOnboardingAnswers(
    returnInOrder([0.9, 0.9, 0, 0]),
    pickAnyQuestion,
  );
  assertEquals(answers, ["Student", "Faculty"]);
});

Deno.test("pickQuestionAnsweringMs - takes two to eight seconds", () => {
  assertEquals(pickQuestionAnsweringMs(alwaysReturn(0)), 2000);
  assertEquals(pickQuestionAnsweringMs(alwaysReturn(1)), 8000);
});
