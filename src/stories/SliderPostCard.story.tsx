import type { EventSliderCard } from "../types";
import {
  FeedTileCases,
  ResultsCases,
  SpotlightCases,
  VotingCases,
  type PostCardStoryCase,
} from "./PostCardFrames";
import { StoryContainer } from "./StoryContainer";

const HOPE: EventSliderCard = {
  type: "slider",
  id: "slider-hope",
  text: "How hopeful are you about 2027?",
  author: { kind: "host" },
  lowLabel: "Not at all",
  highLabel: "Very",
  answerCountsByValue: [1, 1, 2, 4, 5, 7, 9, 8, 5, 3, 2],
};

const SPLIT: EventSliderCard = {
  type: "slider",
  id: "slider-split",
  text: "How much should the city spend on a new stadium?",
  author: { kind: "participant", animal: "monkey" },
  lowLabel: "Nothing",
  highLabel: "Whatever it takes",
  answerCountsByValue: [11, 6, 2, 1, 1, 1, 1, 2, 3, 5, 9],
};

const UNANSWERED: EventSliderCard = {
  type: "slider",
  id: "slider-unanswered",
  text: "How was tonight?",
  author: { kind: "host" },
  lowLabel: "Meh",
  highLabel: "Loved it",
  answerCountsByValue: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};

const VOTING_CASES: PostCardStoryCase[] = [
  { label: "Asked by the host", card: HOPE },
  { label: "Long scale labels", card: SPLIT },
];

const RESULTS_CASES: PostCardStoryCase[] = [
  {
    label: "You said 7",
    card: HOPE,
    yourAnswer: { type: "slider", value: 7 },
  },
  {
    label: "Room split to the ends",
    card: SPLIT,
    yourAnswer: { type: "slider", value: 0 },
  },
  { label: "You haven't answered", card: HOPE },
  { label: "No answers yet", card: UNANSWERED },
];

const DISPLAY_CASES: PostCardStoryCase[] = [
  { label: "Bell curve", card: HOPE },
  { label: "Room split to the ends", card: SPLIT },
  { label: "No answers yet", card: UNANSWERED },
];

export function SliderPostCardStory() {
  return (
    <StoryContainer
      title="Slider Post Card"
      description="Answer from 0 to 10. Results show a histogram and the room average."
      variants={[
        {
          id: "voting",
          label: "Voting",
          description:
            "Lock in to see the results with your value marked.",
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
