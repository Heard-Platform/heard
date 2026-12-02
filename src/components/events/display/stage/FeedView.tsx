import { useTranslation } from "react-i18next";
import type { EventCard } from "../../../../types";
import { PostCard } from "../../../cards/PostCard";

const VIEW_CLASS_NAME = "min-h-0 flex-1 overflow-y-auto";
const COLUMNS_CLASS_NAME =
  "columns-3 gap-[1.6cqw] px-[3.75cqw] pb-[7.5cqw]";
const TILE_CLASS_NAME =
  "mb-[1.6cqw] block w-full cursor-pointer break-inside-avoid text-left";
const EMPTY_CLASS_NAME =
  "stage-muted-text py-[4cqw] text-center text-[1.6cqw] font-semibold";

interface FeedViewProps {
  cards: EventCard[];
  onSelectCard: (cardId: string) => void;
}

export function FeedView({ cards, onSelectCard }: FeedViewProps) {
  const { t } = useTranslation(["display"]);

  if (cards.length === 0) {
    return <p className={EMPTY_CLASS_NAME}>{t("noCards")}</p>;
  }

  return (
    <div className={VIEW_CLASS_NAME}>
      <div className={COLUMNS_CLASS_NAME}>
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            aria-label={`${t("showFullScreen")}: ${card.text}`}
            onClick={() => onSelectCard(card.id)}
            className={TILE_CLASS_NAME}
          >
            <PostCard mode="display-feed" card={card} />
          </button>
        ))}
      </div>
    </div>
  );
}
