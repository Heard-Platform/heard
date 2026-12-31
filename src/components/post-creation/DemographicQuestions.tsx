import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  isCustomDemographicQuestion,
  type NewCustomDemographicQuestion,
  type NewDemographicQuestion,
  type StandardDemographicQuestionType,
} from "../../types";
import { hasDuplicates } from "../../utils/validation";
import {
  STANDARD_QUESTION_TYPES,
  createCustomQuestion,
  toggleStandardQuestion,
} from "../../utils/demographic-questions";
import { Button } from "../ui/button";
import { cn } from "../ui/utils";
import { CustomDemographicQuestion } from "./CustomDemographicQuestion";

const SECTION_CLASS_NAME =
  "normal-bg card-option-border dark-text flex shrink-0 flex-col gap-2.5 rounded-2xl border px-3.5 py-3";
const STANDARD_QUESTION_CLASS_NAME =
  "card-option-border h-11 rounded-full px-3.5 text-sm font-semibold";
const ADD_QUESTION_CLASS_NAME =
  "card-add-option-border dark-text h-11 rounded-2xl border-[1.5px] border-dashed bg-transparent text-sm font-semibold";

interface DemographicQuestionsProps {
  questions: NewDemographicQuestion[];
  onQuestionsChange: (questions: NewDemographicQuestion[]) => void;
}

export function DemographicQuestions({
  questions,
  onQuestionsChange,
}: DemographicQuestionsProps) {
  const { t } = useTranslation(["demographicQuestions"]);
  const customQuestions = questions.filter(isCustomDemographicQuestion);
  const customQuestionTexts = customQuestions.map(({ text }) => text);

  const handleToggleStandardQuestion = (
    type: StandardDemographicQuestionType,
  ) => {
    onQuestionsChange(toggleStandardQuestion(questions, type));
  };

  const handleAddCustomQuestion = () => {
    onQuestionsChange([...questions, createCustomQuestion()]);
  };

  const handleCustomQuestionChange = (
    newQuestion: NewCustomDemographicQuestion,
  ) => {
    onQuestionsChange(
      questions.map((question) =>
        question.draftId === newQuestion.draftId
          ? newQuestion
          : question,
      ),
    );
  };

  const handleRemoveCustomQuestion = (draftId: string) => {
    onQuestionsChange(
      questions.filter((question) => question.draftId !== draftId),
    );
  };

  return (
    <section className={SECTION_CLASS_NAME}>
      <div>
        <h3 className="text-[15px] font-semibold">{t("title")}</h3>
        <p className="secondary-text-strong text-[13px] leading-snug">
          {t("description")}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {STANDARD_QUESTION_TYPES.map((type) => {
          const isSelected = questions.some(
            (question) => question.type === type,
          );

          return (
            <Button
              key={type}
              type="button"
              variant="outline"
              aria-pressed={isSelected}
              onClick={() => handleToggleStandardQuestion(type)}
              className={cn(
                STANDARD_QUESTION_CLASS_NAME,
                isSelected
                  ? "dark-bg normal-text"
                  : "normal-bg dark-text",
              )}
            >
              {t(`standardQuestions.${type}`)}
            </Button>
          );
        })}
      </div>
      {customQuestions.map((question, index) => (
        <CustomDemographicQuestion
          key={question.draftId}
          question={question}
          questionNumber={index + 1}
          isDuplicate={hasDuplicates(
            question.text,
            customQuestionTexts,
          )}
          onQuestionChange={handleCustomQuestionChange}
          onRemove={() => handleRemoveCustomQuestion(question.draftId)}
        />
      ))}
      <Button
        type="button"
        variant="outline"
        onClick={handleAddCustomQuestion}
        className={ADD_QUESTION_CLASS_NAME}
      >
        <Plus aria-hidden="true" className="size-4" />
        {t("addQuestion")}
      </Button>
    </section>
  );
}
