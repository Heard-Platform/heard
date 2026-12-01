import { useState } from "react";
import { SliderHistogram } from "./SliderHistogram";
import {
  SLIDER_STARTING_VALUE,
  SliderScale,
} from "./SliderScale";
import {
  ActionHint,
  LockInButton,
  VotingLayout,
} from "../shared/VotingLayout";
import {
  describeSliderRoomAnswers,
  getSliderSummary,
} from "../../../utils/card-results";
import type { EventSliderCard } from "../../../types";

interface SliderVotingProps {
  card: EventSliderCard;
  cardsBehindCount: number;
  onAnswer: (value: number) => void;
}

export function SliderVoting({
  card,
  cardsBehindCount,
  onAnswer,
}: SliderVotingProps) {
  const [value, setValue] = useState(SLIDER_STARTING_VALUE);
  const [isRevealed, setIsRevealed] = useState(false);

  const handleLockIn = () => {
    setIsRevealed(true);
    onAnswer(value);
  };

  return (
    <VotingLayout
      card={card}
      cardsBehindCount={cardsBehindCount}
      actions={
        isRevealed ? (
          <ActionHint>{describeYourAnswer(card, value)}</ActionHint>
        ) : (
          <LockInButton
            label="Lock it in"
            isDisabled={false}
            onLockIn={handleLockIn}
          />
        )
      }
    >
      <div className="flex-1" />
      {isRevealed ? (
        <SliderHistogram
          card={card}
          surface="results"
          yourValue={value}
        />
      ) : (
        <SliderScale
          value={value}
          lowLabel={card.lowLabel}
          highLabel={card.highLabel}
          ariaLabel={describeSliderScale(card)}
          onValueChange={setValue}
        />
      )}
    </VotingLayout>
  );
}

const describeSliderScale = (card: EventSliderCard): string =>
  `${card.text} 0 is ${card.lowLabel}, 10 is ${card.highLabel}`;

const describeYourAnswer = (
  card: EventSliderCard,
  value: number,
): string => {
  const roomAnswers = describeSliderRoomAnswers(
    getSliderSummary(card),
  );
  return `You said ${value} · ${roomAnswers}`;
};
