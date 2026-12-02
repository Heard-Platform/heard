import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Plus } from "lucide-react";
import { PostCard } from "../../cards/PostCard";
import { MakerSheet } from "../../cards/maker/MakerSheet";
import { HeardWordmark } from "../../HeardWordmark";
import { Button } from "../../ui/button";
import { AttendeeFrame } from "./AttendeeFrame";
import { RevealTimerBar } from "./RevealTimerBar";
import type {
  EventCard,
  EventCardAnswer,
  NewEventCard,
} from "../../../types";

const NEW_CARD_BUTTON_CLASS_NAME =
  "normal-bg dark-text card-ink-border h-10 rounded-full border-[1.5px] px-3.5 text-sm font-bold";

interface DeckScreenProps {
  cards: EventCard[];
  answeredCount: number;
  onAnswer: (card: EventCard, answer: EventCardAnswer) => void;
  onPostCard: (newCard: NewEventCard) => Promise<boolean>;
  onFinish: () => void;
}

export function DeckScreen({
  cards,
  answeredCount,
  onAnswer,
  onPostCard,
  onFinish,
}: DeckScreenProps) {
  const { t } = useTranslation(["deck"]);
  const [revealingCard, setRevealingCard] =
    useState<EventCard | null>(null);
  const [isTimerHeld, setIsTimerHeld] = useState(false);
  const [isMakerOpen, setIsMakerOpen] = useState(false);

  const shownCard = revealingCard
    ? (cards.find((card) => card.id === revealingCard.id) ??
      revealingCard)
    : cards[answeredCount];
  const cardsLeftCount = Math.max(cards.length - answeredCount, 0);
  const cardsBehindCount = revealingCard
    ? cardsLeftCount
    : Math.max(cardsLeftCount - 1, 0);
  const nextLabel =
    cardsLeftCount > 0
      ? t("nextCard", {
          position: answeredCount + 1,
          total: cards.length,
        })
      : t("lastCard");

  const handleAnswer = (answer: EventCardAnswer) => {
    if (!shownCard) return;
    setRevealingCard(shownCard);
    setIsTimerHeld(false);
    onAnswer(shownCard, answer);
  };

  const handleToggleHold = () => {
    setIsTimerHeld(!isTimerHeld);
  };

  const handleRevealFinish = () => {
    setRevealingCard(null);
    setIsTimerHeld(false);
    if (cardsLeftCount === 0) onFinish();
  };

  const header = (
    <>
      <HeardWordmark />
      <span className="flex-1" />
      <Button
        type="button"
        aria-label={t("newCardLabel")}
        onClick={() => setIsMakerOpen(true)}
        className={NEW_CARD_BUTTON_CLASS_NAME}
      >
        <Plus className="size-3.5" strokeWidth={3} />
        {t("newCard")}
      </Button>
    </>
  );

  return (
    <AttendeeFrame header={header}>
      {shownCard && (
        <>
          <div className="relative mt-3 min-h-[360px] flex-1">
            <div className="absolute inset-0">
              <PostCard
                mode="voting"
                card={shownCard}
                cardsBehindCount={cardsBehindCount}
                onAnswer={handleAnswer}
              />
            </div>
          </div>
          <div className="mt-3.5 h-14">
            {revealingCard && (
              <RevealTimerBar
                key={revealingCard.id}
                nextLabel={nextLabel}
                isHeld={isTimerHeld || isMakerOpen}
                onToggleHold={handleToggleHold}
                onFinish={handleRevealFinish}
              />
            )}
          </div>
        </>
      )}
      <MakerSheet
        isOpen={isMakerOpen}
        onClose={() => setIsMakerOpen(false)}
        onPostCard={onPostCard}
      />
    </AttendeeFrame>
  );
}
