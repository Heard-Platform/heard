import { useState } from "react";
// @ts-ignore
import { toast } from "sonner@2.0.3";
import { CreatePostFrame } from "../components/create-room/CreatePostFrame";
import { STATEMENT_MAX_LENGTH } from "../components/events/constants";
import { DeckMakerFlow } from "../components/post-creation/card-deck/DeckMakerFlow";
import { ReviewCardsStep } from "../components/post-creation/card-deck/ReviewCardsStep";
import { TopicStep } from "../components/post-creation/card-deck/TopicStep";
import { Toaster } from "../components/ui/sonner";
import { PhoneFrame } from "./PhoneFrame";
import { StoryContainer } from "./StoryContainer";

const COMMUNITY_NAME = "van-ness";
const TOPIC = "What should DC do about the rats?";
const LONG_TOPIC =
  "What should DC do about the rats that keep taking over the alleys behind the restaurants on 18th Street every single summer, even after the city added new trash cans and more weekend pickup last year?";
const CARD_TEXTS = [
  "We should make restaurants lock up their trash.",
  "It's fine to have a few rats in a big city.",
  "Honestly, the rats were here first.",
  "I wish the city picked up trash more often.",
  "The problem is the alleys, not the restaurants.",
  "We should bring in more barn cats.",
  "Nobody wants to pay more for trash pickup.",
  "People forget that we leave our own bags out too.",
];
const LONGEST_CARD = "We should lock up all of the trash. "
  .repeat(20)
  .slice(0, STATEMENT_MAX_LENGTH);

const noop = () => {};

function FlowDemo() {
  const [playCount, setPlayCount] = useState(0);

  const handleStartOver = () => {
    setPlayCount(playCount + 1);
  };

  const handleReview = (topic: string, cardTexts: string[]) => {
    toast(topic, { description: cardTexts.join(" / ") });
  };

  return (
    <PhoneFrame>
      <DeckMakerFlow
        key={playCount}
        communityName={COMMUNITY_NAME}
        onClose={handleStartOver}
        onReview={handleReview}
      />
    </PhoneFrame>
  );
}

function TopicDemo({ initialTopic = "" }) {
  const [topic, setTopic] = useState(initialTopic);

  return (
    <PhoneFrame>
      <CreatePostFrame tone="paper" onClose={noop}>
        <TopicStep
          topic={topic}
          onTopicChange={setTopic}
          onNext={() => toast("Next")}
        />
      </CreatePostFrame>
    </PhoneFrame>
  );
}

interface ReviewCardsDemoProps {
  topic?: string;
  initialCardTexts: string[];
}

function ReviewCardsDemo({
  topic = TOPIC,
  initialCardTexts,
}: ReviewCardsDemoProps) {
  const [cardTexts, setCardTexts] = useState(initialCardTexts);

  return (
    <PhoneFrame>
      <CreatePostFrame tone="paper" onBack={noop} onClose={noop}>
        <ReviewCardsStep
          topic={topic}
          cardTexts={cardTexts}
          communityName={COMMUNITY_NAME}
          onCardTextsChange={setCardTexts}
          onReview={() => toast("Review")}
        />
      </CreatePostFrame>
    </PhoneFrame>
  );
}

export function DeckMakerStory() {
  return (
    <>
      <Toaster />
      <StoryContainer
        title="Deck Maker"
        description="Making a card deck: the topic, the helper prompts, then the deck."
        variants={[
          {
            id: "walkthrough",
            label: "Walkthrough",
            description:
              "Review shows what was written in a toast. Close starts over.",
            children: <FlowDemo />,
          },
          {
            id: "topic-empty",
            label: "Topic, empty",
            children: <TopicDemo />,
          },
          {
            id: "topic-long",
            label: "Topic, long",
            children: <TopicDemo initialTopic={LONG_TOPIC} />,
          },
          {
            id: "deck-1",
            label: "1 card",
            children: (
              <ReviewCardsDemo
                initialCardTexts={CARD_TEXTS.slice(0, 1)}
              />
            ),
          },
          {
            id: "deck-3",
            label: "3 cards",
            children: (
              <ReviewCardsDemo
                initialCardTexts={CARD_TEXTS.slice(0, 3)}
              />
            ),
          },
          {
            id: "deck-8",
            label: "8 cards",
            children: <ReviewCardsDemo initialCardTexts={CARD_TEXTS} />,
          },
          {
            id: "deck-longest",
            label: "Longest card",
            children: (
              <ReviewCardsDemo
                topic={LONG_TOPIC}
                initialCardTexts={[LONGEST_CARD, CARD_TEXTS[0]]}
              />
            ),
          },
        ]}
      />
    </>
  );
}
