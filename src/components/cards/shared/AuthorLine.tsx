import { Mic } from "lucide-react";
import { getAvatarImage } from "../../../utils/constants/avatars";
import type { EventCardAuthor, EventCardMode } from "../../../types";

interface AuthorLineSizes {
  line: string;
  badge: string;
  avatarImage: string;
  micIcon: string;
}

const SIZES_BY_MODE: Record<EventCardMode, AuthorLineSizes> = {
  voting: {
    line: "gap-2 text-[13px]",
    badge: "size-[30px]",
    avatarImage: "h-[41px] w-[30px]",
    micIcon: "size-4",
  },
  results: {
    line: "gap-2 text-[13px]",
    badge: "size-[26px]",
    avatarImage: "h-[36px] w-[26px]",
    micIcon: "size-3.5",
  },
  "display-spotlight": {
    line: "gap-[0.8cqw] text-[1.5cqw]",
    badge: "size-[3cqw]",
    avatarImage: "h-[4.1cqw] w-[3cqw]",
    micIcon: "size-[1.6cqw]",
  },
  "display-feed": {
    line: "gap-[0.5cqw] text-[0.95cqw]",
    badge: "size-[1.9cqw]",
    avatarImage: "h-[2.6cqw] w-[1.9cqw]",
    micIcon: "size-[1cqw]",
  },
};

interface AuthorLineProps {
  author: EventCardAuthor;
  mode: EventCardMode;
}

export function AuthorLine({ author, mode }: AuthorLineProps) {
  const sizes = SIZES_BY_MODE[mode];
  return (
    <div className={`secondary-text flex items-center ${sizes.line}`}>
      <AuthorBadge author={author} sizes={sizes} />
      <span>
        Asked by{" "}
        <span className="dark-text font-semibold">
          {describeAuthor(author)}
        </span>
      </span>
    </div>
  );
}

interface AuthorBadgeProps {
  author: EventCardAuthor;
  sizes: AuthorLineSizes;
}

function AuthorBadge({ author, sizes }: AuthorBadgeProps) {
  if (author.kind === "host") {
    return (
      <span
        className={`dark-bg normal-text flex shrink-0 items-center justify-center rounded-full ${sizes.badge}`}
      >
        <Mic className={sizes.micIcon} />
      </span>
    );
  }
  return (
    <span
      className={`pass-tint-bg shrink-0 overflow-hidden rounded-full ${sizes.badge}`}
    >
      <img
        src={getAvatarImage(author.animal)}
        alt=""
        className={`max-w-none object-cover object-top ${sizes.avatarImage}`}
      />
    </span>
  );
}

const describeAuthor = (author: EventCardAuthor): string => {
  if (author.kind === "host") return "the host";
  if (author.kind === "you") return "you";
  return "a participant";
};
