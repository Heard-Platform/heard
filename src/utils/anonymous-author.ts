import { AVATAR_ANIMALS } from "./constants/avatar-animals";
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

export type AnonymousAuthorAdjective =
  (typeof ANONYMOUS_AUTHOR_ADJECTIVES)[number];

export interface AnonymousAuthor {
  adjective: AnonymousAuthorAdjective;
  animal: AvatarAnimal;
}

const ANONYMOUS_AUTHORS: AnonymousAuthor[] =
  ANONYMOUS_AUTHOR_ADJECTIVES.flatMap((adjective) =>
    AVATAR_ANIMALS.map((animal) => ({ adjective, animal })),
  );

export function getAnonymousAuthor(postId: string): AnonymousAuthor {
  const authorIndex =
    Math.abs(hashString(postId)) % ANONYMOUS_AUTHORS.length;
  return ANONYMOUS_AUTHORS[authorIndex];
}
