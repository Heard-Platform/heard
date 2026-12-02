import type { EventPostDraft } from "../shared/event-post-creation.ts";
import { isValidNewCard } from "../../src/supabase/functions/server/card-utils.ts";

export const MINIMUM_TOPIC_LENGTH = 5;
export const MAXIMUM_TOPIC_LENGTH = 500;
export const MAXIMUM_STATEMENT_LENGTH = 500;

export class EventPostsFileError extends Error {}

export function parseEventPostsFile(fileText: string): EventPostDraft[] {
  return parseEventPostDraftList(parseJsonFileText(fileText));
}

export function parseEventPostDraftList(
  value: unknown,
): EventPostDraft[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new EventPostsFileError(
      "The posts must be a JSON list with at least one post.",
    );
  }
  return value.map((entry, index) =>
    parseEventPostDraft(entry, index + 1)
  );
}

export function parseJsonFileText(fileText: string): unknown {
  try {
    return JSON.parse(fileText);
  } catch (error) {
    throw new EventPostsFileError(`The file isn't valid JSON: ${error instanceof Error ? error.message : error}`);
  }
}

function parseEventPostDraft(entry: unknown, postNumber: number): EventPostDraft {
  if (typeof entry !== "object" || entry === null) {
    throw new EventPostsFileError(`Post ${postNumber} must be an object with "topic" and "statements".`);
  }
  const { topic, statements, cards } = entry as Record<string, unknown>;
  const draft = {
    topic: parseTopic(topic, postNumber),
    statements: parseStatements(statements, postNumber),
  };
  return cards === undefined
    ? draft
    : { ...draft, cards: parseCards(cards, postNumber) };
}

function parseCards(
  cards: unknown,
  postNumber: number,
): EventPostDraft["cards"] {
  if (!Array.isArray(cards)) {
    throw new EventPostsFileError(`Post ${postNumber}'s "cards" must be a list.`);
  }
  cards.forEach((card, index) => {
    if (!isValidNewCard(card)) {
      throw new EventPostsFileError(
        `Post ${postNumber}, card ${index + 1} isn't a valid card. Check its type, text and options.`,
      );
    }
  });
  return cards;
}

function parseTopic(topic: unknown, postNumber: number): string {
  const trimmedTopic = typeof topic === "string" ? topic.trim() : "";
  if (trimmedTopic.length < MINIMUM_TOPIC_LENGTH || trimmedTopic.length > MAXIMUM_TOPIC_LENGTH) {
    throw new EventPostsFileError(
      `Post ${postNumber}'s topic must be ${MINIMUM_TOPIC_LENGTH} to ${MAXIMUM_TOPIC_LENGTH} characters.`,
    );
  }
  return trimmedTopic;
}

function parseStatements(statements: unknown, postNumber: number): string[] {
  if (!Array.isArray(statements) || statements.length === 0) {
    throw new EventPostsFileError(`Post ${postNumber} needs a "statements" list with at least one statement.`);
  }
  return statements.map((statement, index) => {
    const trimmedStatement = typeof statement === "string" ? statement.trim() : "";
    if (trimmedStatement.length === 0 || trimmedStatement.length > MAXIMUM_STATEMENT_LENGTH) {
      throw new EventPostsFileError(
        `Post ${postNumber}, statement ${index + 1} must be 1 to ${MAXIMUM_STATEMENT_LENGTH} characters.`,
      );
    }
    return trimmedStatement;
  });
}
