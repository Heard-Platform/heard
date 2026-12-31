import {
  MINUTES_PER_DAY,
  MINUTES_PER_HOUR,
  ONE_MINUTE_MS,
  ONE_WEEK_MIN,
} from "./time";

export type EndDate =
  | { type: "length"; lengthInMinutes: number }
  | { type: "date"; endTime: number };

export const LENGTH_PRESETS_IN_MINUTES = [
  10,
  MINUTES_PER_HOUR,
  12 * MINUTES_PER_HOUR,
  MINUTES_PER_DAY,
  3 * MINUTES_PER_DAY,
  ONE_WEEK_MIN,
];

export const DEFAULT_END_DATE: EndDate = {
  type: "length",
  lengthInMinutes: ONE_WEEK_MIN,
};

export const getLengthInMinutes = (
  endDate: EndDate,
  currentTime: number,
): number => {
  switch (endDate.type) {
    case "length":
      return endDate.lengthInMinutes;
    case "date":
      return Math.max(
        1,
        Math.round((endDate.endTime - currentTime) / ONE_MINUTE_MS),
      );
  }
};

export const hasEndDatePassed = (
  endDate: EndDate,
  currentTime: number,
): boolean =>
  endDate.type === "date" && endDate.endTime <= currentTime;

export const getLengthLabelKey = (lengthInMinutes: number) => {
  if (lengthInMinutes >= MINUTES_PER_DAY)
    return {
      key: "lengthInDays",
      count: lengthInMinutes / MINUTES_PER_DAY,
    };
  if (lengthInMinutes >= MINUTES_PER_HOUR)
    return {
      key: "lengthInHours",
      count: lengthInMinutes / MINUTES_PER_HOUR,
    };
  return { key: "lengthInMinutes", count: lengthInMinutes };
};
