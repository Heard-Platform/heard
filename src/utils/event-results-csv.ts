import type {
  EventReportAudience,
  EventReportStatementOrigin,
  EventReportStatementResult,
} from "../types";
import { buildCsv, buildCsvFilename, preventFormula } from "./csv";

export const EVENT_RESULTS_COLUMN_LABEL_KEYS = [
  "columnPrompt",
  "columnStatement",
  "columnOrigin",
  "columnAgree",
  "columnSuperAgree",
  "columnDisagree",
  "columnPass",
  "columnTotalVotes",
] as const;

export const STATEMENT_ORIGIN_LABEL_KEYS = {
  prepared: "originPrepared",
  room: "originRoom",
  feed: "originFeed",
} as const satisfies Record<EventReportStatementOrigin, string>;

export const AUDIENCE_LABEL_KEYS = {
  attendees: "audienceAttendees",
  feed: "audienceFeed",
  both: "audienceBoth",
} as const satisfies Record<EventReportAudience, string>;

export interface EventResultsCsvLabels {
  columnLabels: string[];
  originLabels: Record<EventReportStatementOrigin, string>;
}

export function buildEventResultsCsv(
  statementResults: EventReportStatementResult[],
  { columnLabels, originLabels }: EventResultsCsvLabels,
): string {
  const statementRows = statementResults.map((statementResult) => [
    preventFormula(statementResult.topic),
    preventFormula(statementResult.text),
    originLabels[statementResult.origin],
    statementResult.agreeCount,
    statementResult.superAgreeCount,
    statementResult.disagreeCount,
    statementResult.passCount,
    statementResult.voteCount,
  ]);
  return buildCsv([columnLabels, ...statementRows]);
}

export function buildEventResultsFilename(
  eventName: string,
  audienceLabel: string,
): string {
  return buildCsvFilename(`${eventName} - ${audienceLabel}`);
}
