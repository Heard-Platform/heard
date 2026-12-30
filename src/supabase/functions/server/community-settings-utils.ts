import type { Community } from "./types.tsx";

const booleanOr = (value: unknown, fallback: boolean): boolean =>
  typeof value === "boolean" ? value : fallback;

export const applyCommunitySettings = (
  community: Community,
  settings: Record<string, unknown>,
): Community => ({
  ...community,
  isPrivate: booleanOr(settings.isPrivate, community.isPrivate),
  hostOnlyPosting: booleanOr(
    settings.hostOnlyPosting,
    community.hostOnlyPosting,
  ),
});
