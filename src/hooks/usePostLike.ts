import { useState } from "react";
import { useTranslation } from "react-i18next";
// @ts-ignore
import { toast } from "sonner@2.0.3";
import type { PostLikeSummary } from "../types";
import { applyOwnLike } from "../utils/post-likes";
import { useDebateSession } from "./useDebateSession";

export function usePostLike(
  postId: string,
  likeSummary: PostLikeSummary | undefined,
) {
  const { t } = useTranslation(["postControls"]);
  const { setPostLiked } = useDebateSession();
  const [ownIsLiked, setOwnIsLiked] = useState<boolean | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const shownLikeSummary =
    likeSummary && applyOwnLike(likeSummary, ownIsLiked);

  const handleToggleLike = async () => {
    if (!shownLikeSummary || isSaving) return;
    const isLiked = !shownLikeSummary.isLiked;
    setIsSaving(true);
    setOwnIsLiked(isLiked);
    const response = await setPostLiked(postId, isLiked);
    if (!response?.success) {
      setOwnIsLiked(null);
      toast.error(t("likeFailed"));
    }
    setIsSaving(false);
  };

  return { shownLikeSummary, handleToggleLike };
}
