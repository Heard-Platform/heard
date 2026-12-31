import { describe, expect, it } from "vitest";
import type { EventReportStatementResult } from "../types";
import {
  buildEventResultsCsv,
  buildEventResultsFilename,
} from "./event-results-csv";

const LABELS = {
  columnLabels: ["Prompt", "Statement", "Added by"],
  originLabels: {
    prepared: "Prepared",
    room: "The room",
    feed: "The feed",
  },
};

const statementResult = (
  overrides: Partial<EventReportStatementResult> = {},
): EventReportStatementResult => ({
  statementId: "statement-1",
  topic: "Campus life",
  text: "We need more discussion",
  origin: "prepared",
  agreeCount: 12,
  superAgreeCount: 3,
  disagreeCount: 4,
  passCount: 2,
  voteCount: 18,
  ...overrides,
});

const buildRows = (statementResults: EventReportStatementResult[]) =>
  buildEventResultsCsv(statementResults, LABELS)
    .replace("\uFEFF", "")
    .split("\n");

describe("buildEventResultsCsv", () => {
  it("lists the columns, then each statement's totals", () => {
    const rows = buildRows([
      statementResult(),
      statementResult({ origin: "room" }),
      statementResult({ origin: "feed" }),
    ]);
    expect(rows).toEqual([
      "Prompt,Statement,Added by",
      "Campus life,We need more discussion,Prepared,12,3,4,2,18",
      "Campus life,We need more discussion,The room,12,3,4,2,18",
      "Campus life,We need more discussion,The feed,12,3,4,2,18",
    ]);
  });

  it("keeps prompts and statements from running as formulas", () => {
    const [, statementRow] = buildRows([
      statementResult({ topic: "=1+1", text: "@SUM(A1)" }),
    ]);
    expect(statementRow).toBe(
      "'=1+1,'@SUM(A1),Prepared,12,3,4,2,18",
    );
  });
});

describe("buildEventResultsFilename", () => {
  it("names the event and the audience", () => {
    expect(
      buildEventResultsFilename("Campus dialogue", "In the room"),
    ).toBe("Campus dialogue - In the room.csv");
  });
});
