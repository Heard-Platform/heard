import _ from "lodash";
import { useTranslation } from "react-i18next";
// @ts-ignore
import { toast } from "sonner@2.0.3";
import { Button } from "../../ui/button";
import { cn } from "../../ui/utils";
import { useCommunityNoun } from "../../../hooks/useCommunityNoun";
import { api } from "../../../utils/api";
import { share } from "../../../utils/share";
import { formatSubHeardDisplay } from "../../../utils/subheard";
import { createShareableLink } from "../../../utils/url";
import {
  CELEBRATE_BUTTON_CLASS_NAME,
  PRIMARY_BUTTON_CLASS_NAME,
} from "../class-names";
import { CardPile } from "./CardPile";

const SCREEN_CLASS_NAME =
  "dark-bg flex h-full min-h-0 flex-col gap-4 px-6 pt-11 pb-5";
const HEADING_CLASS_NAME =
  "normal-text shrink-0 text-center text-[32px] leading-[1.15] font-bold tracking-tight text-balance break-words";
const TOPIC_CLASS_NAME =
  "secondary-text-strong line-clamp-2 text-[13px] font-semibold break-words";
const CARD_TEXT_CLASS_NAME =
  "dark-text my-2 line-clamp-4 min-h-16 text-xl leading-tight font-bold break-words";
const CARD_COUNT_CLASS_NAME = "secondary-text-strong text-[13px]";
const VIEW_BUTTON_CLASS_NAME = cn(
  PRIMARY_BUTTON_CLASS_NAME,
  "card-add-option-border border",
);

interface ShareDeckStepProps {
  roomId: string;
  topic: string;
  cardTexts: string[];
  communityName: string;
  isInEvent: boolean;
  onViewPost: () => void;
}

export function ShareDeckStep({
  roomId,
  topic,
  cardTexts,
  communityName,
  isInEvent,
  onViewPost,
}: ShareDeckStepProps) {
  const { t } = useTranslation(["cardDeckCreation"]);
  const { memberLabel, membersLabel } =
    useCommunityNoun(communityName);
  const headingText = isInEvent
    ? _.upperFirst(
        t("eventAboutToHaveOpinions", { members: membersLabel }),
      )
    : t("communityAboutToHaveOpinions", {
        community: formatSubHeardDisplay(communityName),
      });

  const handleShare = () => {
    const sharedText =
      "share" in navigator ? t("linkShared") : t("linkCopied");

    share({
      url: createShareableLink(roomId),
      title: t("shareTitle"),
      text: t("shareMessage", { topic }),
      onSuccess: () => {
        api.trackEvent("create_room_link_shared", roomId);
        toast.success(sharedText);
      },
      onError: (error) => {
        console.error("Share error:", error);
        toast.error(t("shareFailed"));
      },
    });
  };

  return (
    <div className={SCREEN_CLASS_NAME}>
      <div className="flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto">
        <h3 className={HEADING_CLASS_NAME}>{headingText}</h3>
        <CardPile cardsBehindCount={cardTexts.length - 1}>
          <p className={TOPIC_CLASS_NAME}>{topic}</p>
          <p className={CARD_TEXT_CLASS_NAME}>{cardTexts[0]}</p>
          <p className={CARD_COUNT_CLASS_NAME}>
            {t("cardsWithoutVotes", { count: cardTexts.length })}
          </p>
        </CardPile>
      </div>
      <div className="flex shrink-0 flex-col gap-2.5">
        <Button
          type="button"
          onClick={handleShare}
          className={CELEBRATE_BUTTON_CLASS_NAME}
        >
          {t("sendToMember", { member: memberLabel })}
        </Button>
        <Button
          type="button"
          onClick={onViewPost}
          className={VIEW_BUTTON_CLASS_NAME}
        >
          {t("viewInFeed")}
        </Button>
      </div>
    </div>
  );
}
