import { useState } from "react";
import { Reorder } from "motion/react";
import { GripVertical } from "lucide-react";
import { GrowingFill } from "../shared/GrowingFill";
import {
  ActionHint,
  LockInButton,
  VotingLayout,
} from "../shared/VotingLayout";
import {
  describeRankerResponders,
  getRankerStandings,
  type RankerStanding,
} from "../../../utils/card-results";
import type {
  EventRankerCard,
  EventRankerOption,
} from "../../../types";

const DRAGGING_SCALE = 1.03;

interface RankerVotingProps {
  card: EventRankerCard;
  cardsBehindCount: number;
  onAnswer: (optionIds: string[]) => void;
}

export function RankerVoting({
  card,
  cardsBehindCount,
  onAnswer,
}: RankerVotingProps) {
  const [orderedOptionIds, setOrderedOptionIds] = useState(() =>
    card.options.map((option) => option.id),
  );
  const [isRevealed, setIsRevealed] = useState(false);
  const roomStandings = getRankerStandings(card);

  const handleLockIn = () => {
    setIsRevealed(true);
    onAnswer(orderedOptionIds);
  };

  return (
    <VotingLayout
      card={card}
      cardsBehindCount={cardsBehindCount}
      actions={
        isRevealed ? (
          <ActionHint>{describeRankerResponders(card)}</ActionHint>
        ) : (
          <LockInButton
            label="Lock in my ranking"
            isDisabled={false}
            onLockIn={handleLockIn}
          />
        )
      }
    >
      <p className="secondary-text -mt-1 text-[13px] font-medium">
        Drag to order, top is your favorite
      </p>
      <Reorder.Group
        axis="y"
        values={orderedOptionIds}
        onReorder={setOrderedOptionIds}
        layoutScroll
        className="-mx-1 flex min-h-0 flex-col gap-2 overflow-y-auto px-1 py-1"
      >
        {orderedOptionIds.map((optionId, index) => (
          <RankRow
            key={optionId}
            option={findOption(card, optionId)}
            position={index + 1}
            roomScorePercent={findRoomScorePercent(
              roomStandings,
              optionId,
            )}
            isRevealed={isRevealed}
          />
        ))}
      </Reorder.Group>
    </VotingLayout>
  );
}

interface RankRowProps {
  option: EventRankerOption;
  position: number;
  roomScorePercent: number;
  isRevealed: boolean;
}

function RankRow({
  option,
  position,
  roomScorePercent,
  isRevealed,
}: RankRowProps) {
  const [isDragging, setIsDragging] = useState(false);
  const cursorClassName = isRevealed
    ? "cursor-default"
    : "cursor-grab active:cursor-grabbing";
  const draggingClassName = isDragging
    ? "card-dragging-shadow card-your-answer-border"
    : "card-option-border";

  const handleDragStart = () => {
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  return (
    <Reorder.Item
      value={option.id}
      drag={isRevealed ? false : "y"}
      whileDrag={{ scale: DRAGGING_SCALE, zIndex: 10 }}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`card-option-bg relative flex h-11 shrink-0 touch-none select-none items-center gap-3 overflow-hidden rounded-xl border-2 px-3 text-[15px] font-semibold ${cursorClassName} ${draggingClassName}`}
    >
      {isRevealed && (
        <GrowingFill
          edge="left"
          sharePercent={roomScorePercent}
          className="card-results-fill"
        />
      )}
      <span className="secondary-text relative w-4 text-center font-bold tabular-nums">
        {position}
      </span>
      <span className="relative min-w-0 flex-1 truncate">
        {option.label}
      </span>
      {!isRevealed && (
        <GripVertical className="secondary-text size-4" />
      )}
    </Reorder.Item>
  );
}

const findRoomScorePercent = (
  roomStandings: RankerStanding[],
  optionId: string,
): number => {
  const roomStanding = roomStandings.find(
    (standing) => standing.id === optionId,
  );
  if (!roomStanding)
    throw new Error(`No ranker standing ${optionId}`);
  return roomStanding.scorePercent;
};

const findOption = (
  card: EventRankerCard,
  optionId: string,
): EventRankerOption => {
  const option = card.options.find(
    (candidate) => candidate.id === optionId,
  );
  if (!option) throw new Error(`No ranker option ${optionId}`);
  return option;
};
