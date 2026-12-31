import { describe, expect, it } from "vitest";
import {
  LENGTH_PRESETS_IN_MINUTES,
  getLengthLabelKey,
  getLengthInMinutes,
  hasEndDatePassed,
} from "./end-date";
import { ONE_HOUR_MS } from "./time";

const NOW = Date.UTC(2027, 0, 4, 12);

describe("getLengthInMinutes", () => {
  it("counts the minutes until a chosen date", () => {
    expect(
      getLengthInMinutes(
        { type: "date", endTime: NOW + 2 * ONE_HOUR_MS },
        NOW,
      ),
    ).toBe(120);
  });

  it("is never less than a minute", () => {
    expect(
      getLengthInMinutes(
        { type: "date", endTime: NOW - ONE_HOUR_MS },
        NOW,
      ),
    ).toBe(1);
  });
});

describe("hasEndDatePassed", () => {
  it("is true once a chosen date has passed", () => {
    const endDate = { type: "date" as const, endTime: NOW };
    expect(hasEndDatePassed(endDate, NOW - 1)).toBe(false);
    expect(hasEndDatePassed(endDate, NOW)).toBe(true);
  });
});

describe("getLengthLabelKey", () => {
  it("labels every preset in its largest unit", () => {
    expect(LENGTH_PRESETS_IN_MINUTES.map(getLengthLabelKey)).toEqual([
      { key: "lengthInMinutes", count: 10 },
      { key: "lengthInHours", count: 1 },
      { key: "lengthInHours", count: 12 },
      { key: "lengthInDays", count: 1 },
      { key: "lengthInDays", count: 3 },
      { key: "lengthInDays", count: 7 },
    ]);
  });
});
