import _ from "lodash";
import { motion } from "motion/react";
import { GROW_TRANSITION, GrowingFill } from "../shared/GrowingFill";
import { cn } from "../../ui/utils";
import {
  getPickerOptionResults,
  type PickerOptionResult,
} from "../../../utils/card-results";
import type {
  EventPickerCard,
  EventCardResultsSurface,
} from "../../../types";

interface PickerResultsSizes {
  list: string;
  row: string;
  yourPickNote: string;
  cloud: string;
  cloudPillsByTier: Record<CloudTier, string>;
}

type CloudTier = "largest" | "large" | "medium" | "small";

const ROW_CLASS_NAME =
  "card-option-bg relative flex items-center gap-2 overflow-hidden font-semibold";
const LEADING_ROW_CLASS_NAME = "card-leading-text";

const SIZES_BY_SURFACE: Record<
  EventCardResultsSurface,
  PickerResultsSizes
> = {
  results: {
    list: "gap-1.5",
    row: "h-9 rounded-[10px] px-2.5 text-sm",
    yourPickNote: "text-xs",
    cloud: "gap-1.5",
    cloudPillsByTier: {
      largest: "px-4 py-2 text-xl",
      large: "px-3.5 py-1.5 text-base",
      medium: "px-3 py-1 text-sm",
      small: "px-2.5 py-1 text-xs",
    },
  },
  "display-spotlight": {
    list: "gap-[1cqw]",
    row: "h-[4.6cqw] rounded-[1cqw] px-[1.6cqw] text-[2.2cqw]",
    yourPickNote: "text-[1.4cqw]",
    cloud: "gap-[1cqw]",
    cloudPillsByTier: {
      largest: "px-[2.4cqw] py-[1cqw] text-[4cqw]",
      large: "px-[2cqw] py-[0.8cqw] text-[3cqw]",
      medium: "px-[1.6cqw] py-[0.6cqw] text-[2.2cqw]",
      small: "px-[1.3cqw] py-[0.5cqw] text-[1.6cqw]",
    },
  },
  "display-feed": {
    list: "gap-[0.5cqw]",
    row: "h-[2.4cqw] rounded-[0.6cqw] px-[0.8cqw] text-[1cqw]",
    yourPickNote: "text-[0.8cqw]",
    cloud: "gap-[0.5cqw]",
    cloudPillsByTier: {
      largest: "px-[1cqw] py-[0.45cqw] text-[1.6cqw]",
      large: "px-[0.9cqw] py-[0.35cqw] text-[1.25cqw]",
      medium: "px-[0.8cqw] py-[0.3cqw] text-[1cqw]",
      small: "px-[0.7cqw] py-[0.25cqw] text-[0.8cqw]",
    },
  },
};

interface PickerResultsProps {
  card: EventPickerCard;
  surface: EventCardResultsSurface;
  yourPickedOptionIds?: string[];
}

export function PickerResults({
  card,
  surface,
  yourPickedOptionIds,
}: PickerResultsProps) {
  const sizes = SIZES_BY_SURFACE[surface];
  const optionResults = getPickerOptionResults(card);
  const isYourPick = (optionId: string): boolean =>
    yourPickedOptionIds?.includes(optionId) ?? false;

  if (card.layout === "cloud") {
    return (
      <ResultCloud
        optionResults={optionResults}
        sizes={sizes}
        isYourPick={isYourPick}
      />
    );
  }
  if (card.layout === "list") {
    return (
      <div className={`flex flex-col ${sizes.list}`}>
        {optionResults.map((optionResult) => (
          <PickerResultRow
            key={optionResult.id}
            optionResult={optionResult}
            sizes={sizes}
            isYourPick={isYourPick(optionResult.id)}
          />
        ))}
      </div>
    );
  }
}

interface PickerResultRowProps {
  optionResult: PickerOptionResult;
  sizes: PickerResultsSizes;
  isYourPick: boolean;
}

function PickerResultRow({
  optionResult,
  sizes,
  isYourPick,
}: PickerResultRowProps) {
  const borderClassName = isYourPick
    ? "card-your-answer-border border-2"
    : "card-option-border border-2";
  const fillClassName = getResultFillClassName(
    isYourPick,
    optionResult.isLeading,
  );
  return (
    <div
      className={cn(
        ROW_CLASS_NAME,
        sizes.row,
        borderClassName,
        optionResult.isLeading && LEADING_ROW_CLASS_NAME,
      )}
    >
      <GrowingFill
        edge="left"
        sharePercent={optionResult.pickPercent}
        className={fillClassName}
      />
      <span className="relative min-w-0 flex-1 truncate">
        {optionResult.label}
      </span>
      {isYourPick && (
        <span
          className={`secondary-text-strong relative ${sizes.yourPickNote}`}
        >
          You
        </span>
      )}
      <span className="relative tabular-nums">
        {optionResult.pickPercent}%
      </span>
    </div>
  );
}

interface ResultCloudProps {
  optionResults: PickerOptionResult[];
  sizes: PickerResultsSizes;
  isYourPick: (optionId: string) => boolean;
}

function ResultCloud({
  optionResults,
  sizes,
  isYourPick,
}: ResultCloudProps) {
  const leadingPickPercent =
    _.max(
      optionResults.map((optionResult) => optionResult.pickPercent),
    ) ?? 0;
  return (
    <div className={`flex flex-wrap items-center ${sizes.cloud}`}>
      {optionResults.map((optionResult) => {
        const tier = getCloudTier(
          optionResult.pickPercent,
          leadingPickPercent,
        );
        const pickClassName = isYourPick(optionResult.id)
          ? "card-your-answer-fill card-your-answer-border border-2"
          : "card-results-fill card-option-border border-2";
        const weightClassName = optionResult.isLeading
          ? "font-extrabold"
          : "font-semibold";
        return (
          <motion.span
            key={optionResult.id}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={GROW_TRANSITION}
            className={`rounded-full leading-tight ${pickClassName} ${weightClassName} ${sizes.cloudPillsByTier[tier]}`}
          >
            {optionResult.label}
          </motion.span>
        );
      })}
    </div>
  );
}

const getCloudTier = (
  pickPercent: number,
  leadingPickPercent: number,
): CloudTier => {
  const shareOfLeader =
    leadingPickPercent === 0 ? 0 : pickPercent / leadingPickPercent;
  if (shareOfLeader >= 0.75) return "largest";
  if (shareOfLeader >= 0.45) return "large";
  if (shareOfLeader >= 0.2) return "medium";
  return "small";
};

const getResultFillClassName = (
  isYourPick: boolean,
  isLeading: boolean,
): string => {
  if (isYourPick) return "card-your-answer-fill";
  return isLeading ? "card-leading-fill" : "card-results-fill";
};
