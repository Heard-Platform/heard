import { VALID_AVATARS } from "./constants.tsx";
import { generateId } from "./utils.tsx";
import type { AvatarAnimal } from "./types.tsx";
import type {
  Card,
  CardOption,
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

const toCardOptions = (optionLabels: string[]): CardOption[] =>
  optionLabels.map((label) => ({
    id: generateId(),
    label: label.trim(),
  }));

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

export const toEventPostCard = (
  card: Card,
  author: EventCardAuthor,
): EventPostCard => {
  const fields = {
    id: card.id,
    text: card.text,
    author,
    createdAt: card.createdAt,
  };
  switch (card.type) {
    case "picker":
      return {
        ...fields,
        type: "picker",
        selection: card.settings.selection,
        layout: card.settings.layout,
        options: card.settings.options.map((option) => ({
          ...option,
          pickCount: 0,
        })),
        responderCount: 0,
      };
    case "ranker":
      return {
        ...fields,
        type: "ranker",
        options: card.settings.options.map((option) => ({
          ...option,
          rankCounts: card.settings.options.map(() => 0),
        })),
        responderCount: 0,
      };
    case "slider":
      return {
        ...fields,
        type: "slider",
        lowLabel: card.settings.lowLabel,
        highLabel: card.settings.highLabel,
        answerCountsByValue: Array(SLIDER_VALUE_COUNT).fill(0),
      };
  }
};
