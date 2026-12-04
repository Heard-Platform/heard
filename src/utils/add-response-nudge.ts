import type { Statement, VoteType } from "../types";

export const REPEAT_NUDGE_CHANCE = 1 / 3;

export const hasUserAuthoredStatement = (
  statements: Statement[],
  userId: string,
): boolean =>
  statements.some((statement) => statement.author === userId);

export const isDisagreeOrSuperAgree = (voteType: VoteType): boolean =>
  voteType === "disagree" || voteType === "super_agree";

export const shouldNudgeRespond = (
  hasNudgedThisVisit: boolean,
  randomValue: number = Math.random(),
): boolean =>
  !hasNudgedThisVisit || randomValue < REPEAT_NUDGE_CHANCE;
