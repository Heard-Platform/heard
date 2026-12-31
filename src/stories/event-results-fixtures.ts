import type { EventReportStatementResult } from "../types";

export const PRICING_SESSION_STATEMENT_RESULTS: EventReportStatementResult[] =
  [
    {
      statementId: "s1a",
      topic: "What's your agency's main billing model?",
      text: "Most of our accounts are on a mix of billing models.",
      origin: "prepared",
      agreeCount: 39,
      superAgreeCount: 6,
      disagreeCount: 17,
      passCount: 5,
      voteCount: 61,
    },
    {
      statementId: "s1c",
      topic: "What's your agency's main billing model?",
      text: 'We bill differently in every country, so "one model" is a myth.',
      origin: "room",
      agreeCount: 35,
      superAgreeCount: 9,
      disagreeCount: 11,
      passCount: 4,
      voteCount: 50,
    },
    {
      statementId: "s2d",
      topic: "What's the biggest headache hourly billing causes you?",
      text: "Clients only ever ask about the hours.",
      origin: "feed",
      agreeCount: 8,
      superAgreeCount: 1,
      disagreeCount: 3,
      passCount: 1,
      voteCount: 12,
    },
  ];
