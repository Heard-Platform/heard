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
import type {
  Cover,
  DebateRoom,
  NewDebateRoom,
  SubHeard,
} from "../types";
import { DEFAULT_END_DATE, type EndDate } from "../utils/end-date";
import {
  DEFAULT_MORE_OPTIONS,
  type MoreOptions,
} from "../utils/more-options";
import { ONE_DAY_MS } from "../utils/time";
import { mockRooms } from "./mockData";
import { PhoneFrame } from "./PhoneFrame";
import { StoryContainer } from "./StoryContainer";

const MOCK_DELAY_MS = 800;
const MOCK_EVENT_ID = 1;
const MOCK_USER_ID = "story-user";
const COMMUNITY_NAME = "van-ness";
const LONG_COMMUNITY_NAME =
  "friends-of-the-connecticut-avenue-pedestrian-plaza";
const COMMUNITIES: SubHeard[] = [
  COMMUNITY_NAME,
  "anacostia",
  "georgetown",
  "petworth",
  LONG_COMMUNITY_NAME,
  "columbia-heights",
  "capitol-hill",
  "brookland",
].map((name, index, names) => ({
  name,
  count: names.length - index - 1,
  adminId: MOCK_USER_ID,
  isPrivate: false,
  hostOnlyPosting: false,
}));
const TOPIC = "What should DC do about the rats?";
const LONG_TOPIC =
  "What should DC do about the rats that keep taking over the alleys behind the restaurants on 18th Street every single summer, even after the city added new trash cans and more weekend pickup last year?";
const DESCRIPTION =
  "The city starts its new trash plan in March.";
const LONG_DESCRIPTION =
  "The city starts its new trash plan in March, and the council votes on the budget for it next week. "
    .repeat(6)
    .slice(0, 500);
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

const PHOTO_COVER: Cover = {
  type: "image",
  url: "https://picsum.photos/id/237/800/500",
};
const YOUTUBE_COVER: Cover = {
  type: "youtube",
  url: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
};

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

const uploadMockImage = async (imageFile: File) => {
  await wait();
  return URL.createObjectURL(imageFile);
};

const failToUploadImage = async (): Promise<string> => {
  await wait();
  throw new Error("Pretend error: the photo didn't upload");
};

const loadMockCommunities = async () => {
  await wait();
  return COMMUNITIES;
};

const failToLoadCommunities = async (): Promise<SubHeard[]> => {
  await wait();
  throw new Error("Pretend error: the communities didn't load");
};

interface FlowDemoProps {
  defaultTopic?: string;
  defaultSubHeard?: string;
  eventId?: number;
  onCreateRoom?: (newRoom: NewDebateRoom) => Promise<DebateRoom>;
  onLoadCommunities?: () => Promise<SubHeard[]>;
  onUploadImage?: (imageFile: File) => Promise<string>;
}

function FlowDemo({
  onCreateRoom = createMockRoom,
  onLoadCommunities = loadMockCommunities,
  onUploadImage = uploadMockImage,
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
        userId={MOCK_USER_ID}
        onClose={handleStartOver}
        onCreateRoom={onCreateRoom}
        onLoadCommunities={onLoadCommunities}
        onUploadImage={onUploadImage}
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
        userId={MOCK_USER_ID}
        onOpenChange={setIsOpen}
        onCreateRoom={createMockRoom}
        onLoadCommunities={loadMockCommunities}
        onUploadImage={uploadMockImage}
        onViewPost={() => toast("View your post")}
      />
    </>
  );
}

function TopicDemo({
  initialTopic = "",
  initialDescription = "",
  initialCommunityName = COMMUNITY_NAME,
}) {
  const [topic, setTopic] = useState(initialTopic);
  const [description, setDescription] = useState(
    initialDescription,
  );
  const [communityName, setCommunityName] = useState(
    initialCommunityName,
  );

  return (
    <PhoneFrame>
      <CreatePostFrame tone="paper" onClose={noop}>
        <TopicStep
          topic={topic}
          description={description}
          communityName={communityName}
          userId={MOCK_USER_ID}
          isInEvent={false}
          onTopicChange={setTopic}
          onDescriptionChange={setDescription}
          onCommunityNameChange={setCommunityName}
          onLoadCommunities={loadMockCommunities}
          onNext={() => toast("Next")}
        />
      </CreatePostFrame>
    </PhoneFrame>
  );
}

interface ReviewCardsDemoProps {
  topic?: string;
  initialCover?: Cover | null;
  initialCardTexts: string[];
}

function ReviewCardsDemo({
  topic = TOPIC,
  initialCover = null,
  initialCardTexts,
}: ReviewCardsDemoProps) {
  const [cover, setCover] = useState(initialCover);
  const [cardTexts, setCardTexts] = useState(initialCardTexts);

  const handleImageUpload = (imageFile: File) => {
    setCover({
      type: "image",
      url: URL.createObjectURL(imageFile),
    });
  };

  return (
    <PhoneFrame>
      <CreatePostFrame tone="paper" onBack={noop} onClose={noop}>
        <ReviewCardsStep
          topic={topic}
          cover={cover}
          isUploadingImage={false}
          cardTexts={cardTexts}
          communityName={COMMUNITY_NAME}
          onImageUpload={handleImageUpload}
          onCoverChange={setCover}
          onCardTextsChange={setCardTexts}
          onPreview={() => toast("Preview")}
        />
      </CreatePostFrame>
    </PhoneFrame>
  );
}

interface PreviewDemoProps {
  initialEndDate?: EndDate;
  initialMoreOptions?: MoreOptions;
  topic?: string;
  description?: string;
  cover?: Cover | null;
  cardTexts?: string[];
  communityName?: string;
}

function PreviewDemo({
  topic = TOPIC,
  description = DESCRIPTION,
  cover = null,
  cardTexts = CARD_TEXTS.slice(0, 3),
  communityName = COMMUNITY_NAME,
  initialEndDate = DEFAULT_END_DATE,
  initialMoreOptions = DEFAULT_MORE_OPTIONS,
}: PreviewDemoProps) {
  const [endDate, setEndDate] = useState(initialEndDate);
  const [moreOptions, setMoreOptions] = useState(initialMoreOptions);

  return (
    <PhoneFrame>
      <CreatePostFrame tone="paper" onBack={noop} onClose={noop}>
        <PreviewStep
          topic={topic}
          description={description}
          cover={cover}
          cardTexts={cardTexts}
          communityName={communityName}
          endDate={endDate}
          moreOptions={moreOptions}
          canCreate
          isCreating={false}
          onEndDateChange={setEndDate}
          onMoreOptionsChange={setMoreOptions}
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
        description="Making a card deck from start to finish: the topic, the cards, a preview, done. Posts are pretend here, but starting a new community is real."
        variants={[
          {
            id: "walkthrough",
            label: "Walkthrough",
            description: "Close starts over.",
            children: <FlowDemo defaultSubHeard={COMMUNITY_NAME} />,
          },
          {
            id: "no-community",
            label: "No community",
            description:
              "Next opens the picker, and picking one carries on.",
            children: <FlowDemo defaultTopic={TOPIC} />,
          },
          {
            id: "communities-fail",
            label: "Communities don't load",
            children: (
              <FlowDemo
                defaultTopic={TOPIC}
                onLoadCommunities={failToLoadCommunities}
              />
            ),
          },
          {
            id: "sheet",
            label: "Real sheet",
            description:
              "The full-height sheet, starting with no community. Try it on a phone with the keyboard up.",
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
            id: "upload-fails",
            label: "Photo upload fails",
            description:
              "Choosing a photo on the review shows an error.",
            children: (
              <FlowDemo
                defaultTopic={TOPIC}
                defaultSubHeard={COMMUNITY_NAME}
                onUploadImage={failToUploadImage}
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
            children: (
              <TopicDemo
                initialTopic={LONG_TOPIC}
                initialDescription={LONG_DESCRIPTION}
                initialCommunityName={LONG_COMMUNITY_NAME}
              />
            ),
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
            id: "deck-photo",
            label: "Review, photo cover",
            children: (
              <ReviewCardsDemo
                initialCover={PHOTO_COVER}
                initialCardTexts={CARD_TEXTS.slice(0, 3)}
              />
            ),
          },
          {
            id: "deck-youtube",
            label: "Review, YouTube cover",
            children: (
              <ReviewCardsDemo
                initialCover={YOUTUBE_COVER}
                initialCardTexts={CARD_TEXTS.slice(0, 3)}
              />
            ),
          },
          {
            id: "preview",
            label: "Preview",
            children: <PreviewDemo />,
          },
          {
            id: "preview-photo",
            label: "Preview, photo cover",
            children: <PreviewDemo cover={PHOTO_COVER} />,
          },
          {
            id: "preview-youtube",
            label: "Preview, YouTube cover",
            children: <PreviewDemo cover={YOUTUBE_COVER} />,
          },
          {
            id: "preview-end-date",
            label: "Preview, custom end date",
            children: (
              <PreviewDemo
                initialEndDate={{
                  type: "date",
                  endTime: Date.now() + 10 * ONE_DAY_MS,
                }}
              />
            ),
          },
          {
            id: "preview-more-options",
            label: "Preview, options on",
            children: (
              <PreviewDemo
                initialMoreOptions={{
                  requiresAccount: true,
                  requiresCardApproval: true,
                  demographicQuestions: [],
                }}
              />
            ),
          },
          {
            id: "preview-demographic-questions",
            label: "Preview, questions on",
            children: (
              <PreviewDemo
                initialMoreOptions={{
                  ...DEFAULT_MORE_OPTIONS,
                  demographicQuestions: [
                    { draftId: "gender", type: "gender" },
                    {
                      draftId: "neighborhood",
                      type: "custom",
                      text: "What neighborhood do you live in?",
                      options: ["Shaw", "Petworth"],
                    },
                  ],
                }}
              />
            ),
          },
          {
            id: "preview-unfinished-question",
            label: "Preview, unfinished question",
            children: (
              <PreviewDemo
                initialMoreOptions={{
                  ...DEFAULT_MORE_OPTIONS,
                  demographicQuestions: [
                    {
                      draftId: "neighborhood",
                      type: "custom",
                      text: "What neighborhood do you live in?",
                      options: ["Shaw", ""],
                    },
                  ],
                }}
              />
            ),
          },
          {
            id: "preview-longest",
            label: "Preview, longest",
            children: (
              <PreviewDemo
                topic={LONG_TOPIC}
                description={LONG_DESCRIPTION}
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
