import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { DebateRoom } from "../../types";
import { getAnonymousAuthor } from "../../utils/anonymous-author";
import { DEFAULT_AVATAR } from "../../utils/constants/avatars";
import { IMPORTER_AUTHOR_IDS } from "../../utils/constants/shared";
import { formatSubHeardDisplay } from "../../utils/subheard";
import { CommunityIcon } from "../community/CommunityIcon";
import { ProfilePic } from "../widgets/ProfilePic";
import { TimeLeftBadge } from "./TimeLeftBadge";

interface PostHeaderProps {
  room: DebateRoom;
  isInCommunityFeed: boolean;
  isCompleted: boolean;
  menu: ReactNode;
  onOpenCommunity: () => void;
}

const IDENTITY_CLASS =
  "flex min-w-0 max-w-full items-center gap-2 text-left";
const MAIN_TEXT_CLASS =
  "dark-text text-[13px] font-semibold leading-tight";
const COMMUNITY_NAME_CLASS = `${MAIN_TEXT_CLASS} block truncate`;
const AUTHOR_CLASS = `${MAIN_TEXT_CLASS} line-clamp-2`;
const COMMUNITY_AUTHOR_CLASS =
  "secondary-text-strong block truncate text-[11px] leading-tight";

export function PostHeader({
  room,
  isInCommunityFeed,
  isCompleted,
  menu,
  onOpenCommunity,
}: PostHeaderProps) {
  const { t } = useTranslation(["postHeader"]);

  const isImported = IMPORTER_AUTHOR_IDS.has(room.hostId);
  const { adjective, animal } = getAnonymousAuthor(room.id);
  const authorText = isImported
    ? t("addedByHeard")
    : t("anonymousAuthor", {
        adjective: t(`adjectives.${adjective}`),
        animal: t(`animals.${animal}`),
      });
  const authorAnimal = isImported ? DEFAULT_AVATAR : animal;
  const shouldShowTimeLeft =
    room.mode === "realtime" && !!room.endTime && !isCompleted;

  return (
    <div className="flex items-center gap-2">
      <div className="flex min-w-0 flex-1">
        {room.subHeard && !isInCommunityFeed ? (
          <button
            type="button"
            className={IDENTITY_CLASS}
            onClick={onOpenCommunity}
          >
            <CommunityIcon communityName={room.subHeard} />
            <span className="min-w-0">
              <span className={COMMUNITY_NAME_CLASS}>
                {formatSubHeardDisplay(room.subHeard)}
              </span>
              <span className={COMMUNITY_AUTHOR_CLASS}>
                {authorText}
              </span>
            </span>
          </button>
        ) : (
          <div className={IDENTITY_CLASS}>
            <span className="size-8 shrink-0">
              <ProfilePic animal={authorAnimal} />
            </span>
            <span className={AUTHOR_CLASS}>{authorText}</span>
          </div>
        )}
      </div>
      <TimeLeftBadge
        endTime={room.endTime}
        createdAt={room.createdAt}
        isRealtime={shouldShowTimeLeft}
        variant="pill"
      />
      {menu}
    </div>
  );
}
