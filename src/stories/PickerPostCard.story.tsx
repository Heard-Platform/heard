import type { EventPickerCard } from "../types";
import {
  FeedTileCases,
  ResultsCases,
  SpotlightCases,
  VotingCases,
  type PostCardStoryCase,
} from "./PostCardFrames";
import { StoryContainer } from "./StoryContainer";

const PICK_ONE_LIST: EventPickerCard = {
  type: "picker",
  id: "picker-town-wish",
  text: "What do you most want for your town in 2027?",
  author: { kind: "participant", animal: "panda" },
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

const PICK_UP_TO_THREE_LIST: EventPickerCard = {
  type: "picker",
  id: "picker-traditions",
  text: "Which traditions are you keeping this year?",
  author: { kind: "host" },
  selection: "any",
  maximumPicks: 3,
  layout: "list",
  options: [
    { id: "big-dinner", label: "A big family dinner", pickCount: 34 },
    { id: "gift-swap", label: "Gift swap", pickCount: 18 },
    { id: "volunteering", label: "Volunteering", pickCount: 9 },
    { id: "travel-home", label: "Traveling home", pickCount: 22 },
    { id: "movie-marathon", label: "Movie marathon", pickCount: 15 },
  ],
  responderCount: 44,
};

const PICK_ANY_CLOUD: EventPickerCard = {
  type: "picker",
  id: "picker-year-words",
  text: "Pick the words for how 2026 felt",
  author: { kind: "you", animal: "koala" },
  selection: "any",
  layout: "cloud",
  options: [
    { id: "exhausting", label: "Exhausting", pickCount: 24 },
    { id: "hopeful", label: "Hopeful", pickCount: 17 },
    { id: "fast", label: "Fast", pickCount: 12 },
    { id: "chaotic", label: "Chaotic", pickCount: 19 },
    { id: "growing", label: "Growing", pickCount: 8 },
    { id: "lonely", label: "Lonely", pickCount: 5 },
    { id: "surprising", label: "Surprising", pickCount: 3 },
    { id: "steady", label: "Steady", pickCount: 2 },
  ],
  responderCount: 41,
};

const TIED_LIST: EventPickerCard = {
  type: "picker",
  id: "picker-tied",
  text: "Best night for the next meetup?",
  author: { kind: "host" },
  selection: "one",
  layout: "list",
  options: [
    { id: "tuesday", label: "Tuesday", pickCount: 14 },
    { id: "wednesday", label: "Wednesday", pickCount: 14 },
    { id: "thursday", label: "Thursday", pickCount: 6 },
  ],
  responderCount: 34,
};

const UNANSWERED_CLOUD: EventPickerCard = {
  type: "picker",
  id: "picker-unanswered",
  text: "What should we talk about next?",
  author: { kind: "host" },
  selection: "any",
  layout: "cloud",
  options: [
    { id: "housing", label: "Housing", pickCount: 0 },
    { id: "schools", label: "Schools", pickCount: 0 },
    { id: "parks", label: "Parks", pickCount: 0 },
  ],
  responderCount: 0,
};

const VOTING_CASES: PostCardStoryCase[] = [
  { label: "Pick one, list", card: PICK_ONE_LIST },
  { label: "Pick up to 3, list", card: PICK_UP_TO_THREE_LIST },
  { label: "Pick any, cloud", card: PICK_ANY_CLOUD },
];

const RESULTS_CASES: PostCardStoryCase[] = [
  {
    label: "Pick one, you picked the leader",
    card: PICK_ONE_LIST,
    yourAnswer: { type: "picker", optionIds: ["cheaper-housing"] },
  },
  {
    label: "Pick up to 3, you picked 2",
    card: PICK_UP_TO_THREE_LIST,
    yourAnswer: {
      type: "picker",
      optionIds: ["big-dinner", "travel-home"],
    },
  },
  {
    label: "Cloud, you picked 2",
    card: PICK_ANY_CLOUD,
    yourAnswer: { type: "picker", optionIds: ["hopeful", "fast"] },
  },
  { label: "Tie for first", card: TIED_LIST },
  { label: "No answers yet", card: UNANSWERED_CLOUD },
];

const DISPLAY_CASES: PostCardStoryCase[] = [
  { label: "Pick one, list", card: PICK_ONE_LIST },
  { label: "Pick up to 3, list", card: PICK_UP_TO_THREE_LIST },
  { label: "Pick any, cloud", card: PICK_ANY_CLOUD },
  { label: "Tie for first", card: TIED_LIST },
  { label: "No answers yet", card: UNANSWERED_CLOUD },
];

export function PickerPostCardStory() {
  return (
    <StoryContainer
      title="Picker Post Card"
      description="Pick one or several options, as a list or a cloud. Anyone can add an option."
      variants={[
        {
          id: "voting",
          label: "Voting",
          description:
            "Answer to see the results with your picks marked. Added options stay for that case.",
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
