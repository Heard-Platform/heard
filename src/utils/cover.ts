import type { Cover } from "../types";
import { extractYouTubeVideoId } from "./youtube-utils";

const YOUTUBE_VIDEO_ID_LENGTH = 11;

export const getYouTubeCover = (linkText: string): Cover | null => {
  const url = linkText.trim();
  const videoId = extractYouTubeVideoId(url);
  return videoId?.length === YOUTUBE_VIDEO_ID_LENGTH
    ? { type: "youtube", url }
    : null;
};

export const getCoverImageUrl = ({ type, url }: Cover): string => {
  switch (type) {
    case "image":
      return url;
    case "youtube":
      return `https://img.youtube.com/vi/${extractYouTubeVideoId(url)}/hqdefault.jpg`;
  }
};
