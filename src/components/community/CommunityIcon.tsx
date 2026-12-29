import { hashString } from "../../utils/hash";
import { formatSubHeardDisplay } from "../../utils/subheard";
import { cn } from "../ui/utils";

const COMMUNITY_COLOR_CLASSES = [
  "community-color-1",
  "community-color-2",
  "community-color-3",
  "community-color-4",
  "community-color-5",
];

const ICON_CLASS =
  "community-icon-bg community-icon-text flex size-8 shrink-0 items-center justify-center rounded-[10px] text-sm font-bold";

interface CommunityIconProps {
  communityName: string;
}

export function CommunityIcon({ communityName }: CommunityIconProps) {
  const colorIndex =
    Math.abs(hashString(communityName)) %
    COMMUNITY_COLOR_CLASSES.length;
  const firstLetter = formatSubHeardDisplay(communityName).charAt(0);

  return (
    <span
      className={cn(ICON_CLASS, COMMUNITY_COLOR_CLASSES[colorIndex])}
      aria-hidden
    >
      {firstLetter}
    </span>
  );
}
