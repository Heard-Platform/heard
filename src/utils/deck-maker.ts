import { HELPER_PROMPTS } from "./card-prompts";

type DeckMakerStep =
  | "topic"
  | "add-cards"
  | "review-cards"
  | "preview";

export interface DeckMakerPosition {
  step: DeckMakerStep;
  cardIndex: number;
}

export const PROGRESS_STEP_COUNT = 3;

export const getPositionAt = (
  step: DeckMakerStep,
): DeckMakerPosition => ({ step, cardIndex: 0 });

export const getPositionAfterTopic = (
  hasReachedReview: boolean,
): DeckMakerPosition =>
  getPositionAt(hasReachedReview ? "review-cards" : "add-cards");

export const getPositionAfterCard = (
  cardIndex: number,
): DeckMakerPosition => {
  const isLastPrompt = cardIndex >= HELPER_PROMPTS.length - 1;
  if (isLastPrompt) return getPositionAt("review-cards");
  return { step: "add-cards", cardIndex: cardIndex + 1 };
};

export const getPreviousPosition = ({
  step,
  cardIndex,
}: DeckMakerPosition): DeckMakerPosition | null => {
  if (step === "topic") return null;
  if (step === "add-cards") {
    if (cardIndex === 0) return getPositionAt("topic");
    return { step: "add-cards", cardIndex: cardIndex - 1 };
  }
  if (step === "review-cards") return getPositionAt("topic");
  if (step === "preview") return getPositionAt("review-cards");
  throw new Error(`Unknown deck maker step ${step}`);
};

export const getProgressStepNumber = (step: DeckMakerStep): number => {
  if (step === "topic") return 1;
  if (step === "add-cards") return 2;
  if (step === "review-cards") return 2;
  if (step === "preview") return 3;
  throw new Error(`Unknown deck maker step ${step}`);
};
