import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../ui/button";
import { STATEMENT_MAX_LENGTH } from "../../events/constants";
import {
  cleanHotTakes,
  removeHotTake,
} from "../../create-room/create-post-utils";
import {
  getHelperPrompt,
  pickOpenerKeysByPrompt,
  setCardTextAt,
  startCardWithOpener,
} from "../../../utils/card-prompts";
import { CardPile } from "./CardPile";
import { OpenerChips } from "./OpenerChips";

const QUESTION_LABEL_CLASS_NAME =
  "secondary-text-strong shrink-0 truncate text-sm leading-[17px] font-semibold";
const HEADING_CLASS_NAME =
  "dark-text line-clamp-2 shrink-0 text-[22px] leading-[1.15] font-bold tracking-tight";
const CARD_TEXT_CLASS_NAME =
  "dark-text field-sizing-content max-h-[72px] min-h-12 w-full resize-none bg-transparent text-[19px] leading-6 font-semibold outline-none placeholder:text-muted-foreground";
const FOOTNOTE_CLASS_NAME =
  "secondary-text-strong text-[13px] leading-[17px]";
const ACTION_BUTTON_CLASS_NAME =
  "h-12 flex-1 rounded-full px-2 text-base font-bold";
const PRIMARY_BUTTON_CLASS_NAME = `dark-bg normal-text ${ACTION_BUTTON_CLASS_NAME}`;
const SECONDARY_BUTTON_CLASS_NAME = `normal-bg dark-text border-0 ${ACTION_BUTTON_CLASS_NAME}`;

interface AddCardsStepProps {
  question: string;
  cardTexts: string[];
  cardIndex: number;
  onCardTextsChange: (cardTexts: string[]) => void;
  onAddCard: () => void;
  onSkipAhead: () => void;
}

export function AddCardsStep({
  question,
  cardTexts,
  cardIndex,
  onCardTextsChange,
  onAddCard,
  onSkipAhead,
}: AddCardsStepProps) {
  const { t } = useTranslation(["cardDeckCreation"]);
  const [openerKeysByPrompt] = useState(pickOpenerKeysByPrompt);
  const cardTextRef = useRef<HTMLTextAreaElement>(null);

  const helperPrompt = getHelperPrompt(cardIndex);
  const shownOpeners =
    helperPrompt === null
      ? []
      : openerKeysByPrompt[helperPrompt].map((openerKey) =>
          t(`openers.${helperPrompt}.${openerKey}`),
        );
  const headingText =
    helperPrompt === null ? question : t(`prompts.${helperPrompt}`);

  const cardText = cardTexts[cardIndex] ?? "";
  const isCardBlank = cardText.trim() === "";
  const cardsBehindCount = cleanHotTakes(
    removeHotTake(cardTexts, cardIndex),
  ).length;
  const areOpenersShown = helperPrompt !== null && isCardBlank;
  const isSkipAheadDisabled = isCardBlank && cardsBehindCount === 0;

  useEffect(() => {
    const cardTextLength = cardTextRef.current?.value.length ?? 0;
    cardTextRef.current?.setSelectionRange(
      cardTextLength,
      cardTextLength,
    );
  }, []);

  const updateCardText = (updatedCardText: string) => {
    onCardTextsChange(
      setCardTextAt(cardTexts, cardIndex, updatedCardText),
    );
  };

  const focusCardText = () => {
    cardTextRef.current?.focus();
  };

  const handleCardTextChange = (
    event: ChangeEvent<HTMLTextAreaElement>,
  ) => {
    updateCardText(event.target.value);
  };

  const handleSelectOpener = (opener: string) => {
    updateCardText(startCardWithOpener(opener));
    focusCardText();
  };

  const handleAddCard = () => {
    onAddCard();
    focusCardText();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-1.5">
      {helperPrompt !== null && (
        <p className={QUESTION_LABEL_CLASS_NAME}>{question}</p>
      )}
      <h3 className={HEADING_CLASS_NAME}>{headingText}</h3>
      <CardPile cardsBehindCount={cardsBehindCount}>
        <textarea
          ref={cardTextRef}
          autoFocus
          aria-label={headingText}
          placeholder={t("cardPlaceholder")}
          maxLength={STATEMENT_MAX_LENGTH}
          rows={2}
          value={cardText}
          onChange={handleCardTextChange}
          className={CARD_TEXT_CLASS_NAME}
        />
        <p className={FOOTNOTE_CLASS_NAME}>{t("voteFootnote")}</p>
      </CardPile>
      {areOpenersShown && (
        <OpenerChips
          openers={shownOpeners}
          onSelectOpener={handleSelectOpener}
        />
      )}
      <div className="flex-1" />
      <div className="flex shrink-0 gap-2.5">
        <Button
          type="button"
          variant="outline"
          disabled={isSkipAheadDisabled}
          onClick={onSkipAhead}
          className={SECONDARY_BUTTON_CLASS_NAME}
        >
          {t("skipAhead")}
        </Button>
        <Button
          type="button"
          disabled={isCardBlank}
          onClick={handleAddCard}
          className={PRIMARY_BUTTON_CLASS_NAME}
        >
          {t("addCard")}
        </Button>
      </div>
    </div>
  );
}
