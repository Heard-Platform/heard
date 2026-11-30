import { useRef, useState, type PointerEvent } from "react";
import { GripVertical } from "lucide-react";
import { LockInButton, VotingLayout } from "../shared/VotingLayout";
import type {
  EventRankerCard,
  EventRankerOption,
} from "../../../types";

const ROW_HEIGHT_IN_PIXELS = 44;
const ROW_GAP_IN_PIXELS = 8;
const ROW_PITCH_IN_PIXELS = ROW_HEIGHT_IN_PIXELS + ROW_GAP_IN_PIXELS;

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
  const orderedOptionIdsRef = useRef(orderedOptionIds);
  const [draggingOptionId, setDraggingOptionId] = useState<
    string | null
  >(null);
  const [dragOffsetInPixels, setDragOffsetInPixels] = useState(0);
  const dragStartYRef = useRef(0);

  const handleDragStart = (
    optionId: string,
    event: PointerEvent<HTMLLIElement>,
  ) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartYRef.current = event.clientY;
    setDraggingOptionId(optionId);
    setDragOffsetInPixels(0);
  };

  const handleDragMove = (event: PointerEvent<HTMLLIElement>) => {
    if (draggingOptionId === null) return;
    const offsetInPixels = event.clientY - dragStartYRef.current;
    const latestOrderedOptionIds = orderedOptionIdsRef.current;
    const currentIndex =
      latestOrderedOptionIds.indexOf(draggingOptionId);
    const targetIndex = clampIndex(
      currentIndex + Math.round(offsetInPixels / ROW_PITCH_IN_PIXELS),
      latestOrderedOptionIds.length,
    );
    const rowsMoved = targetIndex - currentIndex;
    if (rowsMoved !== 0) {
      const reorderedOptionIds = moveItem(
        latestOrderedOptionIds,
        currentIndex,
        targetIndex,
      );
      orderedOptionIdsRef.current = reorderedOptionIds;
      setOrderedOptionIds(reorderedOptionIds);
      dragStartYRef.current += rowsMoved * ROW_PITCH_IN_PIXELS;
    }
    setDragOffsetInPixels(
      offsetInPixels - rowsMoved * ROW_PITCH_IN_PIXELS,
    );
  };

  const handleDragEnd = () => {
    setDraggingOptionId(null);
    setDragOffsetInPixels(0);
  };

  const handleLockIn = () => {
    onAnswer(orderedOptionIds);
  };

  return (
    <VotingLayout
      card={card}
      cardsBehindCount={cardsBehindCount}
      actions={
        <LockInButton
          label="Lock in my ranking"
          isDisabled={false}
          onLockIn={handleLockIn}
        />
      }
    >
      <p className="secondary-text -mt-1 text-[13px] font-medium">
        Drag to order, top is your favorite
      </p>
      <ol className="-mx-1 flex min-h-0 flex-col gap-2 overflow-y-auto px-1">
        {orderedOptionIds.map((optionId, index) => (
          <RankRow
            key={optionId}
            option={findOption(card, optionId)}
            position={index + 1}
            isDragging={optionId === draggingOptionId}
            dragOffsetInPixels={dragOffsetInPixels}
            onDragStart={handleDragStart}
            onDragMove={handleDragMove}
            onDragEnd={handleDragEnd}
          />
        ))}
      </ol>
    </VotingLayout>
  );
}

interface RankRowProps {
  option: EventRankerOption;
  position: number;
  isDragging: boolean;
  dragOffsetInPixels: number;
  onDragStart: (
    optionId: string,
    event: PointerEvent<HTMLLIElement>,
  ) => void;
  onDragMove: (event: PointerEvent<HTMLLIElement>) => void;
  onDragEnd: () => void;
}

function RankRow({
  option,
  position,
  isDragging,
  dragOffsetInPixels,
  onDragStart,
  onDragMove,
  onDragEnd,
}: RankRowProps) {
  const dragClassName = isDragging
    ? "card-dragging-shadow normal-bg relative z-10 cursor-grabbing"
    : "card-track-bg cursor-grab transition-transform";
  return (
    <li
      onPointerDown={(event) => onDragStart(option.id, event)}
      onPointerMove={onDragMove}
      onPointerUp={onDragEnd}
      onPointerCancel={onDragEnd}
      style={{
        height: ROW_HEIGHT_IN_PIXELS,
        transform: isDragging
          ? `translateY(${dragOffsetInPixels}px) scale(1.02)`
          : undefined,
      }}
      className={`flex touch-none select-none items-center gap-3 rounded-xl px-3 text-[15px] font-semibold ${dragClassName}`}
    >
      <span className="secondary-text w-4 text-center font-bold tabular-nums">
        {position}
      </span>
      <span className="min-w-0 flex-1 truncate">{option.label}</span>
      <GripVertical className="secondary-text size-4" />
    </li>
  );
}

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

const clampIndex = (index: number, itemCount: number): number =>
  Math.min(Math.max(index, 0), itemCount - 1);

const moveItem = (
  items: string[],
  fromIndex: number,
  toIndex: number,
): string[] => {
  const reorderedItems = [...items];
  const [movedItem] = reorderedItems.splice(fromIndex, 1);
  reorderedItems.splice(toIndex, 0, movedItem);
  return reorderedItems;
};
