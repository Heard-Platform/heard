import { useRef, useState } from "react";
import _ from "lodash";
import { Plus, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Cover } from "../../../types";
import {
  cleanHotTakes,
  removeHotTake,
} from "../../create-room/create-post-utils";
import { STATEMENT_MAX_LENGTH } from "../../events/constants";
import { Button } from "../../ui/button";
import { useCommunityNoun } from "../../../hooks/useCommunityNoun";
import { setCardTextAt } from "../../../utils/card-prompts";
import {
  HEADING_CLASS_NAME,
  PRIMARY_BUTTON_CLASS_NAME,
} from "../class-names";
import { CoverPickerSheet } from "../CoverPickerSheet";
import { CoverRow } from "../CoverRow";
import "../../cards/shared/cards.css";

const CARD_ROW_CLASS_NAME =
  "normal-bg card-option-border flex shrink-0 items-center gap-1 rounded-[14px] border pl-3.5";
const CARD_TEXT_CLASS_NAME =
  "dark-text field-sizing-content min-w-0 flex-1 resize-none bg-transparent py-2.5 text-base leading-5 font-semibold outline-none placeholder:text-muted-foreground";
const REMOVE_BUTTON_CLASS_NAME =
  "secondary-text-strong size-11 shrink-0 p-0";
const ADD_CARD_BUTTON_CLASS_NAME =
  "card-add-option-border dark-text h-12 shrink-0 rounded-[14px] border-[1.5px] border-dashed bg-transparent text-[15px] font-semibold";
const FOOTNOTE_CLASS_NAME =
  "secondary-text-strong shrink-0 text-center text-[13px]";

interface ReviewCardsStepProps {
  topic: string;
  cover: Cover | null;
  isUploadingImage: boolean;
  cardTexts: string[];
  communityName: string;
  onImageUpload: (imageFile: File) => void;
  onCoverChange: (cover: Cover | null) => void;
  onCardTextsChange: (cardTexts: string[]) => void;
  onPreview: () => void;
}

export function ReviewCardsStep({
  topic,
  cover,
  isUploadingImage,
  cardTexts,
  communityName,
  onImageUpload,
  onCoverChange,
  onCardTextsChange,
  onPreview,
}: ReviewCardsStepProps) {
  const { t } = useTranslation(["cardDeckCreation"]);
  const { otherMembersLabel } = useCommunityNoun(communityName);
  const [isCoverPickerOpen, setIsCoverPickerOpen] = useState(false);
  const lastCardRef = useRef<HTMLTextAreaElement>(null);
  const lastCardIndex = cardTexts.length - 1;
  const hasNoCards = cleanHotTakes(cardTexts).length === 0;

  const handleOpenCoverPicker = () => {
    setIsCoverPickerOpen(true);
  };

  const handleEditCard = (cardIndex: number, cardText: string) => {
    onCardTextsChange(setCardTextAt(cardTexts, cardIndex, cardText));
  };

  const handleAddCard = () => {
    const isLastCardBlank = cardTexts[lastCardIndex]?.trim() === "";
    if (isLastCardBlank) {
      lastCardRef.current?.focus();
    } else {
      onCardTextsChange([...cardTexts, ""]);
    }
  };

  const handleRemoveCard = (cardIndex: number) => {
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
    onCardTextsChange(removeHotTake(cardTexts, cardIndex));
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      <h3 className={HEADING_CLASS_NAME}>{topic}</h3>
      <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto">
        <CoverRow
          cover={cover}
          isUploadingImage={isUploadingImage}
          onClick={handleOpenCoverPicker}
        />
        {cardTexts.map((cardText, cardIndex) => (
          <div key={cardIndex} className={CARD_ROW_CLASS_NAME}>
            <textarea
              ref={
                cardIndex === lastCardIndex ? lastCardRef : undefined
              }
              autoFocus={cardText === ""}
              placeholder={t("cardPlaceholder")}
              aria-label={t("editCard", { position: cardIndex + 1 })}
              maxLength={STATEMENT_MAX_LENGTH}
              rows={2}
              value={cardText}
              onChange={(event) =>
                handleEditCard(cardIndex, event.target.value)
              }
              className={CARD_TEXT_CLASS_NAME}
            />
            <Button
              type="button"
              variant="ghost"
              aria-label={t("removeCard", {
                position: cardIndex + 1,
              })}
              onClick={() => handleRemoveCard(cardIndex)}
              className={REMOVE_BUTTON_CLASS_NAME}
            >
              <X className="size-[18px]" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={handleAddCard}
          className={ADD_CARD_BUTTON_CLASS_NAME}
        >
          <Plus className="size-4" />
          {t("addAnotherCard")}
        </Button>
      </div>
      <p className={FOOTNOTE_CLASS_NAME}>
        {_.upperFirst(
          t("othersCanAddCards", {
            otherMembers: otherMembersLabel,
          }),
        )}
      </p>
      <Button
        type="button"
        disabled={hasNoCards || isUploadingImage}
        onClick={onPreview}
        className={PRIMARY_BUTTON_CLASS_NAME}
      >
        {t("preview")}
      </Button>
      <CoverPickerSheet
        open={isCoverPickerOpen}
        cover={cover}
        isUploadingImage={isUploadingImage}
        onImageUpload={onImageUpload}
        onCoverChange={onCoverChange}
        onOpenChange={setIsCoverPickerOpen}
      />
    </div>
  );
}
