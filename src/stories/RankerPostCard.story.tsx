import type { EventRankerCard } from "../types";
import {
  FeedTileCases,
  ResultsCases,
  SpotlightCases,
  VotingCases,
  type PostCardStoryCase,
} from "./PostCardFrames";
import { StoryContainer } from "./StoryContainer";

const FOUR_OPTIONS: EventRankerCard = {
  type: "ranker",
  id: "ranker-neighborhood-fund",
  text: "Rank what your neighborhood should fund first",
  author: { kind: "participant", animal: "elephant" },
  options: [
    {
      id: "parks",
      label: "Parks and playgrounds",
      rankCounts: [12, 14, 10, 6],
    },
    {
      id: "sidewalks",
      label: "Sidewalk repair",
      rankCounts: [8, 10, 13, 11],
    },
    {
      id: "library-hours",
      label: "Longer library hours",
      rankCounts: [5, 9, 11, 17],
    },
    {
      id: "youth-programs",
      label: "Youth programs",
      rankCounts: [17, 9, 8, 8],
    },
  ],
  responderCount: 42,
};

const SIX_OPTIONS: EventRankerCard = {
  type: "ranker",
  id: "ranker-event-ideas",
  text: "Rank the ideas for our next community event, from the one you'd most want to come to down to the one you'd skip",
  author: { kind: "host" },
  options: [
    {
      id: "potluck",
      label: "Potluck",
      rankCounts: [9, 6, 5, 4, 3, 3],
    },
    {
      id: "cleanup",
      label: "Park cleanup morning",
      rankCounts: [4, 7, 6, 5, 4, 4],
    },
    {
      id: "movie",
      label: "Outdoor movie night",
      rankCounts: [8, 7, 4, 4, 4, 3],
    },
    {
      id: "trivia",
      label: "Trivia at the library",
      rankCounts: [3, 3, 6, 6, 6, 6],
    },
    {
      id: "market",
      label: "Makers market",
      rankCounts: [4, 4, 5, 6, 6, 5],
    },
    {
      id: "town-hall",
      label: "Town hall with the council",
      rankCounts: [2, 3, 4, 5, 7, 9],
    },
  ],
  responderCount: 30,
};

const WITH_NEW_OPTION: EventRankerCard = {
  ...FOUR_OPTIONS,
  id: "ranker-new-option",
  options: [
    ...FOUR_OPTIONS.options,
    {
      id: "street-trees",
      label: "Street trees",
      rankCounts: [0, 0, 0, 0],
    },
  ],
};

const UNRANKED: EventRankerCard = {
  type: "ranker",
  id: "ranker-unranked",
  text: "Rank the snacks for next time",
  author: { kind: "host" },
  options: [
    { id: "pizza", label: "Pizza", rankCounts: [0, 0, 0] },
    { id: "tacos", label: "Tacos", rankCounts: [0, 0, 0] },
    { id: "cookies", label: "Cookies", rankCounts: [0, 0, 0] },
  ],
  responderCount: 0,
};

const VOTING_CASES: PostCardStoryCase[] = [
  { label: "Four options", card: FOUR_OPTIONS },
  { label: "Six options, long question", card: SIX_OPTIONS },
];

const RESULTS_CASES: PostCardStoryCase[] = [
  {
    label: "Your ranking marked",
    card: FOUR_OPTIONS,
    yourAnswer: {
      type: "ranker",
      optionIds: [
        "youth-programs",
        "parks",
        "sidewalks",
        "library-hours",
      ],
    },
  },
  {
    label: "Option added after you ranked",
    card: WITH_NEW_OPTION,
    yourAnswer: {
      type: "ranker",
      optionIds: [
        "sidewalks",
        "parks",
        "youth-programs",
        "library-hours",
      ],
    },
  },
  { label: "Six options", card: SIX_OPTIONS },
  { label: "No rankings yet", card: UNRANKED },
];

const DISPLAY_CASES: PostCardStoryCase[] = [
  { label: "Four options", card: FOUR_OPTIONS },
  { label: "Six options", card: SIX_OPTIONS },
  { label: "No rankings yet", card: UNRANKED },
];

export function RankerPostCardStory() {
  return (
    <StoryContainer
      title="Ranker Post Card"
      description="Drag options into order. Results rank by average place."
      variants={[
        {
          id: "voting",
          label: "Voting",
          description:
            "Drag to reorder, then lock in to see the results.",
          children: <VotingCases storyCases={VOTING_CASES} />,
        },
        {
          id: "results",
          label: "Results",
          children: <ResultsCases storyCases={RESULTS_CASES} />,
        },
        {
          id: "display-spotlight",
          label: "Display spotlight",
          children: <SpotlightCases storyCases={DISPLAY_CASES} />,
        },
        {
          id: "display-feed",
          label: "Display feed",
          children: <FeedTileCases storyCases={DISPLAY_CASES} />,
        },
      ]}
    />
  );
}
