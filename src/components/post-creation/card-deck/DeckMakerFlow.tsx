import { useRef, useState } from "react";
import { CreatePostFrame } from "../../create-room/CreatePostFrame";
import { cleanHotTakes } from "../../create-room/create-post-utils";
import {
  getPositionAfterCard,
  getPositionAt,
  getPreviousPosition,
  type DeckMakerPosition,
} from "../../../utils/deck-maker";
import { AddCardsStep } from "./AddCardsStep";
import { TopicStep } from "./TopicStep";

const DOUBLE_TAP_GUARD_MS = 500;

interface DeckMakerFlowProps {
  onClose: () => void;
  onReview: (topic: string, cardTexts: string[]) => void;
}

export function DeckMakerFlow({
  onClose,
  onReview,
}: DeckMakerFlowProps) {
  const [position, setPosition] = useState(getPositionAt("topic"));
  const [topic, setTopic] = useState("");
  const [cardTexts, setCardTexts] = useState<string[]>([]);
  const stepShownAtRef = useRef(0);

  const previousPosition = getPreviousPosition(position);

  const goTo = (nextPosition: DeckMakerPosition) => {
    stepShownAtRef.current = Date.now();
    setPosition(nextPosition);
  };

  const isDoubleTap = () =>
    Date.now() - stepShownAtRef.current < DOUBLE_TAP_GUARD_MS;

  const handleReview = () => {
    onReview(topic.trim(), cleanHotTakes(cardTexts));
  };

  const handleAddCard = () => {
    if (isDoubleTap()) return;

    const nextPosition = getPositionAfterCard(position.cardIndex);
    if (nextPosition === null) handleReview();
    else goTo(nextPosition);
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
          onNext={() => goTo(getPositionAt("add-cards"))}
        />
      )}
      {position.step === "add-cards" && (
        <AddCardsStep
          topic={topic}
          cardTexts={cardTexts}
          cardIndex={position.cardIndex}
          onCardTextsChange={setCardTexts}
          onAddCard={handleAddCard}
          onSkipAhead={handleReview}
        />
      )}
    </CreatePostFrame>
  );
}
