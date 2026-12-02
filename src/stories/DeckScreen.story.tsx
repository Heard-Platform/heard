import { useState } from "react";
import {
  AttendeeFrame,
  AttendeeMessage,
} from "../components/events/attendee/AttendeeFrame";
import { DeckScreen } from "../components/events/attendee/DeckScreen";
import { Button } from "../components/ui/button";
import type { EventCard, NewEventCard } from "../types";
import { PhoneFrame } from "./PhoneFrame";
import { StoryContainer } from "./StoryContainer";

const POSTING_DELAY_MS = 900;
const noop = () => {};
const SLIDER_VALUE_COUNT = 11;
const STORY_DESCRIPTION =
  "The attendee deck at a live event: answer a card, see the room for 3 seconds, then the next card. Tap the bar to hold. + New opens the maker.";

const STATEMENT_CARD: EventCard = {
  type: "statement",
  id: "statement-bill",
  text:
    "By the end of 2027, I hope one big bill passes with votes from both parties.",
  author: { kind: "participant", animal: "koala" },
  voteCounts: { agree: 30, disagree: 16, pass: 6, superAgree: 3 },
};

const PICKER_CARD: EventCard = {
  type: "picker",
  id: "picker-town-wish",
  text: "What do you most want for your town in 2027?",
  author: { kind: "host" },
  selection: "one",
  layout: "list",
  options: [
    { id: "safer-streets", label: "Safer streets", pickCount: 9 },
    {
      id: "cheaper-housing",
      label: "Cheaper housing",
      pickCount: 21,
    },
    { id: "things-to-do", label: "More things to do", pickCount: 11 },
    { id: "better-transit", label: "Better transit", pickCount: 6 },
  ],
  responderCount: 47,
};

const SLIDER_CARD: EventCard = {
  type: "slider",
  id: "slider-hopeful",
  text: "How hopeful are you about the country in 2027?",
  author: { kind: "participant", animal: "panda" },
  lowLabel: "Not at all",
  highLabel: "Very",
  answerCountsByValue: [1, 2, 3, 4, 6, 9, 8, 6, 4, 2, 1],
};

const RANKER_CARD: EventCard = {
  type: "ranker",
  id: "ranker-priorities",
  text: "Rank what matters most to you next year",
  author: { kind: "host" },
  options: [
    { id: "rent", label: "Lower rent", rankCounts: [18, 10, 6] },
    {
      id: "groceries",
      label: "Cheaper groceries",
      rankCounts: [12, 15, 7],
    },
    {
      id: "fighting",
      label: "Less political fighting",
      rankCounts: [4, 9, 21],
    },
  ],
  responderCount: 34,
};

const SECOND_STATEMENT_CARD: EventCard = {
  type: "statement",
  id: "statement-rent",
  text: "My biggest hope for 2027 is lower rent, not lower taxes.",
  author: { kind: "participant", animal: "monkey" },
  voteCounts: { agree: 23, disagree: 22, pass: 4, superAgree: 0 },
};

const MIXED_DECK: EventCard[] = [
  STATEMENT_CARD,
  PICKER_CARD,
  SLIDER_CARD,
  RANKER_CARD,
  SECOND_STATEMENT_CARD,
];

const toEventCard = (
  newCard: NewEventCard,
  position: number,
): EventCard => {
  const id = `added-${position}`;
  const author = { kind: "you" as const, animal: "koala" as const };
  switch (newCard.type) {
    case "statement":
      return {
        ...newCard,
        id,
        author,
        voteCounts: { agree: 0, disagree: 0, pass: 0, superAgree: 0 },
      };
    case "picker":
      return {
        type: "picker",
        id,
        text: newCard.text,
        author,
        selection: newCard.selection,
        layout: newCard.layout,
        options: newCard.optionLabels.map((label, index) => ({
          id: `${id}-option-${index}`,
          label,
          pickCount: 0,
        })),
        responderCount: 0,
      };
    case "ranker":
      return {
        type: "ranker",
        id,
        text: newCard.text,
        author,
        options: newCard.optionLabels.map((label, index) => ({
          id: `${id}-option-${index}`,
          label,
          rankCounts: newCard.optionLabels.map(() => 0),
        })),
        responderCount: 0,
      };
    case "slider":
      return {
        ...newCard,
        id,
        author,
        answerCountsByValue: Array(SLIDER_VALUE_COUNT).fill(0),
      };
  }
};

interface PlayableDeckProps {
  startingCards: EventCard[];
}

function PlayableDeck({ startingCards }: PlayableDeckProps) {
  const [cards, setCards] = useState(startingCards);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [round, setRound] = useState(0);

  const handleAnswer = () => {
    setAnsweredCount((count) => count + 1);
  };

  const handleAddCard = async (newCard: NewEventCard) => {
    await new Promise((resolve) =>
      setTimeout(resolve, POSTING_DELAY_MS),
    );
    setCards((current) => [
      ...current,
      toEventCard(newCard, current.length),
    ]);
    return true;
  };

  const handleStartOver = () => {
    setCards(startingCards);
    setAnsweredCount(0);
    setIsFinished(false);
    setRound(round + 1);
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <PhoneFrame>
        {isFinished ? (
          <AttendeeFrame>
            <div className="my-auto">
              <AttendeeMessage
                title="Deck finished"
                body="In the app this hands off to the waiting screen."
              />
            </div>
          </AttendeeFrame>
        ) : (
          <DeckScreen
            key={round}
            cards={cards}
            answeredCount={answeredCount}
            onAnswer={handleAnswer}
            onAddCard={handleAddCard}
            onRewrite={noop}
            onFinish={() => setIsFinished(true)}
          />
        )}
      </PhoneFrame>
      <Button variant="outline" size="sm" onClick={handleStartOver}>
        Start over
      </Button>
    </div>
  );
}

export function DeckScreenStory() {
  return (
    <StoryContainer
      title="Deck Screen"
      description={STORY_DESCRIPTION}
      variants={[
        {
          id: "mixed",
          label: "Mixed deck",
          description:
            "A statement, a pick, a slider, a rank, then another statement. Cards you add join the end of the deck.",
          children: <PlayableDeck startingCards={MIXED_DECK} />,
        },
        {
          id: "last-card",
          label: "Last card",
          description:
            "One card left: the bar says it's the last, then the deck finishes.",
          children: <PlayableDeck startingCards={[PICKER_CARD]} />,
        },
      ]}
    />
  );
}
