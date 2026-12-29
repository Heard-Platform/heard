import { useState } from "react";
import { I18nextProvider } from "react-i18next";
import i18n from "../i18n";
import { RoomCard } from "../components/RoomCard";
import { FeedPhoneFrame, WideFrame } from "./Frames";
import { StoryContainer } from "./StoryContainer";
import { mockRooms, mockStatements } from "./mockData";
import { RoomAlertsProvider } from "../contexts/RoomAlertsContext";
import { Toaster } from "../components/ui/sonner";
import { DebateSessionProvider } from "../hooks/useDebateSession";
import { FeedbackCardsProvider } from "../contexts/FeedbackCardsContext";
import type { PostLikeSummary, Statement, VoteType, UserSession } from "../types";
import { GEORGETOWN_EVENT_ID } from "../utils/constants/events";
import { CAMPUS_EVENT_QUESTIONS } from "./EventOnboarding.story";

const mockUser: UserSession = {
  id: "story-user",
  nickname: "StoryUser",
  email: "story@example.com",
  score: 42,
  streak: 3,
  lastActive: Date.now(),
  createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
};

const activeRoom = mockRooms[0];
const activeStatements = mockStatements[activeRoom.id] ?? [];

const completedRoom = {
  ...mockRooms[3],
  phase: "results" as const,
};
const completedStatements = mockStatements[mockRooms[3].id] ?? [];

const noCoverRoom = mockRooms[1];
const noCoverStatements: Statement[] = [
  {
    id: "no-cover-stmt1",
    text: "Remote work saves commute time and increases productivity",
    author: "user2",
    roomId: noCoverRoom.id,
    timestamp: Date.now() - 12 * 60 * 1000,
    agrees: 8,
    disagrees: 2,
    passes: 1,
    superAgrees: 3,
    voters: { user2: "agree", user3: "agree", user4: "disagree" },
    round: 1,
  },
  {
    id: "no-cover-stmt2",
    text: "Without a commute, the workday bleeds into personal time",
    author: "user3",
    roomId: noCoverRoom.id,
    timestamp: Date.now() - 10 * 60 * 1000,
    agrees: 4,
    disagrees: 6,
    passes: 0,
    superAgrees: 0,
    voters: { user2: "disagree", user4: "agree" },
    round: 1,
  },
  {
    id: "no-cover-stmt3",
    text: "Async collaboration tools have mostly closed the gap with in-office work",
    author: "user4",
    roomId: noCoverRoom.id,
    timestamp: Date.now() - 8 * 60 * 1000,
    agrees: 11,
    disagrees: 1,
    passes: 2,
    superAgrees: 5,
    voters: { user2: "agree", user3: "agree" },
    round: 1,
  },
  {
    id: "no-cover-stmt4",
    text: "New hires struggle to build relationships without in-person time",
    author: "user1",
    roomId: noCoverRoom.id,
    timestamp: Date.now() - 6 * 60 * 1000,
    agrees: 7,
    disagrees: 3,
    passes: 1,
    superAgrees: 1,
    voters: { user4: "agree" },
    round: 1,
  },
  {
    id: "no-cover-stmt5",
    text: "Companies save real money on office space with remote teams",
    author: "user2",
    roomId: noCoverRoom.id,
    timestamp: Date.now() - 4 * 60 * 1000,
    agrees: 5,
    disagrees: 0,
    passes: 0,
    superAgrees: 2,
    voters: {},
    round: 1,
  },
];

const georgetownEventRoom = {
  ...noCoverRoom,
  eventId: GEORGETOWN_EVENT_ID,
  demographicQuestions: CAMPUS_EVENT_QUESTIONS,
};

const buildStoryUserStatement = (roomId: string, text: string): Statement => ({
  id: `story-user-statement-${Date.now()}`,
  text,
  author: mockUser.id,
  roomId,
  timestamp: Date.now(),
  agrees: 0,
  disagrees: 0,
  passes: 0,
  superAgrees: 0,
  voters: { [mockUser.id]: "agree" },
  round: 1,
});

const SOME_LIKES: PostLikeSummary = { likeCount: 12, isLiked: false };
const THOUSANDS_OF_LIKES: PostLikeSummary = {
  likeCount: 1234,
  isLiked: false,
};

const spanishI18n = i18n.cloneInstance({ lng: "es" });

function RoomCardWrapper({
  room,
  statements,
  likeSummary = SOME_LIKES,
  loadingStatements = false,
  isSmallScreen = false,
  isInCommunityFeed = false,
}: {
  room: typeof activeRoom;
  statements: typeof activeStatements;
  likeSummary?: PostLikeSummary;
  loadingStatements?: boolean;
  isSmallScreen?: boolean;
  isInCommunityFeed?: boolean;
}) {
  const Frame = isSmallScreen ? FeedPhoneFrame : WideFrame;
  const [localStatements, setLocalStatements] = useState(statements);

  const handleVote = async (statement: Statement, voteType: VoteType) => {
    console.log("Vote:", { statementId: statement.id, voteType });
    await new Promise((resolve) => setTimeout(resolve, 800));
    setLocalStatements((prev) =>
      prev.map((s) =>
        s.id === statement.id
          ? { ...s, voters: { ...s.voters, [mockUser.id]: voteType } }
          : s,
      ),
    );
  };

  return (
    <DebateSessionProvider showcaseOverrides={{ safelyGetUser: () => mockUser }}>
      <FeedbackCardsProvider>
        <Frame>
          <RoomCard
            room={room}
            statements={localStatements}
            likeSummary={likeSummary}
            loadingStatements={loadingStatements}
            isDeveloper={true}
            isActive={true}
            user={mockUser}
            currentSubHeard={
              isInCommunityFeed ? room.subHeard : undefined
            }
            onSubmitStatement={async (roomId, text) => {
              console.log("Submit:", { roomId, text });
              setLocalStatements((previousStatements) => [
                ...previousStatements,
                buildStoryUserStatement(roomId, text),
              ]);
            }}
            onVoteOnStatement={handleVote}
            onRefreshStatements={async () => {
              console.log("Refresh statements");
            }}
            onDiscussStatement={(text) => console.log("Discuss:", text)}
            onShowAccountSetupModal={(feature) =>
              console.log("Account setup:", feature)
            }
            onSubHeardChange={(subHeard) =>
              console.log("Subheard change:", subHeard)
            }
          />
        </Frame>
      </FeedbackCardsProvider>
    </DebateSessionProvider>
  );
}

function SmallScreenRoomCards() {
  const cards = (
    <>
      <RoomCardWrapper
        room={noCoverRoom}
        statements={noCoverStatements}
        likeSummary={THOUSANDS_OF_LIKES}
        isSmallScreen
      />
      <RoomCardWrapper
        room={completedRoom}
        statements={completedStatements}
        likeSummary={THOUSANDS_OF_LIKES}
        isSmallScreen
      />
    </>
  );

  return (
    <div className="flex flex-wrap gap-6">
      {cards}
      <I18nextProvider i18n={spanishI18n}>{cards}</I18nextProvider>
    </div>
  );
}

function SmallScreenPostHeaders() {
  return (
    <div className="flex flex-wrap gap-6">
      <RoomCardWrapper
        room={activeRoom}
        statements={activeStatements}
        isSmallScreen
      />
      <RoomCardWrapper
        room={activeRoom}
        statements={activeStatements}
        isSmallScreen
        isInCommunityFeed
      />
      <RoomCardWrapper
        room={noCoverRoom}
        statements={noCoverStatements}
        isSmallScreen
      />
    </div>
  );
}

export function RoomCardStory() {
  return (
    <RoomAlertsProvider>
      <Toaster />
      <StoryContainer
        title="Room Card"
        description="The main post card with swipeable statement stack"
        variants={[
          {
            id: "active",
            label: "Active",
            children: (
              <RoomCardWrapper room={activeRoom} statements={activeStatements} />
            ),
          },
          {
            id: "completed",
            label: "Completed",
            children: (
              <RoomCardWrapper
                room={completedRoom}
                statements={completedStatements}
              />
            ),
          },
          {
            id: "small-screen",
            label: "Small screen",
            description:
              "Checks that the whole button row fits on a 375px wide phone, with likes in the thousands. Nothing should be cut off on the right.",
            children: <SmallScreenRoomCards />,
          },
          {
            id: "small-screen-header",
            label: "Small screen, header",
            description:
              "A long title with a cover image, in the all posts feed and inside its community, then a post with no cover. Check how much of the card still fits on the phone, and that the header lines up with the title.",
            children: <SmallScreenPostHeaders />,
          },
          {
            id: "loading",
            label: "Loading",
            children: (
              <RoomCardWrapper
                room={activeRoom}
                statements={[]}
                loadingStatements={true}
              />
            ),
          },
          {
            id: "empty",
            label: "No responses",
            children: (
              <RoomCardWrapper room={activeRoom} statements={[]} />
            ),
          },
          {
            id: "no-cover-multi",
            label: "No cover, multiple statements",
            children: (
              <RoomCardWrapper
                room={noCoverRoom}
                statements={noCoverStatements}
              />
            ),
          },
          {
            id: "georgetown-event-post",
            label: "Georgetown event post",
            description:
              "A post in the Georgetown event with 5 unanswered event questions. The event card comes after 3 statements and can't be dragged. Keep voting opens the questions drawer with the card still underneath. Drag the drawer down early: the card stays, and Keep voting resumes at the first unanswered question. Finish every question: the end screen shows, and after Back to voting the card is gone and the deck goes on. Answers log to the console.",
            children: (
              <RoomCardWrapper
                room={georgetownEventRoom}
                statements={noCoverStatements}
              />
            ),
          },
          {
            id: "add-response-nudge",
            label: "Add response nudge",
            description:
              "The first disagree or super agree makes the Respond button shimmer once; after that, each one has a 1 in 3 chance, never twice in a row. Agree and pass don't.",
            children: (
              <RoomCardWrapper
                room={noCoverRoom}
                statements={noCoverStatements}
              />
            ),
          },
        ]}
      />
    </RoomAlertsProvider>
  );
}
