import type { EventStatementCard } from "../types";
import {
  FeedTileCases,
  ResultsCases,
  SpotlightCases,
  VotingCases,
  type PostCardStoryCase,
} from "./PostCardFrames";
import { StoryContainer } from "./StoryContainer";

const HOST_STATEMENT: EventStatementCard = {
  type: "statement",
  id: "statement-holiday-plans",
  text: "My holiday plans this year are more about seeing people than buying things.",
  author: { kind: "host" },
  voteCounts: { agree: 31, disagree: 6, pass: 10, superAgree: 4 },
};

const PARTICIPANT_STATEMENT: EventStatementCard = {
  type: "statement",
  id: "statement-library-hours",
  text: "Our town should keep the library open later.",
  author: { kind: "participant", animal: "sloth" },
  voteCounts: { agree: 18, disagree: 19, pass: 4, superAgree: 0 },
};

const YOUR_STATEMENT: EventStatementCard = {
  type: "statement",
  id: "statement-yours",
  text: "Holiday shopping starts way too early now.",
  author: { kind: "you", animal: "rhino" },
  voteCounts: { agree: 9, disagree: 2, pass: 1, superAgree: 0 },
};

const LONG_STATEMENT: EventStatementCard = {
  type: "statement",
  id: "statement-long",
  text: "Neighborhood meetings should happen in the evening, with childcare and food, so people who work days and parents with young kids can actually come and be heard.",
  author: { kind: "host" },
  voteCounts: { agree: 27, disagree: 8, pass: 12, superAgree: 0 },
};

const UNVOTED_STATEMENT: EventStatementCard = {
  type: "statement",
  id: "statement-unvoted",
  text: "Snow days should be remote school days.",
  author: { kind: "host" },
  voteCounts: { agree: 0, disagree: 0, pass: 0, superAgree: 0 },
};

const VOTING_CASES: PostCardStoryCase[] = [
  { label: "Asked by the host", card: HOST_STATEMENT },
  { label: "Asked by a participant", card: PARTICIPANT_STATEMENT },
  { label: "Long statement", card: LONG_STATEMENT },
];

const RESULTS_CASES: PostCardStoryCase[] = [
  {
    label: "You agreed",
    card: HOST_STATEMENT,
    yourAnswer: { type: "statement", vote: "agree" },
  },
  {
    label: "You passed, room split",
    card: PARTICIPANT_STATEMENT,
    yourAnswer: { type: "statement", vote: "pass" },
  },
  {
    label: "Asked by you",
    card: YOUR_STATEMENT,
    yourAnswer: { type: "statement", vote: "agree" },
  },
  { label: "You haven't voted", card: HOST_STATEMENT },
  { label: "No votes yet", card: UNVOTED_STATEMENT },
];

const DISPLAY_CASES: PostCardStoryCase[] = [
  { label: "Clear lean", card: HOST_STATEMENT },
  { label: "Room split", card: PARTICIPANT_STATEMENT },
  { label: "Long statement", card: LONG_STATEMENT },
  { label: "No votes yet", card: UNVOTED_STATEMENT },
];

export function StatementPostCardStory() {
  return (
    <StoryContainer
      title="Statement Post Card"
      description="Agree, pass or disagree, on the phone and the big screen."
      variants={[
        {
          id: "voting",
          label: "Voting",
          description:
            "Vote to see the results with your vote marked.",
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
