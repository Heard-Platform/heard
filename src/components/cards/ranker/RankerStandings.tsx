import {
  getRankerStandings,
  type RankerStanding,
} from "../../../utils/card-results";
import type {
  EventRankerCard,
  EventCardResultsSurface,
} from "../../../types";

interface RankerStandingsSizes {
  list: string;
  row: string;
  place: string;
  yourPlaceNote: string;
}

const SIZES_BY_SURFACE: Record<
  EventCardResultsSurface,
  RankerStandingsSizes
> = {
  results: {
    list: "gap-1.5",
    row: "h-9 gap-2.5 rounded-[10px] px-2.5 text-sm",
    place: "w-4",
    yourPlaceNote: "text-xs",
  },
  "display-spotlight": {
    list: "gap-[1cqw]",
    row: "h-[4.6cqw] gap-[1.4cqw] rounded-[1cqw] px-[1.6cqw] text-[2.2cqw]",
    place: "w-[2.4cqw]",
    yourPlaceNote: "text-[1.4cqw]",
  },
  "display-feed": {
    list: "gap-[0.5cqw]",
    row: "h-[2.4cqw] gap-[0.7cqw] rounded-[0.6cqw] px-[0.8cqw] text-[1cqw]",
    place: "w-[1cqw]",
    yourPlaceNote: "text-[0.8cqw]",
  },
};

interface RankerStandingsProps {
  card: EventRankerCard;
  surface: EventCardResultsSurface;
  yourOrderedOptionIds?: string[];
}

export function RankerStandings({
  card,
  surface,
  yourOrderedOptionIds,
}: RankerStandingsProps) {
  const sizes = SIZES_BY_SURFACE[surface];
  const standings = getRankerStandings(card);

  return (
    <ol className={`flex flex-col ${sizes.list}`}>
      {standings.map((standing, index) => (
        <StandingRow
          key={standing.id}
          standing={standing}
          place={index + 1}
          yourPlace={getYourPlace(standing.id, yourOrderedOptionIds)}
          sizes={sizes}
        />
      ))}
    </ol>
  );
}

interface StandingRowProps {
  standing: RankerStanding;
  place: number;
  yourPlace?: number;
  sizes: RankerStandingsSizes;
}

function StandingRow({
  standing,
  place,
  yourPlace,
  sizes,
}: StandingRowProps) {
  const fillClassName =
    place === 1 && standing.scorePercent > 0
      ? "card-results-leading-fill"
      : "card-results-fill";
  return (
    <li
      className={`card-track-bg relative flex items-center overflow-hidden font-semibold ${sizes.row}`}
    >
      <div
        className={`absolute inset-y-0 left-0 transition-[width] duration-700 ease-out ${fillClassName}`}
        style={{ width: `${standing.scorePercent}%` }}
      />
      <span
        className={`relative text-center font-extrabold tabular-nums ${sizes.place}`}
      >
        {place}
      </span>
      <span className="relative min-w-0 flex-1 truncate">
        {standing.label}
      </span>
      {yourPlace !== undefined && (
        <span
          className={`secondary-text-strong relative ${sizes.yourPlaceNote}`}
        >
          You: #{yourPlace}
        </span>
      )}
    </li>
  );
}

const getYourPlace = (
  optionId: string,
  yourOrderedOptionIds?: string[],
): number | undefined => {
  if (!yourOrderedOptionIds) return undefined;
  const yourIndex = yourOrderedOptionIds.indexOf(optionId);
  if (yourIndex === -1) return undefined;
  return yourIndex + 1;
};
