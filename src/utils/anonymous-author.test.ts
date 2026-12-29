import { describe, expect, it } from "vitest";
import {
  ANONYMOUS_AUTHOR_ADJECTIVES,
  getAnonymousAuthor,
} from "./anonymous-author";
import { AVATAR_ANIMALS } from "./constants/avatar-animals";

const samplePostIds = Array.from(
  { length: 2000 },
  (_, index) => `post-${index}`,
);

describe("getAnonymousAuthor", () => {
  it("gives a post the same author every time", () => {
    expect(getAnonymousAuthor("post-1")).toEqual(
      getAnonymousAuthor("post-1"),
    );
  });

  it("uses every adjective and animal pair", () => {
    const authorNames = new Set(
      samplePostIds.map((postId) => {
        const { adjective, animal } = getAnonymousAuthor(postId);
        return `${adjective} ${animal}`;
      }),
    );
    expect(authorNames.size).toBe(
      ANONYMOUS_AUTHOR_ADJECTIVES.length * AVATAR_ANIMALS.length,
    );
  });
});
