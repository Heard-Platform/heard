import { describe, expect, it } from "vitest";
import { resources } from "../i18n/resources";
import {
  ANONYMOUS_AUTHOR_ADJECTIVES,
  ANONYMOUS_AUTHOR_ANIMALS,
  getAnonymousAuthor,
} from "./anonymous-author";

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
      ANONYMOUS_AUTHOR_ADJECTIVES.length *
        ANONYMOUS_AUTHOR_ANIMALS.length,
    );
  });
});

describe("anonymous author translations", () => {
  it.each(["en", "es"] as const)(
    "names every adjective and animal in %s",
    (language) => {
      const { adjectives, animals } = resources[language].postHeader;
      expect(Object.keys(adjectives).sort()).toEqual(
        [...ANONYMOUS_AUTHOR_ADJECTIVES].sort(),
      );
      expect(Object.keys(animals).sort()).toEqual(
        [...ANONYMOUS_AUTHOR_ANIMALS].sort(),
      );
    },
  );
});
