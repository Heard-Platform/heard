import { useRef, type ChangeEvent } from "react";
import { useTranslation } from "react-i18next";
import { MIN_TOPIC_LENGTH } from "../../create-room/create-post-utils";
import { Button } from "../../ui/button";
import { cn } from "../../ui/utils";
import { useCursorAtEnd } from "../../../hooks/useCursorAtEnd";
import { PRIMARY_BUTTON_CLASS_NAME } from "../class-names";

const TOPIC_MAX_LENGTH = 200;
const TOPIC_FIELD_ID = "deck-maker-topic";
const LABEL_CLASS_NAME =
  "secondary-text-strong shrink-0 text-sm font-semibold";
const TOPIC_FIELD_CLASS_NAME =
  "dark-text field-sizing-content min-h-24 w-full resize-none bg-transparent text-[28px] leading-[1.2] font-bold tracking-tight outline-none placeholder:text-muted-foreground";

interface TopicStepProps {
  topic: string;
  onTopicChange: (topic: string) => void;
  onNext: () => void;
}

export function TopicStep({
  topic,
  onTopicChange,
  onNext,
}: TopicStepProps) {
  const { t } = useTranslation(["cardDeckCreation"]);
  const topicRef = useRef<HTMLTextAreaElement>(null);
  const isTopicTooShort =
    topic.trim().length < MIN_TOPIC_LENGTH;

  useCursorAtEnd(topicRef);

  const handleTopicChange = (
    event: ChangeEvent<HTMLTextAreaElement>,
  ) => {
    onTopicChange(event.target.value);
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
      </div>
      <Button
        type="button"
        disabled={isTopicTooShort}
        onClick={onNext}
        className={cn(
          PRIMARY_BUTTON_CLASS_NAME,
          "w-32 shrink-0 self-end",
        )}
      >
        {t("next")}
      </Button>
    </div>
  );
}
