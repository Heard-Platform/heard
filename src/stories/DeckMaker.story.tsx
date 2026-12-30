import { useState } from "react";
// @ts-ignore
import { toast } from "sonner@2.0.3";
import { CreatePostFrame } from "../components/create-room/CreatePostFrame";
import { STATEMENT_MAX_LENGTH } from "../components/events/constants";
import { DeckMaker } from "../components/post-creation/card-deck/DeckMaker";
import { DeckMakerFlow } from "../components/post-creation/card-deck/DeckMakerFlow";
import { PreviewStep } from "../components/post-creation/card-deck/PreviewStep";
import { ReviewCardsStep } from "../components/post-creation/card-deck/ReviewCardsStep";
import { ShareDeckStep } from "../components/post-creation/card-deck/ShareDeckStep";
import { TopicStep } from "../components/post-creation/card-deck/TopicStep";
import { Button } from "../components/ui/button";
import { Toaster } from "../components/ui/sonner";
import type { DebateRoom, NewDebateRoom } from "../types";
import { mockRooms } from "./mockData";
import { PhoneFrame } from "./PhoneFrame";
import { StoryContainer } from "./StoryContainer";

const MOCK_DELAY_MS = 800;
const MOCK_EVENT_ID = 1;
const COMMUNITY_NAME = "van-ness";
const LONG_COMMUNITY_NAME =
  "friends-of-the-connecticut-avenue-pedestrian-plaza";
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

const wait = () =>
  new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));

const createMockRoom = async (
  newRoom: NewDebateRoom,
): Promise<DebateRoom> => {
  await wait();
  return { ...mockRooms[0], topic: newRoom.topic };
};

const failToCreateRoom = async (): Promise<DebateRoom> => {
  await wait();
  throw new Error("Pretend error: the post wasn't created");
};

interface FlowDemoProps {
  defaultTopic?: string;
  defaultSubHeard?: string;
  eventId?: number;
  onCreateRoom?: (newRoom: NewDebateRoom) => Promise<DebateRoom>;
}

function FlowDemo({
  onCreateRoom = createMockRoom,
  ...flowProps
}: FlowDemoProps) {
  const [playCount, setPlayCount] = useState(0);

  const handleStartOver = () => {
    setPlayCount(playCount + 1);
  };

  return (
    <PhoneFrame>
      <DeckMakerFlow
        key={playCount}
        {...flowProps}
        onClose={handleStartOver}
        onCreateRoom={onCreateRoom}
        onViewPost={() => toast("View your post")}
      />
    </PhoneFrame>
  );
}

function SheetDemo() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button type="button" onClick={() => setIsOpen(true)}>
        Open the deck maker
      </Button>
      <DeckMaker
        open={isOpen}
        defaultSubHeard={COMMUNITY_NAME}
        onOpenChange={setIsOpen}
        onCreateRoom={createMockRoom}
        onViewPost={() => toast("View your post")}
      />
    </>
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
          onPreview={() => toast("Preview")}
        />
      </CreatePostFrame>
    </PhoneFrame>
  );
}

interface PreviewDemoProps {
  topic?: string;
  cardTexts?: string[];
  communityName?: string;
}

function PreviewDemo({
  topic = TOPIC,
  cardTexts = CARD_TEXTS.slice(0, 3),
  communityName = COMMUNITY_NAME,
}: PreviewDemoProps) {
  return (
    <PhoneFrame>
      <CreatePostFrame tone="paper" onBack={noop} onClose={noop}>
        <PreviewStep
          topic={topic}
          cardTexts={cardTexts}
          communityName={communityName}
          canCreate
          isCreating={false}
          onCreate={() => toast("Add to the feed")}
        />
      </CreatePostFrame>
    </PhoneFrame>
  );
}

interface ShareDeckDemoProps {
  topic?: string;
  cardTexts?: string[];
  communityName?: string;
  isInEvent?: boolean;
}

function ShareDeckDemo({
  topic = TOPIC,
  cardTexts = CARD_TEXTS.slice(0, 3),
  communityName = COMMUNITY_NAME,
  isInEvent = false,
}: ShareDeckDemoProps) {
  return (
    <PhoneFrame>
      <ShareDeckStep
        roomId={mockRooms[0].id}
        topic={topic}
        cardTexts={cardTexts}
        communityName={communityName}
        isInEvent={isInEvent}
        onViewPost={() => toast("See it in the feed")}
      />
    </PhoneFrame>
  );
}

export function DeckMakerStory() {
  return (
    <>
      <Toaster />
      <StoryContainer
        title="Deck Maker"
        description="Making a card deck from start to finish: the topic, the cards, a preview, done. Nothing is really created here."
        variants={[
          {
            id: "walkthrough",
            label: "Walkthrough",
            description: "Close starts over.",
            children: <FlowDemo defaultSubHeard={COMMUNITY_NAME} />,
          },
          {
            id: "sheet",
            label: "Real sheet",
            description:
              "The full-height sheet. Try it on a phone with the keyboard up.",
            children: <SheetDemo />,
          },
          {
            id: "event",
            label: "Inside an event",
            description: "No community on the preview or the done screen.",
            children: (
              <FlowDemo
                defaultSubHeard={COMMUNITY_NAME}
                eventId={MOCK_EVENT_ID}
              />
            ),
          },
          {
            id: "create-fails",
            label: "Create fails",
            description:
              "Add to the feed shows an error and stays on the preview.",
            children: (
              <FlowDemo
                defaultTopic={TOPIC}
                defaultSubHeard={COMMUNITY_NAME}
                onCreateRoom={failToCreateRoom}
              />
            ),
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
          {
            id: "preview",
            label: "Preview",
            children: <PreviewDemo />,
          },
          {
            id: "preview-longest",
            label: "Preview, longest",
            children: (
              <PreviewDemo
                topic={LONG_TOPIC}
                cardTexts={[LONGEST_CARD, CARD_TEXTS[0]]}
                communityName={LONG_COMMUNITY_NAME}
              />
            ),
          },
          {
            id: "done",
            label: "Done",
            children: <ShareDeckDemo />,
          },
          {
            id: "done-1",
            label: "Done, 1 card",
            children: (
              <ShareDeckDemo cardTexts={CARD_TEXTS.slice(0, 1)} />
            ),
          },
          {
            id: "done-event",
            label: "Done, event",
            children: <ShareDeckDemo isInEvent />,
          },
          {
            id: "done-longest",
            label: "Done, longest",
            children: (
              <ShareDeckDemo
                topic={LONG_TOPIC}
                cardTexts={[LONGEST_CARD, CARD_TEXTS[0]]}
                communityName={LONG_COMMUNITY_NAME}
              />
            ),
          },
        ]}
      />
    </>
  );
}
