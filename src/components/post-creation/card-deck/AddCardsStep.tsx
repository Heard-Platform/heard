import { useRef, useState, type ChangeEvent } from "react";
import _ from "lodash";
import { useTranslation } from "react-i18next";
import { Button } from "../../ui/button";
import { cn } from "../../ui/utils";
import { STATEMENT_MAX_LENGTH } from "../../events/constants";
import {
  cleanHotTakes,
  removeHotTake,
} from "../../create-room/create-post-utils";
import { useCommunityNoun } from "../../../hooks/useCommunityNoun";
import { useCursorAtEnd } from "../../../hooks/useCursorAtEnd";
import {
  HELPER_PROMPTS,
  pickOpenerKeysByPrompt,
  setCardTextAt,
  startCardWithOpener,
} from "../../../utils/card-prompts";
import {
  HEADING_CLASS_NAME,
  PRIMARY_BUTTON_CLASS_NAME,
  SECONDARY_BUTTON_CLASS_NAME,
} from "../class-names";
import { CardPile } from "./CardPile";
import { OpenerChips } from "./OpenerChips";

const TOPIC_LABEL_CLASS_NAME =
  "secondary-text-strong shrink-0 truncate text-sm leading-[17px] font-semibold";
const CARD_TEXT_CLASS_NAME =
  "dark-text field-sizing-content max-h-[72px] min-h-12 w-full resize-none bg-transparent text-[19px] leading-6 font-semibold outline-none placeholder:text-muted-foreground";
const FOOTNOTE_CLASS_NAME =
  "secondary-text-strong text-[13px] leading-[17px]";

interface AddCardsStepProps {
  topic: string;
  cardTexts: string[];
  cardIndex: number;
  communityName: string;
  onCardTextsChange: (cardTexts: string[]) => void;
  onAddCard: () => void;
  onSkipAhead: () => void;
}

export function AddCardsStep({
  topic,
  cardTexts,
  cardIndex,
  communityName,
  onCardTextsChange,
  onAddCard,
  onSkipAhead,
}: AddCardsStepProps) {
  const { t } = useTranslation(["cardDeckCreation"]);
  const { membersLabel } = useCommunityNoun(communityName);
  const [openerKeysByPrompt] = useState(pickOpenerKeysByPrompt);
  const cardTextRef = useRef<HTMLTextAreaElement>(null);

  const helperPrompt = HELPER_PROMPTS[cardIndex];
  const shownOpeners = openerKeysByPrompt[helperPrompt].map(
    (openerKey) => t(`openers.${helperPrompt}.${openerKey}`),
  );
  const headingText = t(`prompts.${helperPrompt}`);

  const cardText = cardTexts[cardIndex] ?? "";
  const isCardBlank = cardText.trim() === "";
  const cardsBehindCount = cleanHotTakes(
    removeHotTake(cardTexts, cardIndex),
  ).length;
  const isSkipAheadDisabled = isCardBlank && cardsBehindCount === 0;

  useCursorAtEnd(cardTextRef);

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
      <p className={TOPIC_LABEL_CLASS_NAME}>{topic}</p>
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
        <p className={FOOTNOTE_CLASS_NAME}>
          {_.upperFirst(t("voteFootnote", { members: membersLabel }))}
        </p>
      </CardPile>
      {isCardBlank && (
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
          className={cn(SECONDARY_BUTTON_CLASS_NAME, "flex-1")}
        >
          {t("skipAhead")}
        </Button>
        <Button
          type="button"
          disabled={isCardBlank}
          onClick={handleAddCard}
          className={cn(PRIMARY_BUTTON_CLASS_NAME, "flex-1")}
        >
          {t("addCard")}
        </Button>
      </div>
    </div>
  );
}
