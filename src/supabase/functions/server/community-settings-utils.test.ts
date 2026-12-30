import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { applyCommunitySettings } from "./community-settings-utils.ts";
import type { Community } from "./types.tsx";

const COMMUNITY: Community = {
  name: "van-ness",
  displayName: "Van Ness",
  adminId: "admin",
  isPrivate: false,
  hostOnlyPosting: false,
  modIds: ["mod"],
};

Deno.test("applyCommunitySettings - changes only the setting it's sent", () => {
  assertEquals(applyCommunitySettings(COMMUNITY, { isPrivate: true }), {
    ...COMMUNITY,
    isPrivate: true,
  });
});

Deno.test("applyCommunitySettings - can turn a setting off", () => {
  assertEquals(
    applyCommunitySettings(
      { ...COMMUNITY, hostOnlyPosting: true },
      { hostOnlyPosting: false },
    ),
    COMMUNITY,
  );
});

Deno.test("applyCommunitySettings - ignores a new name, admin or moderators", () => {
  const settings = {
    name: "georgetown",
    displayName: "Georgetown",
    adminId: "mod",
    modIds: ["someone-else"],
  };

  assertEquals(applyCommunitySettings(COMMUNITY, settings), COMMUNITY);
});

Deno.test("applyCommunitySettings - ignores values that aren't true or false", () => {
  assertEquals(
    applyCommunitySettings(COMMUNITY, {
      isPrivate: "false",
      hostOnlyPosting: null,
    }),
    COMMUNITY,
  );
});
