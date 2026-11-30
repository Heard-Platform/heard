import { useState } from "react";
import { AddOptionField } from "./AddOptionField";
import {
  ActionHint,
  LockInButton,
  VotingLayout,
} from "../shared/VotingLayout";
import type {
  EventPickerCard,
  EventPickerLayout,
  EventPickerOption,
} from "../../../types";

interface PickerVotingProps {
  card: EventPickerCard;
  cardsBehindCount: number;
  onAnswer: (optionIds: string[]) => void;
  onAddOption: (label: string) => void;
}

export function PickerVoting({
  card,
  cardsBehindCount,
  onAnswer,
  onAddOption,
}: PickerVotingProps) {
  const [pickedOptionIds, setPickedOptionIds] = useState<string[]>(
    [],
  );
  const isPickLimitReached =
    card.maximumPicks !== undefined &&
    pickedOptionIds.length >= card.maximumPicks;

  const handleTapOption = (optionId: string) => {
    if (card.selection === "one") {
      onAnswer([optionId]);
      return;
    }
    setPickedOptionIds(togglePick(pickedOptionIds, optionId));
  };

  const handleLockIn = () => {
    onAnswer(pickedOptionIds);
  };

  const isOptionDisabled = (optionId: string): boolean =>
    isPickLimitReached && !pickedOptionIds.includes(optionId);

  const optionButtons = card.options.map((option) => (
    <OptionButton
      key={option.id}
      option={option}
      layout={card.layout}
      isPicked={pickedOptionIds.includes(option.id)}
      isDisabled={isOptionDisabled(option.id)}
      onTap={handleTapOption}
    />
  ));

  return (
    <VotingLayout
      card={card}
      cardsBehindCount={cardsBehindCount}
      actions={
        card.selection === "one" ? (
          <ActionHint>Tap one, or add your own</ActionHint>
        ) : (
          <LockInButton
            label={describeLockIn(card, pickedOptionIds.length)}
            isDisabled={pickedOptionIds.length === 0}
            onLockIn={handleLockIn}
          />
        )
      }
    >
      {card.selection === "any" && (
        <p className="secondary-text -mt-1 text-[13px] font-medium">
          {describePickRule(card)}
        </p>
      )}
      <div
        className={`-mx-1 min-h-0 overflow-y-auto px-1 ${card.layout === "list" ? "flex flex-col gap-2" : "flex flex-wrap gap-2"}`}
      >
        {optionButtons}
      </div>
      <AddOptionField onAddOption={onAddOption} />
    </VotingLayout>
  );
}

interface OptionButtonProps {
  option: EventPickerOption;
  layout: EventPickerLayout;
  isPicked: boolean;
  isDisabled: boolean;
  onTap: (optionId: string) => void;
}

function OptionButton({
  option,
  layout,
  isPicked,
  isDisabled,
  onTap,
}: OptionButtonProps) {
  const shapeClassName =
    layout === "list"
      ? "h-[42px] shrink-0 rounded-xl px-3 text-left"
      : "h-10 rounded-full px-4";
  const pickedClassName = isPicked
    ? "selected-option"
    : "card-track-bg";

  return (
    <button
      type="button"
      disabled={isDisabled}
      aria-pressed={isPicked}
      onClick={() => onTap(option.id)}
      className={`cursor-pointer truncate text-[15px] font-semibold transition-colors disabled:cursor-default disabled:opacity-40 ${shapeClassName} ${pickedClassName}`}
    >
      {option.label}
    </button>
  );
}

const togglePick = (
  pickedOptionIds: string[],
  optionId: string,
): string[] => {
  if (pickedOptionIds.includes(optionId)) {
    return pickedOptionIds.filter(
      (pickedOptionId) => pickedOptionId !== optionId,
    );
  }
  return [...pickedOptionIds, optionId];
};

const describePickRule = (card: EventPickerCard): string =>
  card.maximumPicks === undefined
    ? "Pick as many as you like"
    : `Pick up to ${card.maximumPicks}`;

const describeLockIn = (
  card: EventPickerCard,
  pickCount: number,
): string => {
  if (pickCount === 0) return "Lock it in";
  if (card.maximumPicks === undefined) return `Lock in ${pickCount}`;
  return `Lock in ${pickCount} of ${card.maximumPicks}`;
};
