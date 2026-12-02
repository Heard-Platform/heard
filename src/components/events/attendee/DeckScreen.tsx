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

const CARD_AREA_CLASS_NAME =
  "relative mt-3 max-h-[560px] min-h-[360px] flex-1";
const NEW_CARD_BUTTON_CLASS_NAME =
  "normal-bg dark-text card-ink-border h-10 rounded-full border-[1.5px] px-3.5 text-sm font-bold";

interface DeckScreenProps {
  cards: EventCard[];
  answeredCount: number;
  onAnswer: (card: EventCard, answer: EventCardAnswer) => void;
  onAddCard: (
    newCard: NewEventCard,
    isRewrite: boolean,
  ) => Promise<boolean>;
  onRewrite: () => void;
  onFinish: () => void;
}

export function DeckScreen({
  cards,
  answeredCount,
  onAnswer,
  onAddCard,
  onRewrite,
  onFinish,
}: DeckScreenProps) {
  const { t } = useTranslation(["deck"]);
  const [revealingCard, setRevealingCard] =
    useState<EventCard | null>(null);
  const [isTimerHeld, setIsTimerHeld] = useState(false);
  const [isMakerOpen, setIsMakerOpen] = useState(false);
  const [startingStatement, setStartingStatement] = useState<
    string | null
  >(null);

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

  const handleOpenMaker = () => {
    setStartingStatement(null);
    setIsMakerOpen(true);
  };

  const handleRewrite = (text: string) => {
    setStartingStatement(text);
    setIsMakerOpen(true);
    onRewrite();
  };

  const handleAddCard = (newCard: NewEventCard) =>
    onAddCard(newCard, startingStatement !== null);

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
        onClick={handleOpenMaker}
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
        <div className="flex flex-1 flex-col justify-center">
          <div className={CARD_AREA_CLASS_NAME}>
            <div className="absolute inset-0">
              <PostCard
                mode="voting"
                card={shownCard}
                cardsBehindCount={cardsBehindCount}
                onAnswer={handleAnswer}
                onRewrite={handleRewrite}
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
        </div>
      )}
      <MakerSheet
        isOpen={isMakerOpen}
        startingStatement={startingStatement}
        onClose={() => setIsMakerOpen(false)}
        onAddCard={handleAddCard}
      />
    </AttendeeFrame>
  );
}
