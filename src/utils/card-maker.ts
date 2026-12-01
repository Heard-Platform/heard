import _ from "lodash";
import type {
  EventCardType,
  EventPickerLayout,
  EventPickerSelection,
  NewEventCard,
} from "../types";

export const MINIMUM_MAKER_OPTIONS = 2;
export const MAXIMUM_MAKER_OPTIONS = 6;
export const MAXIMUM_OPTION_LENGTH = 40;
export const MAXIMUM_SLIDER_LABEL_LENGTH = 24;

const STATEMENT_MAX_LENGTH = 250;
const CARD_QUESTION_MAX_LENGTH = 140;

export const QUESTION_MAX_LENGTH_BY_TYPE: Record<
  EventCardType,
  number
> = {
  statement: STATEMENT_MAX_LENGTH,
  picker: CARD_QUESTION_MAX_LENGTH,
  slider: CARD_QUESTION_MAX_LENGTH,
  ranker: CARD_QUESTION_MAX_LENGTH,
};

const STATEMENT_PLACEHOLDER_KEYS = [
  "statementPlaceholder1",
  "statementPlaceholder2",
  "statementPlaceholder3",
  "statementPlaceholder4",
  "statementPlaceholder5",
  "statementPlaceholder6",
  "statementPlaceholder7",
  "statementPlaceholder8",
  "statementPlaceholder9",
  "statementPlaceholder10",
] as const;

const PICKER_PLACEHOLDER_KEYS = [
  "pickerPlaceholder1",
  "pickerPlaceholder2",
  "pickerPlaceholder3",
  "pickerPlaceholder4",
  "pickerPlaceholder5",
] as const;

const SLIDER_PLACEHOLDER_KEYS = [
  "sliderPlaceholder1",
  "sliderPlaceholder2",
  "sliderPlaceholder3",
  "sliderPlaceholder4",
  "sliderPlaceholder5",
] as const;

const RANKER_PLACEHOLDER_KEYS = [
  "rankerPlaceholder1",
  "rankerPlaceholder2",
  "rankerPlaceholder3",
  "rankerPlaceholder4",
  "rankerPlaceholder5",
] as const;

export interface QuestionPlaceholderKeys {
  statement: (typeof STATEMENT_PLACEHOLDER_KEYS)[number];
  picker: (typeof PICKER_PLACEHOLDER_KEYS)[number];
  slider: (typeof SLIDER_PLACEHOLDER_KEYS)[number];
  ranker: (typeof RANKER_PLACEHOLDER_KEYS)[number];
}

const pickRandomKey = <Key extends string>(keys: readonly Key[]): Key =>
  keys[_.random(keys.length - 1)];

export const pickQuestionPlaceholderKeys =
  (): QuestionPlaceholderKeys => ({
    statement: pickRandomKey(STATEMENT_PLACEHOLDER_KEYS),
    picker: pickRandomKey(PICKER_PLACEHOLDER_KEYS),
    slider: pickRandomKey(SLIDER_PLACEHOLDER_KEYS),
    ranker: pickRandomKey(RANKER_PLACEHOLDER_KEYS),
  });

export interface MakerOption {
  id: string;
  label: string;
}

export interface CardDraft {
  type: EventCardType;
  text: string;
  selection: EventPickerSelection;
  layout: EventPickerLayout;
  options: MakerOption[];
  lowLabel: string;
  highLabel: string;
}

export interface SliderLabels {
  lowLabel: string;
  highLabel: string;
}

export type CardDraftProblem =
  | "missing-question"
  | "question-too-long"
  | "too-few-options"
  | "missing-slider-label";

export const createMakerOption = (
  label: string,
): MakerOption => ({
  id: _.uniqueId("maker-option-"),
  label,
});

export const createEmptyCardDraft = (
  defaultSliderLabels: SliderLabels,
): CardDraft => ({
  type: "statement",
  text: "",
  selection: "one",
  layout: "list",
  options: _.times(MINIMUM_MAKER_OPTIONS, () =>
    createMakerOption(""),
  ),
  lowLabel: defaultSliderLabels.lowLabel,
  highLabel: defaultSliderLabels.highLabel,
});

export const hasOptions = (type: EventCardType): boolean =>
  type === "picker" || type === "ranker";

const getFilledOptionLabels = (options: MakerOption[]): string[] =>
  options
    .map((option) => option.label.trim())
    .filter((label) => label !== "");

export const findCardDraftProblem = (
  draft: CardDraft,
): CardDraftProblem | null => {
  const question = draft.text.trim();
  if (question === "") return "missing-question";
  if (question.length > QUESTION_MAX_LENGTH_BY_TYPE[draft.type])
    return "question-too-long";
  const hasTooFewOptions =
    getFilledOptionLabels(draft.options).length <
    MINIMUM_MAKER_OPTIONS;
  if (hasOptions(draft.type) && hasTooFewOptions)
    return "too-few-options";
  const isMissingSliderLabel =
    draft.lowLabel.trim() === "" || draft.highLabel.trim() === "";
  if (draft.type === "slider" && isMissingSliderLabel)
    return "missing-slider-label";
  return null;
};

export type CardDraftProblemMessageKey =
  | "questionTooLong"
  | "tooFewOptions"
  | "missingSliderLabel";

export const getCardDraftProblemMessageKey = (
  problem: CardDraftProblem | null,
): CardDraftProblemMessageKey | null => {
  if (problem === "question-too-long") return "questionTooLong";
  if (problem === "too-few-options") return "tooFewOptions";
  if (problem === "missing-slider-label") return "missingSliderLabel";
  if (problem === "missing-question") return null;
  if (problem === null) return null;
  throw new Error(`Unknown card draft problem ${problem}`);
};

export const buildNewEventCard = (draft: CardDraft): NewEventCard => {
  const text = draft.text.trim();
  if (draft.type === "statement") return { type: "statement", text };
  if (draft.type === "picker")
    return {
      type: "picker",
      text,
      selection: draft.selection,
      layout: draft.layout,
      optionLabels: getFilledOptionLabels(draft.options),
    };
  if (draft.type === "ranker")
    return {
      type: "ranker",
      text,
      optionLabels: getFilledOptionLabels(draft.options),
    };
  if (draft.type === "slider")
    return {
      type: "slider",
      text,
      lowLabel: draft.lowLabel.trim(),
      highLabel: draft.highLabel.trim(),
    };
  throw new Error(`Unknown card type ${draft.type}`);
};
