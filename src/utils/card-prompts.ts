import _ from "lodash";

export const HELPER_PROMPTS = [
  "answer",
  "disagree",
  "unsaid",
] as const;

export type HelperPrompt = (typeof HELPER_PROMPTS)[number];

export const OPENER_KEYS = [
  "opener1",
  "opener2",
  "opener3",
  "opener4",
  "opener5",
  "opener6",
  "opener7",
  "opener8",
  "opener9",
  "opener10",
] as const;

export type OpenerKey = (typeof OPENER_KEYS)[number];

export type OpenerKeysByPrompt = Record<HelperPrompt, OpenerKey[]>;

const OPENERS_SHOWN_PER_PROMPT = 3;

const pickOpenerKeys = (): OpenerKey[] =>
  _.sampleSize(OPENER_KEYS, OPENERS_SHOWN_PER_PROMPT);

export const pickOpenerKeysByPrompt = (): OpenerKeysByPrompt => ({
  answer: pickOpenerKeys(),
  disagree: pickOpenerKeys(),
  unsaid: pickOpenerKeys(),
});

export const getHelperPrompt = (
  cardIndex: number,
): HelperPrompt | null => HELPER_PROMPTS[cardIndex] ?? null;

export const getOpenerChipLabel = (opener: string): string =>
  `${opener.replace(/,$/, "")}…`;

export const startCardWithOpener = (opener: string): string =>
  `${opener} `;

export const setCardTextAt = (
  cardTexts: string[],
  cardIndex: number,
  cardText: string,
): string[] => {
  const updatedCardTexts = [...cardTexts];
  updatedCardTexts[cardIndex] = cardText;
  return updatedCardTexts;
};
