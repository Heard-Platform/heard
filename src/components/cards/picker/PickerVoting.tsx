import { useState } from "react";
import { useTranslation } from "react-i18next";
import { AddOptionField } from "./AddOptionField";
import { GrowingFill } from "../shared/GrowingFill";
import {
  ActionHint,
  LockInButton,
  VotingLayout,
} from "../shared/VotingLayout";
import {
  describePickerResponders,
  describePickerYourPicks,
  getPickerOptionResults,
  type PickerOptionResult,
} from "../../../utils/card-results";
import type {
  EventPickerCard,
  EventPickerLayout,
} from "../../../types";

const OPTIONS_CLASSES_BY_LAYOUT: Record<
  EventPickerLayout,
  string
> = {
  list: "flex flex-col gap-2",
  cloud: "flex flex-wrap gap-2",
};

const OPTION_SHAPE_CLASSES_BY_LAYOUT: Record<
  EventPickerLayout,
  string
> = {
  list: "flex h-[42px] shrink-0 rounded-xl px-3 text-left",
  cloud: "inline-flex h-10 rounded-full px-4",
};

interface PickerVotingProps {
  card: EventPickerCard;
  cardsBehindCount: number;
  onAnswer: (optionIds: string[]) => void;
  onAddOption?: (label: string) => void;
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
  const [isRevealed, setIsRevealed] = useState(false);
  const optionResults = getPickerOptionResults(card);
  const isPickLimitReached =
    card.maximumPicks !== undefined &&
    pickedOptionIds.length >= card.maximumPicks;

  const submitPicks = (optionIds: string[]) => {
    setPickedOptionIds(optionIds);
    setIsRevealed(true);
    onAnswer(optionIds);
  };

  const handleTapOption = (optionId: string) => {
    if (card.selection === "one") {
      submitPicks([optionId]);
      return;
    }
    setPickedOptionIds(togglePick(pickedOptionIds, optionId));
  };

  const handleLockIn = () => {
    submitPicks(pickedOptionIds);
  };

  const isOptionDisabled = (optionId: string): boolean =>
    isPickLimitReached && !pickedOptionIds.includes(optionId);

  return (
    <VotingLayout
      card={card}
      cardsBehindCount={cardsBehindCount}
      actions={
        <PickerActions
          card={card}
          pickedOptionIds={pickedOptionIds}
          isRevealed={isRevealed}
          canAddOption={onAddOption !== undefined}
          onLockIn={handleLockIn}
        />
      }
    >
      {card.selection === "any" && (
        <p className="secondary-text -mt-1 text-[13px] font-medium">
          {describePickRule(card)}
        </p>
      )}
      <div
        className={`-mx-1 min-h-0 overflow-y-auto px-1 ${OPTIONS_CLASSES_BY_LAYOUT[card.layout]}`}
      >
        {optionResults.map((optionResult) => (
          <OptionButton
            key={optionResult.id}
            optionResult={optionResult}
            layout={card.layout}
            isPicked={pickedOptionIds.includes(optionResult.id)}
            isRevealed={isRevealed}
            isDisabled={isOptionDisabled(optionResult.id)}
            onTap={handleTapOption}
          />
        ))}
      </div>
      {!isRevealed && onAddOption && (
        <AddOptionField onAddOption={onAddOption} />
      )}
    </VotingLayout>
  );
}

interface PickerActionsProps {
  card: EventPickerCard;
  pickedOptionIds: string[];
  isRevealed: boolean;
  canAddOption: boolean;
  onLockIn: () => void;
}

function PickerActions({
  card,
  pickedOptionIds,
  isRevealed,
  canAddOption,
  onLockIn,
}: PickerActionsProps) {
  const { t } = useTranslation(["pickerCard"]);
  if (isRevealed) {
    return (
      <ActionHint>
        {describeYourAnswer(card, pickedOptionIds)}
      </ActionHint>
    );
  }
  if (card.selection === "one") {
    return (
      <ActionHint>
        {canAddOption ? t("tapOneOrAddYourOwn") : t("tapOne")}
      </ActionHint>
    );
  }
  if (card.selection === "any") {
    return (
      <LockInButton
        label={describeLockIn(card, pickedOptionIds.length)}
        isDisabled={pickedOptionIds.length === 0}
        onLockIn={onLockIn}
      />
    );
  }
}

interface OptionButtonProps {
  optionResult: PickerOptionResult;
  layout: EventPickerLayout;
  isPicked: boolean;
  isRevealed: boolean;
  isDisabled: boolean;
  onTap: (optionId: string) => void;
}

function OptionButton({
  optionResult,
  layout,
  isPicked,
  isRevealed,
  isDisabled,
  onTap,
}: OptionButtonProps) {
  const shapeClassName = OPTION_SHAPE_CLASSES_BY_LAYOUT[layout];
  const borderClassName = isPicked
    ? "card-your-answer-border"
    : "card-option-border";
  const dimClassName = isDisabled && !isRevealed ? "opacity-40" : "";
  const fillClassName = isPicked
    ? "card-your-answer-fill"
    : "card-results-fill";

  return (
    <button
      type="button"
      disabled={isDisabled || isRevealed}
      aria-pressed={isPicked}
      onClick={() => onTap(optionResult.id)}
      className={`card-option-bg relative cursor-pointer items-center gap-2 overflow-hidden border-2 text-[15px] font-semibold transition-colors disabled:cursor-default ${shapeClassName} ${borderClassName} ${dimClassName}`}
    >
      {isRevealed && (
        <GrowingFill
          edge="left"
          sharePercent={optionResult.pickPercent}
          className={fillClassName}
        />
      )}
      <span className="relative min-w-0 flex-1 truncate">
        {optionResult.label}
      </span>
      {isRevealed && (
        <span className="relative tabular-nums">
          {optionResult.pickPercent}%
        </span>
      )}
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

const describeYourAnswer = (
  card: EventPickerCard,
  pickedOptionIds: string[],
): string => {
  const responders = describePickerResponders(card);
  const yourPicks = describePickerYourPicks(card, pickedOptionIds);
  return yourPicks ? `${yourPicks} · ${responders}` : responders;
};
