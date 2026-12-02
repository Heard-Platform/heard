import { useState } from "react";
import type {
  EventPostCard,
  ModeratorAction,
  Statement,
} from "../types";
import { ControlBar } from "../components/events/display/stage/ControlBar";
import { Stage } from "../components/events/display/stage/Stage";
import type { DisplayMode } from "../utils/display-stage";
import { useIdle } from "../hooks/useIdle";
import { ProjectorFrame } from "./ProjectorFrame";
import { StoryContainer } from "./StoryContainer";

const STARTED_AT = 1_000;
const JOIN_URL = "https://heard.vote/prgn";
const JOIN_LABEL = "heard.vote/prgn";
const TOPIC = "Your hopes for the country in 2027";
const CONTROLS_HIDE_AFTER_IDLE_MS = 1000;

interface StatementSeed {
  text: string;
  agrees: number;
  disagrees: number;
  passes: number;
  superAgrees?: number;
  isFromTheRoom?: boolean;
}

const toStatement = (seed: StatementSeed, index: number): Statement =>
  ({
    id: `statement-${index}`,
    roomId: "room",
    text: seed.text,
    author: seed.isFromTheRoom ? `attendee-${index}` : "host",
    agrees: seed.agrees,
    disagrees: seed.disagrees,
    passes: seed.passes,
    superAgrees: seed.superAgrees ?? 0,
    timestamp: seed.isFromTheRoom ? STARTED_AT + index : index,
    round: 1,
    voters: {},
  }) as Statement;

const STATEMENT_SEEDS: StatementSeed[] = [
  {
    text:
      "By the end of 2027, I hope one big bill passes with votes from both parties.",
    agrees: 30,
    disagrees: 16,
    passes: 6,
    superAgrees: 4,
  },
  {
    text: "My biggest hope for 2027 is lower rent, not lower taxes.",
    agrees: 23,
    disagrees: 22,
    passes: 4,
  },
  {
    text: "In 2027 I want to know my neighbors better than my senators.",
    agrees: 29,
    disagrees: 11,
    passes: 4,
    isFromTheRoom: true,
  },
  {
    text:
      "In 2027 I hope we stop treating every election like the end of the world.",
    agrees: 15,
    disagrees: 16,
    passes: 7,
    isFromTheRoom: true,
  },
  {
    text: "Local news needs to make a comeback in 2027.",
    agrees: 21,
    disagrees: 3,
    passes: 5,
  },
];

const EXTRA_STATEMENT_TEXTS = [
  "Public transit should be free in every big city.",
  "I'd rather volunteer locally than donate to a national campaign.",
  "Our schools need more counselors, not more tests.",
  "Every town should have a public library open on Sundays.",
  "I trust my mayor more than anyone in Congress.",
  "We should vote on weekends.",
  "Social media made me care less about politics.",
  "I'll go to at least one local meeting in 2027.",
  "Housing near transit should be legal everywhere.",
  "My block would be better with more trees.",
];

const STATEMENTS = STATEMENT_SEEDS.map(toStatement);

const MANY_STATEMENTS = [
  ...STATEMENT_SEEDS,
  ...EXTRA_STATEMENT_TEXTS.map((text, index) => ({
    text,
    agrees: 10 + ((index * 7) % 25),
    disagrees: 4 + ((index * 5) % 20),
    passes: 2 + (index % 6),
    isFromTheRoom: index % 3 === 0,
  })),
].map(toStatement);

const PICKER_CARD: EventPostCard = {
  type: "picker",
  id: "picker-energy",
  text: "Should Democrats be more aggressive, cooperative or agile?",
  author: { kind: "participant", animal: "sloth" },
  selection: "one",
  layout: "list",
  options: [
    { id: "economy", label: "Louder on the economy", pickCount: 34 },
    { id: "agile", label: "Agile", pickCount: 28 },
    { id: "aggressive", label: "Aggressive", pickCount: 16 },
    { id: "cooperative", label: "Cooperative", pickCount: 12 },
    { id: "local", label: "Win local races first", pickCount: 10 },
  ],
  responderCount: 81,
  createdAt: STARTED_AT + 50,
};

const CLOUD_CARD: EventPostCard = {
  type: "picker",
  id: "picker-year-words",
  text: "Pick the words for how 2026 felt",
  author: { kind: "host" },
  selection: "any",
  layout: "cloud",
  options: [
    { id: "exhausting", label: "Exhausting", pickCount: 24 },
    { id: "hopeful", label: "Hopeful", pickCount: 17 },
    { id: "fast", label: "Fast", pickCount: 12 },
    { id: "chaotic", label: "Chaotic", pickCount: 19 },
    { id: "growing", label: "Growing", pickCount: 8 },
    { id: "lonely", label: "Lonely", pickCount: 5 },
  ],
  responderCount: 41,
  createdAt: STARTED_AT,
};

const SLIDER_CARD: EventPostCard = {
  type: "slider",
  id: "slider-hopeful",
  text: "How hopeful are you about the country in 2027?",
  author: { kind: "host" },
  lowLabel: "Not at all",
  highLabel: "Very",
  answerCountsByValue: [1, 1, 2, 3, 5, 7, 8, 7, 6, 4, 3],
  createdAt: STARTED_AT,
};

const RANKER_CARD: EventPostCard = {
  type: "ranker",
  id: "ranker-priorities",
  text: "Rank what matters most to you next year",
  author: { kind: "participant", animal: "koala" },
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
  createdAt: STARTED_AT + 40,
};

const CARDS = [PICKER_CARD, SLIDER_CARD, CLOUD_CARD, RANKER_CARD];

const MANY_CARDS = [
  ...CARDS,
  ...CARDS.map((card) => ({ ...card, id: `${card.id}-again` })),
  ...CARDS.slice(0, 2).map((card) => ({
    ...card,
    id: `${card.id}-third`,
  })),
];

interface StageStoryCase {
  statements: Statement[];
  cards: EventPostCard[];
  startingMode: DisplayMode;
  startingSpotlightCardId?: string;
  isVotingPaused?: boolean;
  isLastPost?: boolean;
}

function PlayableStage({ storyCase }: { storyCase: StageStoryCase }) {
  const [mode, setMode] = useState(storyCase.startingMode);
  const [spotlightCardId, setSpotlightCardId] = useState<
    string | null
  >(storyCase.startingSpotlightCardId ?? null);
  const [isVotingPaused, setIsVotingPaused] = useState(
    storyCase.isVotingPaused ?? false,
  );
  const { isIdle, resetIdleTimer } = useIdle(
    CONTROLS_HIDE_AFTER_IDLE_MS,
  );

  const handleModeChange = (nextMode: DisplayMode) => {
    setMode(nextMode);
    setSpotlightCardId(null);
  };

  const handleAction = (action: ModeratorAction) => {
    if (action === "pause") setIsVotingPaused(true);
    if (action === "resume") setIsVotingPaused(false);
  };

  return (
    <ProjectorFrame>
      <div
        onPointerMove={resetIdleTimer}
        onPointerDown={resetIdleTimer}
        className="absolute inset-0"
      >
        <Stage
          title={TOPIC}
          topicPosition={storyCase.isLastPost ? 4 : 2}
          topicCount={4}
          statements={storyCase.statements}
          cards={storyCase.cards}
          startedAt={STARTED_AT}
          mode={mode}
          spotlightCardId={spotlightCardId}
          isVotingPaused={isVotingPaused}
          peopleHere={52}
          joinUrl={JOIN_URL}
          joinLabel={JOIN_LABEL}
          onSpotlightCard={setSpotlightCardId}
          onCloseSpotlight={() => setSpotlightCardId(null)}
        />
        <ControlBar
          mode={mode}
          isVotingPaused={isVotingPaused}
          peopleHere={52}
          finishedCurrentPost={31}
          canGoBack={true}
          isLastPost={storyCase.isLastPost ?? false}
          isHidden={isIdle}
          isBusy={false}
          onModeChange={handleModeChange}
          onAction={handleAction}
          onEndRequest={() => {}}
          onShowAudienceBreakdown={() => {}}
          onHideScreen={() => {}}
        />
      </div>
    </ProjectorFrame>
  );
}

const STORY_DESCRIPTION =
  "The live event display in the showrunner style: ticker, topic, QR, then Statements, Feed or Highlights. Click a statement or a feed card to show it full screen.";

export function DisplayStageStory() {
  return (
    <StoryContainer
      title="Display Stage"
      description={STORY_DESCRIPTION}
      variants={[
        {
          id: "statements",
          label: "Statements",
          children: (
            <PlayableStage
              storyCase={{
                statements: STATEMENTS,
                cards: CARDS,
                startingMode: "statements",
              }}
            />
          ),
        },
        {
          id: "many-statements",
          label: "15 statements",
          description: "Scrolls inside the display.",
          children: (
            <PlayableStage
              storyCase={{
                statements: MANY_STATEMENTS,
                cards: CARDS,
                startingMode: "statements",
              }}
            />
          ),
        },
        {
          id: "feed",
          label: "Feed",
          description:
            "Statements and every card type. Click a card to show it full screen.",
          children: (
            <PlayableStage
              storyCase={{
                statements: STATEMENTS,
                cards: CARDS,
                startingMode: "feed",
              }}
            />
          ),
        },
        {
          id: "many-cards",
          label: "Feed, many cards",
          description: "Fifteen statements and ten cards; scrolls.",
          children: (
            <PlayableStage
              storyCase={{
                statements: MANY_STATEMENTS,
                cards: MANY_CARDS,
                startingMode: "feed",
              }}
            />
          ),
        },
        {
          id: "highlights",
          label: "Highlights",
          description: "Rotates every 8 seconds.",
          children: (
            <PlayableStage
              storyCase={{
                statements: STATEMENTS,
                cards: CARDS,
                startingMode: "highlights",
              }}
            />
          ),
        },
        {
          id: "spotlight-statement",
          label: "Spotlight: statement",
          children: (
            <PlayableStage
              storyCase={{
                statements: STATEMENTS,
                cards: CARDS,
                startingMode: "feed",
                startingSpotlightCardId: "statement-0",
              }}
            />
          ),
        },
        {
          id: "spotlight-picker",
          label: "Spotlight: pick",
          children: (
            <PlayableStage
              storyCase={{
                statements: STATEMENTS,
                cards: CARDS,
                startingMode: "feed",
                startingSpotlightCardId: PICKER_CARD.id,
              }}
            />
          ),
        },
        {
          id: "paused-last",
          label: "Paused, last topic",
          children: (
            <PlayableStage
              storyCase={{
                statements: STATEMENTS,
                cards: CARDS,
                startingMode: "statements",
                isVotingPaused: true,
                isLastPost: true,
              }}
            />
          ),
        },
        {
          id: "empty",
          label: "No statements yet",
          children: (
            <PlayableStage
              storyCase={{
                statements: [],
                cards: [],
                startingMode: "statements",
              }}
            />
          ),
        },
      ]}
    />
  );
}
