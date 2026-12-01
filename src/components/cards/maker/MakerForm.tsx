import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../ui/button";
import { Textarea } from "../../ui/textarea";
import {
  MakerChoiceChips,
  type MakerChoice,
} from "./MakerChoiceChips";
import {
  MakerOptionList,
  type MakerOptionMarker,
} from "./MakerOptionList";
import { MakerSlider } from "./MakerSlider";
import { MakerTypeTabs } from "./MakerTypeTabs";
import {
  QUESTION_MAX_LENGTH_BY_TYPE,
  MINIMUM_MAKER_OPTIONS,
  getCardDraftProblemMessageKey,
  findCardDraftProblem,
  hasOptions,
  type CardDraft,
} from "../../../utils/card-maker";
import type {
  EventPickerLayout,
  EventPickerSelection,
} from "../../../types";
import "../shared/cards.css";

const QUESTION_FIELD_CLASS_NAME =
  "dark-text card-option-border min-h-[68px] shrink-0 rounded-2xl border-[1.5px] bg-transparent px-3 py-2.5 text-base leading-snug md:text-base";
const STATEMENT_HINT_CLASS_NAME =
  "secondary-text-strong text-[13px] leading-snug";
const POST_BUTTON_CLASS_NAME =
  "card-primary-solid-bg h-[52px] w-full shrink-0 rounded-2xl text-base font-bold";

interface MakerFormProps {
  draft: CardDraft;
  statementPlaceholder: string;
  isPosting: boolean;
  onDraftChange: (draft: CardDraft) => void;
  onPost: () => void;
}

export function MakerForm({
  draft,
  statementPlaceholder,
  isPosting,
  onDraftChange,
  onPost,
}: MakerFormProps) {
  const { t } = useTranslation(["cardMaker"]);
  const draftProblem = findCardDraftProblem(draft);
  const problemMessageKey =
    getCardDraftProblemMessageKey(draftProblem);
  const isPostDisabled = draftProblem !== null || isPosting;
  const questionPlaceholder =
    draft.type === "statement"
      ? statementPlaceholder
      : t(`questionPlaceholder.${draft.type}`);
  const selectionChoices: MakerChoice<EventPickerSelection>[] = [
    { value: "one", label: t("selectionOne") },
    { value: "any", label: t("selectionAny") },
  ];
  const layoutChoices: MakerChoice<EventPickerLayout>[] = [
    { value: "list", label: t("layoutList") },
    { value: "cloud", label: t("layoutCloud") },
  ];

  const updateDraft = (changes: Partial<CardDraft>) => {
    onDraftChange({ ...draft, ...changes });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isPostDisabled) return;
    onPost();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex min-h-0 flex-1 flex-col gap-2.5"
    >
      <MakerTypeTabs
        selectedType={draft.type}
        onSelectType={(type) => updateDraft({ type })}
      />
      <Textarea
        aria-label={t(`questionLabel.${draft.type}`)}
        placeholder={questionPlaceholder}
        maxLength={QUESTION_MAX_LENGTH_BY_TYPE[draft.type]}
        rows={2}
        value={draft.text}
        onChange={(event) => updateDraft({ text: event.target.value })}
        className={QUESTION_FIELD_CLASS_NAME}
      />
      {draft.type === "statement" && (
        <p className={STATEMENT_HINT_CLASS_NAME}>
          {t("statementHint")}
        </p>
      )}
      {draft.type === "picker" && (
        <div className="flex items-center justify-between gap-2">
          <MakerChoiceChips
            label={t("selectionLabel")}
            choices={selectionChoices}
            selectedValue={draft.selection}
            onSelect={(selection) => updateDraft({ selection })}
          />
          <MakerChoiceChips
            label={t("layoutLabel")}
            choices={layoutChoices}
            selectedValue={draft.layout}
            onSelect={(layout) => updateDraft({ layout })}
          />
        </div>
      )}
      {hasOptions(draft.type) && (
        <MakerOptionList
          options={draft.options}
          marker={getOptionMarker(draft)}
          onOptionsChange={(options) => updateDraft({ options })}
        />
      )}
      {draft.type === "slider" && (
        <MakerSlider
          lowLabel={draft.lowLabel}
          highLabel={draft.highLabel}
          onLowLabelChange={(lowLabel) => updateDraft({ lowLabel })}
          onHighLabelChange={(highLabel) =>
            updateDraft({ highLabel })
          }
        />
      )}
      <div className="flex-1" />
      {problemMessageKey && (
        <p role="status" className="error-text text-[13px] font-semibold">
          {t(problemMessageKey, {
            minimumOptions: MINIMUM_MAKER_OPTIONS,
          })}
        </p>
      )}
      <Button
        type="submit"
        disabled={isPostDisabled}
        className={POST_BUTTON_CLASS_NAME}
      >
        {isPosting ? t("posting") : t("post")}
      </Button>
    </form>
  );
}

const getOptionMarker = (draft: CardDraft): MakerOptionMarker => {
  if (draft.type === "ranker") return "number";
  if (draft.selection === "one") return "circle";
  if (draft.selection === "any") return "square";
  throw new Error(`Unknown picker selection ${draft.selection}`);
};
