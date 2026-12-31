import { describe, expect, it } from "vitest";
import { DEFAULT_MORE_OPTIONS, countOptionsInUse } from "./more-options";

describe("countOptionsInUse", () => {
  it("is zero for a new post", () => {
    expect(countOptionsInUse(DEFAULT_MORE_OPTIONS)).toBe(0);
  });

  it("counts each option that's on", () => {
    expect(
      countOptionsInUse({
        ...DEFAULT_MORE_OPTIONS,
        requiresAccount: true,
      }),
    ).toBe(1);
    expect(
      countOptionsInUse({
        requiresAccount: true,
        requiresCardApproval: true,
        demographicQuestions: [],
      }),
    ).toBe(2);
  });

  it("counts each question", () => {
    expect(
      countOptionsInUse({
        ...DEFAULT_MORE_OPTIONS,
        requiresAccount: true,
        demographicQuestions: [
          { draftId: "gender", type: "gender" },
          { draftId: "age", type: "age_range" },
        ],
      }),
    ).toBe(3);
  });
});
