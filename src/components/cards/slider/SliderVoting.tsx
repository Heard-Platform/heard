import { useState } from "react";
import { SliderHistogram } from "./SliderHistogram";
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

const STARTING_VALUE = 5;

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
  const [value, setValue] = useState(STARTING_VALUE);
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
        <>
          <p className="card-primary-text text-center text-5xl font-extrabold tabular-nums">
            {value}
          </p>
          <input
            type="range"
            min={0}
            max={10}
            step={1}
            value={value}
            aria-label={describeSliderScale(card)}
            onChange={(event) => setValue(Number(event.target.value))}
            className="card-slider-accent h-8 w-full cursor-pointer"
          />
          <div className="secondary-text-strong flex justify-between text-xs font-semibold">
            <span>0 · {card.lowLabel}</span>
            <span>10 · {card.highLabel}</span>
          </div>
        </>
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
