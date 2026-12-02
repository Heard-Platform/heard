import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { EventCard } from "../../../../types";
import {
  HIGHLIGHT_ROTATE_MS,
  pickNextCardId,
} from "../../../../utils/display-stage";
import { cn } from "../../../ui/utils";
import { SpotlightView } from "./SpotlightView";

const DOTS_CLASS_NAME = "flex gap-[0.6cqw]";
const DOT_CLASS_NAME =
  "stage-dot h-[0.6cqw] w-[0.6cqw] rounded-full transition-[width] duration-300";
const CURRENT_DOT_CLASS_NAME = "stage-dot-current w-[2.2cqw]";
const EMPTY_CLASS_NAME =
  "stage-muted-text py-[4cqw] text-center text-[1.6cqw] font-semibold";

interface HighlightsViewProps {
  cards: EventCard[];
}

export function HighlightsView({ cards }: HighlightsViewProps) {
  const { t } = useTranslation(["display"]);
  const [currentCardId, setCurrentCardId] = useState<string | null>(
    null,
  );
  const cardIdsRef = useRef<string[]>([]);
  cardIdsRef.current = cards.map((card) => card.id);

  useEffect(() => {
    const interval = setInterval(
      () =>
        setCurrentCardId((cardId) =>
          pickNextCardId(cardIdsRef.current, cardId),
        ),
      HIGHLIGHT_ROTATE_MS,
    );
    return () => clearInterval(interval);
  }, []);

  if (cards.length === 0) {
    return <p className={EMPTY_CLASS_NAME}>{t("noCards")}</p>;
  }

  const currentIndex = Math.max(
    cards.findIndex((card) => card.id === currentCardId),
    0,
  );
  const dots = (
    <span
      className={DOTS_CLASS_NAME}
      aria-label={t("highlightPosition", {
        position: currentIndex + 1,
        total: cards.length,
      })}
    >
      {cards.map((card, index) => (
        <span
          key={card.id}
          className={cn(
            DOT_CLASS_NAME,
            index === currentIndex && CURRENT_DOT_CLASS_NAME,
          )}
        />
      ))}
    </span>
  );

  return <SpotlightView card={cards[currentIndex]} corner={dots} />;
}
