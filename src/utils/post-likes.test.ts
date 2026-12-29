import { describe, expect, it } from "vitest";
import { applyOwnLike } from "./post-likes";

describe("applyOwnLike", () => {
  it("shows the loaded likes until you tap", () => {
    const likeSummary = { likeCount: 3, isLiked: false };
    expect(applyOwnLike(likeSummary, null)).toEqual(likeSummary);
  });

  it("adds your like before the server has it", () => {
    expect(
      applyOwnLike({ likeCount: 3, isLiked: false }, true),
    ).toEqual({ likeCount: 4, isLiked: true });
  });

  it("removes your like before the server has", () => {
    expect(
      applyOwnLike({ likeCount: 3, isLiked: true }, false),
    ).toEqual({ likeCount: 2, isLiked: false });
  });

  it("doesn't count your like twice once the server has it", () => {
    const likeSummary = { likeCount: 4, isLiked: true };
    expect(applyOwnLike(likeSummary, true)).toEqual(likeSummary);
  });
});
