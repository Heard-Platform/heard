import { useRef, useState } from "react";
import { CreatePostFrame } from "../../create-room/CreatePostFrame";
import { cleanHotTakes } from "../../create-room/create-post-utils";
import {
  getPositionAfterCard,
  getPositionAfterTopic,
  getPositionAt,
  getPreviousPosition,
  type DeckMakerPosition,
} from "../../../utils/deck-maker";
import { AddCardsStep } from "./AddCardsStep";
import { ReviewCardsStep } from "./ReviewCardsStep";
import { TopicStep } from "./TopicStep";

const DOUBLE_TAP_GUARD_MS = 500;

interface DeckMakerFlowProps {
  communityName: string;
  onClose: () => void;
  onReview: (topic: string, cardTexts: string[]) => void;
}

export function DeckMakerFlow({
  communityName,
  onClose,
  onReview,
}: DeckMakerFlowProps) {
  const [position, setPosition] = useState(getPositionAt("topic"));
  const [topic, setTopic] = useState("");
  const [cardTexts, setCardTexts] = useState<string[]>([]);
  const [hasReachedReview, setHasReachedReview] = useState(false);
  const stepShownAtRef = useRef(0);

  const writtenCardTexts = cleanHotTakes(cardTexts);
  const previousPosition = getPreviousPosition(position);

  const goTo = (nextPosition: DeckMakerPosition) => {
    stepShownAtRef.current = Date.now();
    if (nextPosition.step === "review-cards") {
      setHasReachedReview(true);
      setCardTexts(writtenCardTexts);
    }
    setPosition(nextPosition);
  };

  const isDoubleTap = () =>
    Date.now() - stepShownAtRef.current < DOUBLE_TAP_GUARD_MS;

  const handleAddCard = () => {
    if (isDoubleTap()) return;

    goTo(getPositionAfterCard(position.cardIndex));
  };

  const handleReview = () => {
    if (isDoubleTap()) return;

    onReview(topic.trim(), writtenCardTexts);
  };

  const handleBack =
    previousPosition === null
      ? undefined
      : () => goTo(previousPosition);

  return (
    <CreatePostFrame
      tone="paper"
      onBack={handleBack}
      onClose={onClose}
    >
      {position.step === "topic" && (
        <TopicStep
          topic={topic}
          onTopicChange={setTopic}
          onNext={() => goTo(getPositionAfterTopic(hasReachedReview))}
        />
      )}
      {position.step === "add-cards" && (
        <AddCardsStep
          topic={topic}
          cardTexts={cardTexts}
          cardIndex={position.cardIndex}
          communityName={communityName}
          onCardTextsChange={setCardTexts}
          onAddCard={handleAddCard}
          onSkipAhead={() => goTo(getPositionAt("review-cards"))}
        />
      )}
      {position.step === "review-cards" && (
        <ReviewCardsStep
          topic={topic}
          cardTexts={cardTexts}
          communityName={communityName}
          onCardTextsChange={setCardTexts}
          onReview={handleReview}
        />
      )}
    </CreatePostFrame>
  );
}
