import type { AvatarAnimal } from "./constants/avatars";
import { hashString } from "./hash";

export const ANONYMOUS_AUTHOR_ADJECTIVES = [
  "curious",
  "hopeful",
  "thoughtful",
  "kind",
  "friendly",
  "gentle",
  "brave",
  "clever",
] as const;

export const ANONYMOUS_AUTHOR_ANIMALS = [
  "koala",
  "rhino",
  "elephant",
  "sloth",
  "panda",
] as const satisfies readonly AvatarAnimal[];

export type AnonymousAuthorAdjective =
  (typeof ANONYMOUS_AUTHOR_ADJECTIVES)[number];

export type AnonymousAuthorAnimal =
  (typeof ANONYMOUS_AUTHOR_ANIMALS)[number];

export interface AnonymousAuthor {
  adjective: AnonymousAuthorAdjective;
  animal: AnonymousAuthorAnimal;
}

const ANONYMOUS_AUTHORS: AnonymousAuthor[] =
  ANONYMOUS_AUTHOR_ADJECTIVES.flatMap((adjective) =>
    ANONYMOUS_AUTHOR_ANIMALS.map((animal) => ({ adjective, animal })),
  );

export function getAnonymousAuthor(postId: string): AnonymousAuthor {
  const authorIndex =
    Math.abs(hashString(postId)) % ANONYMOUS_AUTHORS.length;
  return ANONYMOUS_AUTHORS[authorIndex];
}
