import {
  getPickerOptionShares,
  type PickerOptionShare,
} from "../../../utils/card-results";
import type {
  EventPickerCard,
  EventCardResultsSurface,
} from "../../../types";

interface PickerOptionSharesSizes {
  list: string;
  row: string;
  yourPickNote: string;
  cloud: string;
  cloudPillsByTier: Record<CloudTier, string>;
}

type CloudTier = "largest" | "large" | "medium" | "small";

const SIZES_BY_SURFACE: Record<
  EventCardResultsSurface,
  PickerOptionSharesSizes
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

interface PickerOptionSharesProps {
  card: EventPickerCard;
  surface: EventCardResultsSurface;
  yourPickedOptionIds?: string[];
}

export function PickerOptionShares({
  card,
  surface,
  yourPickedOptionIds,
}: PickerOptionSharesProps) {
  const sizes = SIZES_BY_SURFACE[surface];
  const optionShares = getPickerOptionShares(card);
  const isYourPick = (optionId: string): boolean =>
    yourPickedOptionIds?.includes(optionId) ?? false;

  if (card.layout === "cloud") {
    return (
      <ShareCloud
        optionShares={optionShares}
        sizes={sizes}
        isYourPick={isYourPick}
      />
    );
  }
  return (
    <div className={`flex flex-col ${sizes.list}`}>
      {optionShares.map((optionShare) => (
        <ShareRow
          key={optionShare.id}
          optionShare={optionShare}
          sizes={sizes}
          isYourPick={isYourPick(optionShare.id)}
        />
      ))}
    </div>
  );
}

interface ShareRowProps {
  optionShare: PickerOptionShare;
  sizes: PickerOptionSharesSizes;
  isYourPick: boolean;
}

function ShareRow({ optionShare, sizes, isYourPick }: ShareRowProps) {
  const fillClassName = optionShare.isLeading
    ? "card-results-leading-fill"
    : "card-results-fill";
  return (
    <div
      className={`card-track-bg relative flex items-center gap-2 overflow-hidden font-semibold ${sizes.row} ${isYourPick ? "card-your-answer-outline" : ""}`}
    >
      <div
        className={`absolute inset-y-0 left-0 transition-[width] duration-700 ease-out ${fillClassName}`}
        style={{ width: `${optionShare.pickPercent}%` }}
      />
      <span className="relative min-w-0 flex-1 truncate">
        {optionShare.label}
      </span>
      {isYourPick && (
        <span
          className={`secondary-text-strong relative ${sizes.yourPickNote}`}
        >
          You
        </span>
      )}
      <span className="relative tabular-nums">
        {optionShare.pickPercent}%
      </span>
    </div>
  );
}

interface ShareCloudProps {
  optionShares: PickerOptionShare[];
  sizes: PickerOptionSharesSizes;
  isYourPick: (optionId: string) => boolean;
}

function ShareCloud({
  optionShares,
  sizes,
  isYourPick,
}: ShareCloudProps) {
  const leadingPickPercent = Math.max(
    ...optionShares.map((optionShare) => optionShare.pickPercent),
  );
  return (
    <div className={`flex flex-wrap items-center ${sizes.cloud}`}>
      {optionShares.map((optionShare) => {
        const tier = getCloudTier(
          optionShare.pickPercent,
          leadingPickPercent,
        );
        const fillClassName = optionShare.isLeading
          ? "card-results-leading-fill card-results-strong-text"
          : "card-results-fill";
        return (
          <span
            key={optionShare.id}
            className={`rounded-full font-bold leading-tight ${fillClassName} ${sizes.cloudPillsByTier[tier]} ${isYourPick(optionShare.id) ? "card-your-answer-outline" : ""}`}
          >
            {optionShare.label}
          </span>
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
