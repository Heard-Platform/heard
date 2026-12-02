import { useState } from "react";
import { MakerForm } from "../components/cards/maker/MakerForm";
import { MakerSheet } from "../components/cards/maker/MakerSheet";
import { Button } from "../components/ui/button";
import {
  createMakerOption,
  createEmptyCardDraft,
  type CardDraft,
} from "../utils/card-maker";
import type { NewEventCard } from "../types";
import { PhoneFrame } from "./PhoneFrame";
import { StoryContainer } from "./StoryContainer";

const POSTING_DELAY_MS = 900;
const REWRITE_STATEMENT =
  "Holiday shopping starts way too early now.";

interface MakerStoryCase {
  label: string;
  draft: CardDraft;
  isAdding?: boolean;
}

const draftOf = (changes: Partial<CardDraft>): CardDraft => ({
  ...createEmptyCardDraft({ lowLabel: "Least", highLabel: "Most" }),
  ...changes,
});

const optionsOf = (labels: string[]) =>
  labels.map((label) => createMakerOption(label));

const EMPTY_CASES: MakerStoryCase[] = [
  { label: "Statement", draft: draftOf({ type: "statement" }) },
  { label: "Pick", draft: draftOf({ type: "picker" }) },
  { label: "Slider", draft: draftOf({ type: "slider" }) },
  { label: "Rank", draft: draftOf({ type: "ranker" }) },
];

const FILLED_CASES: MakerStoryCase[] = [
  {
    label: "Statement",
    draft: draftOf({
      type: "statement",
      text: "Our neighborhood needs more places to hang out.",
    }),
  },
  {
    label: "Pick one, list",
    draft: draftOf({
      type: "picker",
      text: "What should we tackle first?",
      options: optionsOf(["Housing costs", "Health care", "Transit"]),
    }),
  },
  {
    label: "Pick any, cloud",
    draft: draftOf({
      type: "picker",
      text: "Pick the words for how this year felt",
      selection: "any",
      layout: "cloud",
      options: optionsOf([
        "Exhausting",
        "Hopeful",
        "Fast",
        "Chaotic",
        "Growing",
        "Steady",
      ]),
    }),
  },
  {
    label: "Slider",
    draft: draftOf({
      type: "slider",
      text: "How hopeful are you about next year?",
      lowLabel: "Not at all",
      highLabel: "Very hopeful",
    }),
  },
  {
    label: "Rank",
    draft: draftOf({
      type: "ranker",
      text: "Rank what matters most to you",
      options: optionsOf([
        "Lower rent",
        "Cheaper groceries",
        "Less political fighting",
      ]),
    }),
  },
];

const PROBLEM_CASES: MakerStoryCase[] = [
  {
    label: "Too few options",
    draft: draftOf({
      type: "picker",
      text: "What should we tackle first?",
      options: optionsOf(["Housing costs"]),
    }),
  },
  {
    label: "Missing a slider label",
    draft: draftOf({
      type: "slider",
      text: "How hopeful are you about next year?",
      highLabel: "",
    }),
  },
  {
    label: "Adding",
    draft: FILLED_CASES[1].draft,
    isAdding: true,
  },
];

function EditableMakerForm({ storyCase }: { storyCase: MakerStoryCase }) {
  const [draft, setDraft] = useState(storyCase.draft);
  return (
    <PhoneFrame>
      <div className="normal-bg flex h-full flex-col px-5 py-4">
        <MakerForm
          draft={draft}
          questionPlaceholder="A hot dog is a sandwich."
          isAdding={storyCase.isAdding ?? false}
          onDraftChange={setDraft}
          onAdd={() => {}}
        />
      </div>
    </PhoneFrame>
  );
}

function MakerCases({ storyCases }: { storyCases: MakerStoryCase[] }) {
  return (
    <div className="flex flex-wrap gap-6">
      {storyCases.map((storyCase) => (
        <div
          key={storyCase.label}
          className="flex flex-col items-start gap-2"
        >
          <p className="text-sm font-semibold">{storyCase.label}</p>
          <EditableMakerForm storyCase={storyCase} />
        </div>
      ))}
    </div>
  );
}

function OpenableMakerSheet() {
  const [isOpen, setIsOpen] = useState(false);
  const [startingStatement, setStartingStatement] = useState<
    string | null
  >(null);
  const [lastAddedCard, setLastAddedCard] =
    useState<NewEventCard | null>(null);

  const handleAddCard = async (newCard: NewEventCard) => {
    await new Promise((resolve) =>
      setTimeout(resolve, POSTING_DELAY_MS),
    );
    setLastAddedCard(newCard);
    return true;
  };

  const handleOpenNew = () => {
    setStartingStatement(null);
    setIsOpen(true);
  };

  const handleOpenRewrite = () => {
    setStartingStatement(REWRITE_STATEMENT);
    setIsOpen(true);
  };

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex gap-2">
        <Button type="button" onClick={handleOpenNew}>
          + New
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleOpenRewrite}
        >
          Rewrite a statement
        </Button>
      </div>
      {lastAddedCard && (
        <pre className="max-w-md overflow-x-auto rounded-md border p-3 text-xs">
          {JSON.stringify(lastAddedCard, null, 2)}
        </pre>
      )}
      <MakerSheet
        isOpen={isOpen}
        startingStatement={startingStatement}
        onClose={() => setIsOpen(false)}
        onAddCard={handleAddCard}
      />
    </div>
  );
}

export function MakerSheetStory() {
  return (
    <StoryContainer
      title="Maker Sheet"
      description="Ask the room: write a statement, pick, slider or rank card. Pick and rank options drag to reorder."
      variants={[
        {
          id: "sheet",
          label: "Sheet",
          description:
            "Opens from + New, or from a statement's rewrite link with its text filled in. Adding takes a moment, then the sheet closes and shows what it sent.",
          children: <OpenableMakerSheet />,
        },
        {
          id: "empty",
          label: "Empty",
          children: <MakerCases storyCases={EMPTY_CASES} />,
        },
        {
          id: "filled",
          label: "Filled",
          children: <MakerCases storyCases={FILLED_CASES} />,
        },
        {
          id: "problems",
          label: "Problems and adding",
          children: <MakerCases storyCases={PROBLEM_CASES} />,
        },
      ]}
    />
  );
}
