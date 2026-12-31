import { describe, expect, it } from "vitest";
import { DEFAULT_MORE_OPTIONS, countOptionsInUse } from "./more-options";

describe("countOptionsInUse", () => {
  it("is zero for a new post", () => {
    expect(countOptionsInUse(DEFAULT_MORE_OPTIONS)).toBe(0);
  });

  it("counts each option that's on", () => {
    expect(
      countOptionsInUse({
        requiresAccount: true,
        requiresCardApproval: false,
      }),
    ).toBe(1);
    expect(
      countOptionsInUse({
        requiresAccount: true,
        requiresCardApproval: true,
      }),
    ).toBe(2);
  });
});
