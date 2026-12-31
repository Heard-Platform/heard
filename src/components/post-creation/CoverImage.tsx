import { Play } from "lucide-react";
import type { Cover } from "../../types";
import { getCoverImageUrl } from "../../utils/cover";
import { cn } from "../ui/utils";

const PLAY_BADGE_CLASS_NAME =
  "dark-bg normal-text absolute inset-0 m-auto flex size-7 items-center justify-center rounded-full";

interface CoverImageProps {
  cover: Cover;
  altText: string;
  className: string;
}

export function CoverImage({
  cover,
  altText,
  className,
}: CoverImageProps) {
  return (
    <span
      className={cn(
        "relative block shrink-0 overflow-hidden",
        className,
      )}
    >
      <img
        src={getCoverImageUrl(cover)}
        alt={altText}
        className="size-full object-cover"
      />
      {cover.type === "youtube" && (
        <span aria-hidden="true" className={PLAY_BADGE_CLASS_NAME}>
          <Play className="size-3.5" fill="currentColor" />
        </span>
      )}
    </span>
  );
}
