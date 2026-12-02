import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import type { Card } from "./card-types.ts";
import {
  listCardsForApproval,
  listStatementsForApproval,
} from "./event-approval-utils.ts";
import { STATEMENT_APPROVAL_HIDER } from "./moderation-utils.ts";
import type { Statement } from "./types.tsx";

const STARTED_AT = 1_761_000_000_000;

const statement = (
  id: string,
  roomId: string,
  overrides: Partial<Statement> = {},
): Statement => ({
  id,
  text: id,
  author: "author",
  agrees: 0,
  disagrees: 0,
  passes: 0,
  superAgrees: 0,
  roomId,
  timestamp: STARTED_AT + 1000,
  round: 1,
  voters: {},
  ...overrides,
});

Deno.test("listStatementsForApproval - every event statement since Start, marked waiting or not", () => {
  const state = { roomOrder: ["a", "b"], startedAt: STARTED_AT };
  const listed = listStatementsForApproval(state, [
    [
      statement("waiting", "a", {
        isHidden: true,
        hiddenBy: STATEMENT_APPROVAL_HIDER,
      }),
      statement("seed", "a", { timestamp: STARTED_AT - 1 }),
    ],
    [
      statement("approved", "b"),
      statement("from-feed", "b", { source: "feed" }),
    ],
  ]);
  assertEquals(
    listed.map(({ id, isAwaitingApproval }) => ({ id, isAwaitingApproval })),
    [
      { id: "waiting", isAwaitingApproval: true },
      { id: "approved", isAwaitingApproval: false },
    ],
  );
});

const card = (
  id: string,
  roomId: string,
  overrides: Partial<Pick<Card, "authorId" | "isHidden">> = {},
): Card => ({
  id,
  roomId,
  text: id,
  authorId: "attendee",
  isHidden: false,
  createdAt: STARTED_AT + 1000,
  type: "slider",
  settings: { lowLabel: "Low", highLabel: "High" },
  ...overrides,
});

const EVENT = { creatorId: "creator" };
const COMMUNITY = { adminId: "admin", modIds: ["mod"] };

Deno.test("listCardsForApproval - attendee cards with their question number and hidden state", () => {
  const listed = listCardsForApproval(
    { roomOrder: ["a", "b"] },
    [[card("first", "a")], [card("hidden", "b", { isHidden: true })]],
    EVENT,
    COMMUNITY,
  );
  assertEquals(
    listed.map(({ id, postNumber, isHidden }) => ({ id, postNumber, isHidden })),
    [
      { id: "first", postNumber: 1, isHidden: false },
      { id: "hidden", postNumber: 2, isHidden: true },
    ],
  );
});

Deno.test("listCardsForApproval - leaves out cards from the host and moderators", () => {
  const listed = listCardsForApproval(
    { roomOrder: ["a"] },
    [[
      card("creator-card", "a", { authorId: "creator" }),
      card("admin-card", "a", { authorId: "admin" }),
      card("mod-card", "a", { authorId: "mod" }),
      card("attendee-card", "a"),
    ]],
    EVENT,
    COMMUNITY,
  );
  assertEquals(listed.map(({ id }) => id), ["attendee-card"]);
});
