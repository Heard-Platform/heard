import { useState } from "react";
import { CreatePostFrame } from "../components/create-room/CreatePostFrame";
import { cleanHotTakes } from "../components/create-room/create-post-utils";
import { AddCardsStep } from "../components/post-creation/card-deck/AddCardsStep";
import { Button } from "../components/ui/button";
import { STATEMENT_MAX_LENGTH } from "../components/events/constants";
import { PhoneFrame } from "./PhoneFrame";
import { StoryContainer } from "./StoryContainer";

const QUESTION = "What should DC do about the rats?";
const LONG_QUESTION =
  "What should DC do about the rats that keep taking over the alleys behind the restaurants on 18th Street every single summer, even after the city added new trash cans and more weekend pickups last year?";
const ANSWER_CARD = "We should make restaurants lock up their trash.";
const DISAGREE_CARD = "It's fine to have a few rats in a big city.";
const UNSAID_CARD = "Honestly, the rats were here first.";
const LONGEST_CARD = "We should lock up all of the trash. "
  .repeat(20)
  .slice(0, STATEMENT_MAX_LENGTH);

interface AddCardsStepDemoProps {
  question?: string;
  initialCardTexts?: string[];
  initialCardIndex?: number;
}

function AddCardsStepDemo({
  question = QUESTION,
  initialCardTexts = [],
  initialCardIndex = 0,
}: AddCardsStepDemoProps) {
  const [cardTexts, setCardTexts] = useState(initialCardTexts);
  const [cardIndex, setCardIndex] = useState(initialCardIndex);
  const [hasSkippedAhead, setHasSkippedAhead] = useState(false);

  const handleBack = () => {
    setCardIndex(Math.max(cardIndex - 1, 0));
  };

  const handleStartOver = () => {
    setCardTexts([]);
    setCardIndex(0);
    setHasSkippedAhead(false);
  };

  if (hasSkippedAhead)
    return (
      <div className="flex flex-col items-start gap-3">
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {cleanHotTakes(cardTexts).map((cardText, index) => (
            <li key={index}>{cardText}</li>
          ))}
        </ol>
        <Button type="button" onClick={handleStartOver}>
          Start over
        </Button>
      </div>
    );

  return (
    <PhoneFrame>
      <CreatePostFrame
        tone="paper"
        onBack={handleBack}
        onClose={handleStartOver}
      >
        <AddCardsStep
          question={question}
          cardTexts={cardTexts}
          cardIndex={cardIndex}
          onCardTextsChange={setCardTexts}
          onAddCard={() => setCardIndex(cardIndex + 1)}
          onSkipAhead={() => setHasSkippedAhead(true)}
        />
      </CreatePostFrame>
    </PhoneFrame>
  );
}

export function AddCardsStepStory() {
  return (
    <StoryContainer
      title="Add Cards Step"
      description="Writing the cards for a new card deck: three helper prompts, one card each. After the third card, the question itself is the heading."
      variants={[
        {
          id: "play",
          label: "Play it through",
          description:
            "Add as many cards as you like, then tap Skip ahead to see them listed. Close starts over with the same openers; leave this tab and come back for new ones.",
          children: <AddCardsStepDemo />,
        },
        {
          id: "answer-typed",
          label: "Prompt 1, typed",
          children: <AddCardsStepDemo initialCardTexts={[ANSWER_CARD]} />,
        },
        {
          id: "disagree",
          label: "Prompt 2",
          children: (
            <AddCardsStepDemo
              initialCardTexts={[ANSWER_CARD]}
              initialCardIndex={1}
            />
          ),
        },
        {
          id: "disagree-typed",
          label: "Prompt 2, typed",
          children: (
            <AddCardsStepDemo
              initialCardTexts={[ANSWER_CARD, DISAGREE_CARD]}
              initialCardIndex={1}
            />
          ),
        },
        {
          id: "unsaid",
          label: "Prompt 3",
          children: (
            <AddCardsStepDemo
              initialCardTexts={[ANSWER_CARD, DISAGREE_CARD]}
              initialCardIndex={2}
            />
          ),
        },
        {
          id: "unsaid-typed",
          label: "Prompt 3, typed",
          children: (
            <AddCardsStepDemo
              initialCardTexts={[
                ANSWER_CARD,
                DISAGREE_CARD,
                UNSAID_CARD,
              ]}
              initialCardIndex={2}
            />
          ),
        },
        {
          id: "after-prompts",
          label: "After prompt 3",
          children: (
            <AddCardsStepDemo
              initialCardTexts={[
                ANSWER_CARD,
                DISAGREE_CARD,
                UNSAID_CARD,
              ]}
              initialCardIndex={3}
            />
          ),
        },
        {
          id: "longest",
          label: "Longest text",
          children: (
            <AddCardsStepDemo
              question={LONG_QUESTION}
              initialCardTexts={[ANSWER_CARD, LONGEST_CARD]}
              initialCardIndex={1}
            />
          ),
        },
        {
          id: "longest-after-prompts",
          label: "Longest, after prompt 3",
          children: (
            <AddCardsStepDemo
              question={LONG_QUESTION}
              initialCardTexts={[
                ANSWER_CARD,
                DISAGREE_CARD,
                UNSAID_CARD,
                LONGEST_CARD,
              ]}
              initialCardIndex={3}
            />
          ),
        },
      ]}
    />
  );
}
