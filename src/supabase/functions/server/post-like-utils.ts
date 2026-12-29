import { getDebateOrThrow } from "./event-utils.ts";
import {
  deletePostLike,
  deletePostLikesForUser,
  getPostLikes,
  getPostLikesForUser,
  savePostLike,
  savePostLikes,
} from "./model-utils.ts";
import { RouteError } from "./route-error.ts";
import type { PostLike, PostLikeSummary } from "./types.tsx";

export const setPostLiked = async (
  postId: string,
  userId: string | undefined,
  isLiked: boolean,
): Promise<void> => {
  if (!userId) throw new RouteError("User session not found", 404);
  await getDebateOrThrow(postId);
  if (isLiked) {
    await savePostLike(userId, postId);
  } else {
    await deletePostLike(userId, postId);
  }
};

export const summarizePostLikes = (
  likes: PostLike[],
  userId: string | undefined,
): PostLikeSummary => ({
  likeCount: likes.length,
  isLiked: likes.some((like) => like.userId === userId),
});

export const loadPostLikeSummary = async (
  postId: string,
  userId: string | undefined,
): Promise<PostLikeSummary> =>
  summarizePostLikes(await getPostLikes(postId), userId);

export const reassignPostLikes = (
  anonymousLikes: PostLike[],
  targetLikes: PostLike[],
  targetUserId: string,
): PostLike[] => {
  const targetPostIds = new Set(
    targetLikes.map((like) => like.postId),
  );
  return anonymousLikes
    .filter((like) => !targetPostIds.has(like.postId))
    .map(({ postId, createdAt }) => ({
      userId: targetUserId,
      postId,
      createdAt,
    }));
};

export const mergePostLikes = async (
  anonymousUserId: string,
  targetUserId: string,
) => {
  const [anonymousLikes, targetLikes] = await Promise.all([
    getPostLikesForUser(anonymousUserId),
    getPostLikesForUser(targetUserId),
  ]);
  await savePostLikes(
    reassignPostLikes(anonymousLikes, targetLikes, targetUserId),
  );
  await deletePostLikesForUser(anonymousUserId);
};
