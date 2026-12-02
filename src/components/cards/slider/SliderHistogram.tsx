import { motion } from "motion/react";
import { GROW_TRANSITION } from "../shared/GrowingFill";
import {
  SLIDER_VALUES,
  formatSliderAverage,
  getSliderSummary,
} from "../../../utils/card-results";
import type {
  EventCardResultsSurface,
  EventSliderCard,
} from "../../../types";

interface SliderHistogramSizes {
  histogram: string;
  barGap: string;
  bar: string;
  valueLabel: string;
  scaleLabels: string;
  averageMarker: string;
  averageLabel: string;
}

const SIZES_BY_SURFACE: Record<
  EventCardResultsSurface,
  SliderHistogramSizes
> = {
  results: {
    histogram: "mt-4 h-20",
    barGap: "gap-1",
    bar: "rounded-t",
    valueLabel: "text-[11px]",
    scaleLabels: "text-xs",
    averageMarker: "w-0.5",
    averageLabel: "text-[11px] -top-4",
  },
  "display-spotlight": {
    histogram: "mt-[2.6cqw] h-[14cqw]",
    barGap: "gap-[0.8cqw]",
    bar: "rounded-t-[0.6cqw]",
    valueLabel: "text-[1.6cqw]",
    scaleLabels: "text-[1.5cqw]",
    averageMarker: "w-[0.3cqw]",
    averageLabel: "text-[1.5cqw] -top-[2.4cqw]",
  },
  "display-feed": {
    histogram: "mt-[1.4cqw] h-[5cqw]",
    barGap: "gap-[0.3cqw]",
    bar: "rounded-t-[0.25cqw]",
    valueLabel: "text-[0.75cqw]",
    scaleLabels: "text-[0.85cqw]",
    averageMarker: "w-[0.15cqw]",
    averageLabel: "text-[0.8cqw] -top-[1.3cqw]",
  },
};

interface SliderHistogramProps {
  card: EventSliderCard;
  surface: EventCardResultsSurface;
  yourValue?: number;
}

export function SliderHistogram({
  card,
  surface,
  yourValue,
}: SliderHistogramProps) {
  const sizes = SIZES_BY_SURFACE[surface];
  const summary = getSliderSummary(card);
  const roundedAverage = formatSliderAverage(summary);
  const barHeightPercentByValue = card.answerCountsByValue.map(
    (count) => toHeightPercent(count, summary.highestCount),
  );
  const getBarClassName = (value: number): string => {
    if (value === yourValue) return "card-primary-bg";
    const count = card.answerCountsByValue[value];
    return count > 0 && count === summary.highestCount
      ? "card-leading-bar"
      : "card-neutral-fill";
  };
  const averagePositionPercent =
    ((summary.averageValue + 0.5) / SLIDER_VALUES.length) * 100;

  return (
    <div className="flex flex-col gap-1">
      <div
        className={`relative flex items-end ${sizes.histogram} ${sizes.barGap}`}
      >
        {SLIDER_VALUES.map((value) => (
          <motion.div
            key={value}
            className={`flex-1 ${sizes.bar} ${getBarClassName(value)}`}
            initial={{ height: 0 }}
            animate={{ height: `${barHeightPercentByValue[value]}%` }}
            transition={GROW_TRANSITION}
          />
        ))}
        {summary.answerCount > 0 && (
          <div
            className={`card-average-marker-bg absolute inset-y-0 -translate-x-1/2 ${sizes.averageMarker}`}
            style={{ left: `${averagePositionPercent}%` }}
          >
            <span
              className={`dark-text absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-bold ${sizes.averageLabel}`}
            >
              avg {roundedAverage}
            </span>
          </div>
        )}
      </div>
      <div className={`flex ${sizes.barGap}`}>
        {SLIDER_VALUES.map((value) => (
          <span
            key={value}
            className={`flex-1 text-center tabular-nums ${sizes.valueLabel} ${value === yourValue ? "card-primary-text font-extrabold" : "secondary-text font-medium"}`}
          >
            {value}
          </span>
        ))}
      </div>
      <div
        className={`secondary-text flex justify-between font-semibold ${sizes.scaleLabels}`}
      >
        <span>{card.lowLabel}</span>
        <span>{card.highLabel}</span>
      </div>
    </div>
  );
}

const MINIMUM_BAR_HEIGHT_PERCENT = 3;

const toHeightPercent = (
  count: number,
  highestCount: number,
): number =>
  highestCount === 0
    ? MINIMUM_BAR_HEIGHT_PERCENT
    : Math.max(
        (count / highestCount) * 100,
        MINIMUM_BAR_HEIGHT_PERCENT,
      );
