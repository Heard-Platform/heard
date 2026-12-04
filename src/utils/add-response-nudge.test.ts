import { describe, expect, it } from "vitest";
import type { Statement } from "../types";
import {
  REPEAT_NUDGE_CHANCE,
  hasUserAuthoredStatement,
  isDisagreeOrSuperAgree,
  shouldNudgeRespond,
} from "./add-response-nudge";

const buildStatement = (overrides: Partial<Statement>): Statement => ({
  id: "statement-1",
  text: "A statement",
  author: "other-user",
  agrees: 0,
  disagrees: 0,
  passes: 0,
  superAgrees: 0,
  roomId: "room-1",
  timestamp: 0,
  round: 1,
  voters: {},
  ...overrides,
});

describe("hasUserAuthoredStatement", () => {
  it("is false when the user wrote none of the statements", () => {
    const statements = [buildStatement({ author: "other-user" })];
    expect(hasUserAuthoredStatement(statements, "current-user")).toBe(false);
  });

  it("is true when the user is the author of a statement", () => {
    const statements = [
      buildStatement({ id: "statement-1", author: "other-user" }),
      buildStatement({ id: "statement-2", author: "current-user" }),
    ];
    expect(hasUserAuthoredStatement(statements, "current-user")).toBe(true);
  });

  it("is false when there are no statements", () => {
    expect(hasUserAuthoredStatement([], "current-user")).toBe(false);
  });
});

describe("isDisagreeOrSuperAgree", () => {
  it("is true for disagree and super agree", () => {
    expect(isDisagreeOrSuperAgree("disagree")).toBe(true);
    expect(isDisagreeOrSuperAgree("super_agree")).toBe(true);
  });

  it("is false for agree and pass", () => {
    expect(isDisagreeOrSuperAgree("agree")).toBe(false);
    expect(isDisagreeOrSuperAgree("pass")).toBe(false);
  });
});

describe("shouldNudgeRespond", () => {
  it("always nudges the first time in a visit", () => {
    expect(shouldNudgeRespond(false, false, 0.99)).toBe(true);
  });

  it("never nudges twice in a row", () => {
    expect(shouldNudgeRespond(true, true, 0)).toBe(false);
  });

  it("nudges again when the random value is under the chance", () => {
    expect(
      shouldNudgeRespond(true, false, REPEAT_NUDGE_CHANCE - 0.01),
    ).toBe(true);
  });

  it("skips when the random value is at or over the chance", () => {
    expect(shouldNudgeRespond(true, false, REPEAT_NUDGE_CHANCE)).toBe(
      false,
    );
    expect(shouldNudgeRespond(true, false, 0.99)).toBe(false);
  });
});
