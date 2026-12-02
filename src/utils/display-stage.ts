import _ from "lodash";
import type {
  EventCard,
  EventPostCard,
  EventStatementCard,
  Statement,
} from "../types";
import { AVATAR_ANIMALS } from "./constants/avatar-animals";
import type { AvatarAnimal } from "./constants/avatars";
import {
  getVoteShares,
  isAttendeeStatement,
  sortByAgreeShare,
} from "./event-display";

export interface TickerEntry {
  id: string;
  text: string;
  animal: AvatarAnimal;
  createdAt: number;
}

export type DisplayMode = "statements" | "feed" | "highlights";

export const DISPLAY_MODES: DisplayMode[] = [
  "statements",
  "feed",
  "highlights",
];

export const HIGHLIGHT_ROTATE_MS = 8000;
export const TICKER_ENTRY_LIMIT = 5;
export const STAGE_ATTENDEE_STATEMENT_MIN_VOTES = 3;

export const pickAuthorAnimal = (authorId: string): AvatarAnimal => {
  const characterSum = _.sumBy(authorId.split(""), (character) =>
    character.charCodeAt(0),
  );
  return AVATAR_ANIMALS[characterSum % AVATAR_ANIMALS.length];
};

export const toStatementCard = (
  statement: Statement,
  startedAt: number | null,
): EventStatementCard => ({
  type: "statement",
  id: statement.id,
  text: statement.text,
  author: isAttendeeStatement(statement, startedAt)
    ? { kind: "participant", animal: pickAuthorAnimal(statement.author) }
    : { kind: "host" },
  voteCounts: {
    agree: statement.agrees,
    disagree: statement.disagrees,
    pass: statement.passes,
    superAgree: statement.superAgrees,
  },
});

const isShownOnStage = (
  statement: Statement,
  startedAt: number | null,
): boolean =>
  !statement.isHidden &&
  (!isAttendeeStatement(statement, startedAt) ||
    getVoteShares(statement).total >=
      STAGE_ATTENDEE_STATEMENT_MIN_VOTES);

export const pickStageStatements = (
  statements: Statement[],
  startedAt: number | null,
): Statement[] =>
  sortByAgreeShare(
    statements.filter((statement) =>
      isShownOnStage(statement, startedAt),
    ),
  );

export const buildStageCards = (
  statements: Statement[],
  cards: EventPostCard[],
  startedAt: number | null,
): EventCard[] => {
  const statementEntries = statements
    .filter((statement) => !statement.isHidden)
    .map((statement) => ({
      card: toStatementCard(statement, startedAt),
      createdAt: statement.timestamp,
    }));
  const cardEntries = cards.map((card) => ({
    card,
    createdAt: card.createdAt,
  }));
  return _.sortBy([...statementEntries, ...cardEntries], "createdAt").map(
    (entry) => entry.card,
  );
};

export const pickTickerEntries = (
  statements: Statement[],
  cards: EventPostCard[],
  startedAt: number | null,
): TickerEntry[] => {
  const statementEntries = statements
    .filter(
      (statement) =>
        !statement.isHidden && isAttendeeStatement(statement, startedAt),
    )
    .map((statement) => ({
      id: statement.id,
      text: statement.text,
      animal: pickAuthorAnimal(statement.author),
      createdAt: statement.timestamp,
    }));
  const cardEntries = cards.flatMap((card) =>
    card.author.kind === "host"
      ? []
      : [
          {
            id: card.id,
            text: card.text,
            animal: card.author.animal,
            createdAt: card.createdAt,
          },
        ],
  );
  return _.orderBy(
    [...statementEntries, ...cardEntries],
    "createdAt",
    "desc",
  ).slice(0, TICKER_ENTRY_LIMIT);
};

export const pickNextCardId = (
  cardIds: string[],
  currentCardId: string | null,
): string | null => {
  if (cardIds.length === 0) return null;
  const currentIndex = Math.max(
    currentCardId === null ? 0 : cardIds.indexOf(currentCardId),
    0,
  );
  return cardIds[(currentIndex + 1) % cardIds.length];
};
