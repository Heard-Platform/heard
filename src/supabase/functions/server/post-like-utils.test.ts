import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  reassignPostLikes,
  summarizePostLikes,
} from "./post-like-utils.ts";
import type { PostLike } from "./types.tsx";

const TODAY = "2026-12-29T12:00:00+00:00";
const YESTERDAY = "2026-12-28T12:00:00+00:00";

const like = (
  userId: string,
  postId: string,
  createdAt = TODAY,
): PostLike => ({ userId, postId, createdAt });

Deno.test("summarizePostLikes - no likes", () => {
  assertEquals(summarizePostLikes([], "me"), {
    likeCount: 0,
    isLiked: false,
  });
});

Deno.test("summarizePostLikes - counts everyone and spots your own like", () => {
  const likes = [like("me", "post-1"), like("other", "post-1")];
  assertEquals(summarizePostLikes(likes, "me"), {
    likeCount: 2,
    isLiked: true,
  });
  assertEquals(summarizePostLikes(likes, "someone-else"), {
    likeCount: 2,
    isLiked: false,
  });
});

Deno.test("summarizePostLikes - no session never counts as liked", () => {
  assertEquals(
    summarizePostLikes([like("other", "post-1")], undefined),
    { likeCount: 1, isLiked: false },
  );
});

Deno.test("reassignPostLikes - moves likes to the account and keeps when they were liked", () => {
  assertEquals(
    reassignPostLikes([like("anon", "post-1", YESTERDAY)], [], "real"),
    [like("real", "post-1", YESTERDAY)],
  );
});

Deno.test("reassignPostLikes - keeps the account's like when both liked a post", () => {
  assertEquals(
    reassignPostLikes(
      [like("anon", "post-1"), like("anon", "post-2")],
      [like("real", "post-1", YESTERDAY)],
      "real",
    ),
    [like("real", "post-2")],
  );
});

Deno.test("reassignPostLikes - never carries over database row ids", () => {
  const storedLike = { id: 7, ...like("anon", "post-1") };
  assertEquals(reassignPostLikes([storedLike], [], "real"), [
    like("real", "post-1"),
  ]);
});
