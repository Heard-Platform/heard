import { useState, type ChangeEvent } from "react";
import { Plus, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { NewCustomDemographicQuestion } from "../../types";
import { hasDuplicates } from "../../utils/validation";
import { isUnfinishedCustomQuestion } from "../../utils/demographic-questions";
import {
  MIN_CUSTOM_QUESTION_OPTIONS,
  hasIncompleteCustomQuestion,
} from "../create-room/create-post-utils";
import { Button } from "../ui/button";
import { cn } from "../ui/utils";
import { FIELD_CLASS_NAME } from "./class-names";

const QUESTION_CLASS_NAME =
  "card-option-border flex flex-col gap-2 rounded-2xl border p-2.5";
const REMOVE_BUTTON_CLASS_NAME =
  "secondary-text-strong size-11 shrink-0 rounded-full";
const ADD_ANSWER_CLASS_NAME =
  "secondary-text-strong h-11 self-start text-sm font-semibold has-[>svg]:px-1";

interface QuestionFieldProps {
  id: string;
  text: string;
  label: string;
  placeholder: string;
  removeLabel: string;
  errorText: string | null;
  shouldAutoFocus: boolean;
  onTextChange: (text: string) => void;
  onRemove: () => void;
}

function QuestionField({
  id,
  text,
  label,
  placeholder,
  removeLabel,
  errorText,
  shouldAutoFocus,
  onTextChange,
  onRemove,
}: QuestionFieldProps) {
  const errorId = `${id}-error`;
  const hasError = errorText !== null;

  const handleTextChange = (event: ChangeEvent<HTMLInputElement>) => {
    onTextChange(event.target.value);
  };

  return (
    <div>
      <div className="flex items-center gap-1">
        <input
          autoFocus={shouldAutoFocus}
          aria-label={label}
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
          placeholder={placeholder}
          value={text}
          onChange={handleTextChange}
          className={FIELD_CLASS_NAME}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={removeLabel}
          onClick={onRemove}
          className={REMOVE_BUTTON_CLASS_NAME}
        >
          <X aria-hidden="true" className="size-4" />
        </Button>
      </div>
      {hasError && (
        <p
          id={errorId}
          role="alert"
          className="attention-text mt-1 text-sm"
        >
          {errorText}
        </p>
      )}
    </div>
  );
}

interface CustomDemographicQuestionProps {
  question: NewCustomDemographicQuestion;
  questionNumber: number;
  isDuplicate: boolean;
  onQuestionChange: (question: NewCustomDemographicQuestion) => void;
  onRemove: () => void;
}

export function CustomDemographicQuestion({
  question,
  questionNumber,
  isDuplicate,
  onQuestionChange,
  onRemove,
}: CustomDemographicQuestionProps) {
  const { t } = useTranslation(["demographicQuestions"]);
  const { draftId, text, options } = question;
  const [wasLeftUnfinished] = useState(() =>
    isUnfinishedCustomQuestion(question),
  );
  const [autoFocusedOption, setAutoFocusedOption] = useState(
    wasLeftUnfinished && text !== "" ? options.indexOf("") : -1,
  );

  const handleTextChange = (newText: string) => {
    onQuestionChange({ ...question, text: newText });
  };

  const handleOptionChange = (index: number, newOption: string) => {
    onQuestionChange({
      ...question,
      options: options.map((option, i) =>
        i === index ? newOption : option,
      ),
    });
  };

  const handleAddOption = () => {
    setAutoFocusedOption(options.length);
    onQuestionChange({ ...question, options: [...options, ""] });
  };

  const handleRemoveOption = (index: number) => {
    onQuestionChange({
      ...question,
      options: options.filter((_option, i) => i !== index),
    });
  };

  return (
    <div
      role="group"
      aria-label={t("questionNumber", { number: questionNumber })}
      className={QUESTION_CLASS_NAME}
    >
      <QuestionField
        id={draftId}
        text={text}
        label={t("questionLabel")}
        placeholder={t("questionPlaceholder")}
        removeLabel={t("removeQuestion")}
        errorText={isDuplicate ? t("duplicateQuestion") : null}
        shouldAutoFocus={text === ""}
        onTextChange={handleTextChange}
        onRemove={onRemove}
      />
      {hasIncompleteCustomQuestion([question]) && (
        <p
          role={wasLeftUnfinished ? "alert" : undefined}
          className={cn(
            "text-[13px]",
            wasLeftUnfinished
              ? "attention-text"
              : "secondary-text-strong",
          )}
        >
          {t("incompleteQuestion", {
            minimum: MIN_CUSTOM_QUESTION_OPTIONS,
          })}
        </p>
      )}
      {options.map((option, index) => {
        const number = index + 1;

        return (
          <QuestionField
            key={index}
            id={`${draftId}-${index}`}
            text={option}
            label={t("answerLabel", { number })}
            placeholder={t("answerLabel", { number })}
            removeLabel={t("removeAnswer", { number })}
            errorText={
              hasDuplicates(option, options)
                ? t("duplicateAnswer")
                : null
            }
            shouldAutoFocus={index === autoFocusedOption}
            onTextChange={(newOption) =>
              handleOptionChange(index, newOption)
            }
            onRemove={() => handleRemoveOption(index)}
          />
        );
      })}
      <Button
        type="button"
        variant="ghost"
        onClick={handleAddOption}
        className={ADD_ANSWER_CLASS_NAME}
      >
        <Plus aria-hidden="true" className="size-4" />
        {t("addAnswer")}
      </Button>
    </div>
  );
}
