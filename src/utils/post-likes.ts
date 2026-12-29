import type { PostLikeSummary } from "../types";

export const applyOwnLike = (
  likeSummary: PostLikeSummary,
  ownIsLiked: boolean | null,
): PostLikeSummary => {
  const isAheadOfServer =
    ownIsLiked !== null && ownIsLiked !== likeSummary.isLiked;

  if (isAheadOfServer) {
    const countChange = ownIsLiked ? 1 : -1;
    return {
      likeCount: likeSummary.likeCount + countChange,
      isLiked: ownIsLiked,
    };
  } else {
    return likeSummary;
  }
};
