import { useState } from "react";
// @ts-ignore
import { toast } from "sonner@2.0.3";
import { CreatePostFrame } from "../components/create-room/CreatePostFrame";
import { DeckMakerFlow } from "../components/post-creation/card-deck/DeckMakerFlow";
import { TopicStep } from "../components/post-creation/card-deck/TopicStep";
import { Toaster } from "../components/ui/sonner";
import { PhoneFrame } from "./PhoneFrame";
import { StoryContainer } from "./StoryContainer";

const LONG_TOPIC =
  "What should DC do about the rats that keep taking over the alleys behind the restaurants on 18th Street every single summer, even after the city added new trash cans and more weekend pickup last year?";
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

export function DeckMakerStory() {
  return (
    <>
      <Toaster />
      <StoryContainer
        title="Deck Maker"
        description="Making a card deck: the topic, then the helper prompts."
        variants={[
          {
            id: "walkthrough",
            label: "Walkthrough",
            description:
              "The third card or Skip ahead shows what was written in a toast. Close starts over.",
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
        ]}
      />
    </>
  );
}
