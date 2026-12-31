import { useTranslation } from "react-i18next";
import type { Cover } from "../../../types";
import { CommunityIcon } from "../../community/CommunityIcon";
import { Button } from "../../ui/button";
import { useCommunityNoun } from "../../../hooks/useCommunityNoun";
import { formatSubHeardDisplay } from "../../../utils/subheard";
import { PRIMARY_BUTTON_CLASS_NAME } from "../class-names";
import { CoverImage } from "../CoverImage";
import { CardPile } from "./CardPile";
import { FakeVoteButtons } from "./FakeVoteButtons";

const POST_CLASS_NAME =
  "normal-bg card-shadow dark-text flex flex-col gap-2.5 rounded-[22px] p-4";
const COMMUNITY_NAME_CLASS_NAME =
  "block truncate text-[13px] leading-tight font-semibold";
const AUTHOR_CLASS_NAME =
  "secondary-text-strong block truncate text-[11px] leading-tight";
const TOPIC_CLASS_NAME =
  "text-xl leading-tight font-bold break-words";
const DESCRIPTION_CLASS_NAME =
  "secondary-text-strong line-clamp-2 text-sm leading-snug break-words";
const CARD_TEXT_CLASS_NAME =
  "mb-1 min-h-12 text-[17px] leading-snug font-semibold break-words";
const PREVIEW_NOTE_CLASS_NAME =
  "secondary-text-strong mt-4 text-center text-[13px]";

interface PreviewStepProps {
  topic: string;
  description: string;
  cover: Cover | null;
  cardTexts: string[];
  communityName: string;
  canCreate: boolean;
  isCreating: boolean;
  onCreate: () => void;
}

export function PreviewStep({
  topic,
  description,
  cover,
  cardTexts,
  communityName,
  canCreate,
  isCreating,
  onCreate,
}: PreviewStepProps) {
  const { t } = useTranslation([
    "cardDeckCreation",
    "coverPicker",
  ]);
  const { membersLabel } = useCommunityNoun(communityName);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      <div className="-mx-4 min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <article className={POST_CLASS_NAME}>
          <div className="flex min-w-0 items-center gap-2">
            {communityName !== "" && (
              <CommunityIcon communityName={communityName} />
            )}
            <span className="min-w-0">
              {communityName !== "" && (
                <span className={COMMUNITY_NAME_CLASS_NAME}>
                  {formatSubHeardDisplay(communityName)}
                </span>
              )}
              <span className={AUTHOR_CLASS_NAME}>
                {t("askedAnonymously")}
              </span>
            </span>
          </div>
          <h3 className={TOPIC_CLASS_NAME}>{topic}</h3>
          {description !== "" && (
            <p className={DESCRIPTION_CLASS_NAME}>{description}</p>
          )}
          {cover === null ? (
            <CardPile cardsBehindCount={cardTexts.length - 1}>
              <p className={CARD_TEXT_CLASS_NAME}>{cardTexts[0]}</p>
              <FakeVoteButtons />
            </CardPile>
          ) : (
            <CardPile cardsBehindCount={cardTexts.length}>
              <CoverImage
                cover={cover}
                altText={t("coverPicker:coverAlt")}
                className="mb-1.5 h-[200px] w-full rounded-2xl"
              />
            </CardPile>
          )}
        </article>
        <p className={PREVIEW_NOTE_CLASS_NAME}>
          {t("previewNote", { members: membersLabel })}
        </p>
      </div>
      <Button
        type="button"
        disabled={!canCreate || isCreating}
        onClick={onCreate}
        className={PRIMARY_BUTTON_CLASS_NAME}
      >
        {isCreating ? t("addingToFeed") : t("addToFeed")}
      </Button>
    </div>
  );
}
