import { useRef, useState, type ChangeEvent } from "react";
import { useTranslation } from "react-i18next";
import type { SubHeard } from "../../../types";
import { MIN_TOPIC_LENGTH } from "../../create-room/create-post-utils";
import { Button } from "../../ui/button";
import { cn } from "../../ui/utils";
import { useCursorAtEnd } from "../../../hooks/useCursorAtEnd";
import { PRIMARY_BUTTON_CLASS_NAME } from "../class-names";
import { CommunityChip } from "../CommunityChip";
import { CommunityPickerSheet } from "../CommunityPickerSheet";
import { DescriptionField } from "../DescriptionField";

const TOPIC_MAX_LENGTH = 200;
const TOPIC_FIELD_ID = "deck-maker-topic";
const LABEL_CLASS_NAME =
  "secondary-text-strong shrink-0 text-sm font-semibold";
const TOPIC_FIELD_CLASS_NAME =
  "dark-text field-sizing-content min-h-24 w-full resize-none bg-transparent text-[28px] leading-[1.2] font-bold tracking-tight outline-none placeholder:text-muted-foreground";

interface TopicStepProps {
  topic: string;
  description: string;
  communityName: string;
  userId: string;
  isInEvent: boolean;
  onTopicChange: (topic: string) => void;
  onDescriptionChange: (description: string) => void;
  onCommunityNameChange: (communityName: string) => void;
  onLoadCommunities: () => Promise<SubHeard[]>;
  onNext: () => void;
}

export function TopicStep({
  topic,
  description,
  communityName,
  userId,
  isInEvent,
  onTopicChange,
  onDescriptionChange,
  onCommunityNameChange,
  onLoadCommunities,
  onNext,
}: TopicStepProps) {
  const { t } = useTranslation(["cardDeckCreation"]);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [advanceAfterPick, setAdvanceAfterPick] = useState(false);
  const topicRef = useRef<HTMLTextAreaElement>(null);
  const isTopicTooShort =
    topic.trim().length < MIN_TOPIC_LENGTH;
  const needsCommunity = !isInEvent && communityName === "";

  useCursorAtEnd(topicRef);

  const handleTopicChange = (
    event: ChangeEvent<HTMLTextAreaElement>,
  ) => {
    onTopicChange(event.target.value);
  };

  const handleChipClick = () => {
    setAdvanceAfterPick(false);
    setIsPickerOpen(true);
  };

  const handleNext = () => {
    if (needsCommunity) {
      setAdvanceAfterPick(true);
      setIsPickerOpen(true);
    } else {
      onNext();
    }
  };

  const handleSelectCommunity = (selectedCommunityName: string) => {
    onCommunityNameChange(selectedCommunityName);
    setIsPickerOpen(false);
    if (advanceAfterPick) onNext();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <label
        htmlFor={TOPIC_FIELD_ID}
        className={LABEL_CLASS_NAME}
      >
        {t("topicLabel")}
      </label>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <textarea
          ref={topicRef}
          id={TOPIC_FIELD_ID}
          autoFocus
          placeholder={t("topicPlaceholder")}
          maxLength={TOPIC_MAX_LENGTH}
          rows={4}
          value={topic}
          onChange={handleTopicChange}
          className={TOPIC_FIELD_CLASS_NAME}
        />
        <DescriptionField
          description={description}
          onDescriptionChange={onDescriptionChange}
        />
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {!isInEvent && (
          <CommunityChip
            communityName={communityName}
            onClick={handleChipClick}
          />
        )}
        <Button
          type="button"
          disabled={isTopicTooShort}
          onClick={handleNext}
          className={cn(
            PRIMARY_BUTTON_CLASS_NAME,
            "ml-auto w-32 shrink-0",
          )}
        >
          {t("next")}
        </Button>
      </div>
      <CommunityPickerSheet
        open={isPickerOpen}
        selectedCommunityName={communityName}
        userId={userId}
        onLoadCommunities={onLoadCommunities}
        onSelectCommunity={handleSelectCommunity}
        onOpenChange={setIsPickerOpen}
      />
    </div>
  );
}
