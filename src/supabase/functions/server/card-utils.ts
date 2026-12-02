import { VALID_AVATARS } from "./constants.tsx";
import { generateId } from "./utils.tsx";
import type { AvatarAnimal } from "./types.tsx";
import type {
  Card,
  CardAnswer,
  CardOption,
  CardResponse,
  EventCardAuthor,
  EventPostCard,
  NewCard,
} from "./card-types.ts";

export const CARD_QUESTION_MAX_LENGTH = 140;
export const MINIMUM_CARD_OPTIONS = 2;
export const MAXIMUM_CARD_OPTIONS = 6;
export const MAXIMUM_OPTION_LENGTH = 40;
export const MAXIMUM_SLIDER_LABEL_LENGTH = 24;
export const SLIDER_VALUE_COUNT = 11;
export const NEW_CARD_ERROR_MESSAGE = "That card isn't valid";

const PICKER_SELECTIONS: unknown[] = ["one", "any"];
const PICKER_LAYOUTS: unknown[] = ["list", "cloud"];

const isFilledText = (value: unknown, maximumLength: number): boolean =>
  typeof value === "string" &&
  value.trim().length > 0 &&
  value.trim().length <= maximumLength;

const isValidOptionLabels = (optionLabels: unknown): boolean =>
  Array.isArray(optionLabels) &&
  optionLabels.length >= MINIMUM_CARD_OPTIONS &&
  optionLabels.length <= MAXIMUM_CARD_OPTIONS &&
  optionLabels.every((label) =>
    isFilledText(label, MAXIMUM_OPTION_LENGTH)
  );

export const isValidNewCard = (newCard: unknown): boolean => {
  if (typeof newCard !== "object" || newCard === null) return false;
  const card = newCard as Record<string, unknown>;
  if (!isFilledText(card.text, CARD_QUESTION_MAX_LENGTH)) return false;
  switch (card.type) {
    case "picker":
      return (
        PICKER_SELECTIONS.includes(card.selection) &&
        PICKER_LAYOUTS.includes(card.layout) &&
        isValidOptionLabels(card.optionLabels)
      );
    case "ranker":
      return isValidOptionLabels(card.optionLabels);
    case "slider":
      return (
        isFilledText(card.lowLabel, MAXIMUM_SLIDER_LABEL_LENGTH) &&
        isFilledText(card.highLabel, MAXIMUM_SLIDER_LABEL_LENGTH)
      );
    default:
      return false;
  }
};

const isDistinctOptionIds = (
  optionIds: unknown,
  options: CardOption[],
): optionIds is string[] =>
  Array.isArray(optionIds) &&
  new Set(optionIds).size === optionIds.length &&
  optionIds.every((optionId) =>
    options.some((option) => option.id === optionId)
  );

const isPickCount = (card: Card, pickCount: number): boolean =>
  card.type === "picker" && card.settings.selection === "one"
    ? pickCount === 1
    : pickCount > 0;

const isSliderValue = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= 0 &&
  value < SLIDER_VALUE_COUNT;

export const readCardAnswer = (
  card: Card,
  answer: unknown,
): CardAnswer | null => {
  if (typeof answer !== "object" || answer === null) return null;
  const fields = answer as Record<string, unknown>;
  if (fields.type !== card.type) return null;
  const { optionIds, value } = fields;
  switch (card.type) {
    case "picker": {
      const isValid =
        isDistinctOptionIds(optionIds, card.settings.options) &&
        isPickCount(card, optionIds.length);
      return isValid ? { type: "picker", optionIds } : null;
    }
    case "ranker": {
      const isValid =
        isDistinctOptionIds(optionIds, card.settings.options) &&
        optionIds.length === card.settings.options.length;
      return isValid ? { type: "ranker", optionIds } : null;
    }
    case "slider":
      return isSliderValue(value) ? { type: "slider", value } : null;
  }
};

const toCardOptions = (optionLabels: string[]): CardOption[] =>
  optionLabels.map((label) => ({
    id: generateId(),
    label: label.trim(),
  }));

export const pickSeedStatementTime = (
  seedTime: number,
  statementIndex: number,
): number => seedTime + statementIndex * 2;

export const pickSeedCardTimes = (
  seedTime: number,
  statementCount: number,
  cardCount: number,
): number[] =>
  Array.from({ length: cardCount }, (_, cardIndex) => {
    const statementsBefore = Math.floor(
      ((cardIndex + 1) * statementCount) / (cardCount + 1),
    );
    return pickSeedStatementTime(seedTime, statementsBefore) - 1;
  });

export const buildCard = (
  newCard: NewCard,
  roomId: string,
  authorId: string,
  now: number,
): Card => {
  const fields = {
    id: generateId(),
    roomId,
    text: newCard.text.trim(),
    authorId,
    isHidden: false,
    createdAt: now,
  };
  switch (newCard.type) {
    case "picker":
      return {
        ...fields,
        type: "picker",
        settings: {
          selection: newCard.selection,
          layout: newCard.layout,
          options: toCardOptions(newCard.optionLabels),
        },
      };
    case "ranker":
      return {
        ...fields,
        type: "ranker",
        settings: { options: toCardOptions(newCard.optionLabels) },
      };
    case "slider":
      return {
        ...fields,
        type: "slider",
        settings: {
          lowLabel: newCard.lowLabel.trim(),
          highLabel: newCard.highLabel.trim(),
        },
      };
  }
};

export const pickAuthorAnimal = (authorId: string): AvatarAnimal => {
  const characterSum = authorId
    .split("")
    .reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return VALID_AVATARS[characterSum % VALID_AVATARS.length];
};

export const describeCardAuthor = (
  authorId: string,
  viewerId: string | undefined,
  isHostAuthor: boolean,
): EventCardAuthor => {
  if (isHostAuthor) return { kind: "host" };
  const animal = pickAuthorAnimal(authorId);
  return authorId === viewerId
    ? { kind: "you", animal }
    : { kind: "participant", animal };
};

const countPicks = (
  answers: CardAnswer[],
  optionId: string,
): number =>
  answers.filter(
    (answer) =>
      answer.type === "picker" && answer.optionIds.includes(optionId),
  ).length;

const countRanks = (
  answers: CardAnswer[],
  optionId: string,
  optionCount: number,
): number[] => {
  const rankCounts: number[] = Array(optionCount).fill(0);
  for (const answer of answers) {
    if (answer.type !== "ranker") continue;
    const rank = answer.optionIds.indexOf(optionId);
    if (rank >= 0 && rank < optionCount) rankCounts[rank] += 1;
  }
  return rankCounts;
};

const countSliderValues = (answers: CardAnswer[]): number[] => {
  const answerCountsByValue: number[] = Array(SLIDER_VALUE_COUNT).fill(0);
  for (const answer of answers) {
    if (answer.type === "slider") answerCountsByValue[answer.value] += 1;
  }
  return answerCountsByValue;
};

export const toEventPostCard = (
  card: Card,
  author: EventCardAuthor,
  responses: CardResponse[],
): EventPostCard => {
  const fields = {
    id: card.id,
    text: card.text,
    author,
    createdAt: card.createdAt,
  };
  const answers = responses
    .filter((response) => response.itemId === card.id)
    .map((response) => response.answer);
  switch (card.type) {
    case "picker":
      return {
        ...fields,
        type: "picker",
        selection: card.settings.selection,
        layout: card.settings.layout,
        options: card.settings.options.map((option) => ({
          ...option,
          pickCount: countPicks(answers, option.id),
        })),
        responderCount: answers.length,
      };
    case "ranker":
      return {
        ...fields,
        type: "ranker",
        options: card.settings.options.map((option) => ({
          ...option,
          rankCounts: countRanks(
            answers,
            option.id,
            card.settings.options.length,
          ),
        })),
        responderCount: answers.length,
      };
    case "slider":
      return {
        ...fields,
        type: "slider",
        lowLabel: card.settings.lowLabel,
        highLabel: card.settings.highLabel,
        answerCountsByValue: countSliderValues(answers),
      };
  }
};
