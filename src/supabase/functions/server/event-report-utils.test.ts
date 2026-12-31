import {
  assertEquals,
  assertExists,
  assertThrows,
} from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  buildEventReport,
  canShareStatementResults,
  type EventReportInputs,
  dropRoomVotesBeforeSession,
  findSessionEnd,
  isAttendeeStatement,
  isEventReportAudience,
} from "./event-report-utils.ts";
import { EMPTY_CAMP_ANALYSIS } from "./event-report-camp-utils.ts";
import { percentOf } from "./utils.tsx";
import { RouteError } from "./route-error.ts";
import type { EventVote, Statement, VoteType } from "./types.tsx";

const STARTED_AT = 1_761_000_000_000;
const SECOND_MS = 1000;
const MINUTE_MS = 60 * SECOND_MS;
const DAY_MS = 24 * 60 * MINUTE_MS;
const at = (minutes: number, seconds = 0) =>
  STARTED_AT + minutes * MINUTE_MS + seconds * SECOND_MS;

const MODERATOR_ID = "moderator";
const COMMUNITY_ADMIN_ID = "community-admin";
const BEFORE_SESSION = STARTED_AT - DAY_MS;

const statement = (
  id: string,
  roomId: string,
  author: string,
  timestamp: number,
): Statement => ({
  id,
  text: `Statement ${id}`,
  author,
  agrees: 0,
  disagrees: 0,
  passes: 0,
  superAgrees: 0,
  roomId,
  timestamp,
  round: 1,
  voters: {},
});

const vote = (
  statementId: string,
  roomId: string,
  userId: string,
  voteType: VoteType,
  timestamp: number,
): EventVote => ({
  id: `${statementId}-${userId}`,
  statementId,
  roomId,
  userId,
  voteType,
  source: "event",
  timestamp,
});

const votesOn = (
  statementId: string,
  roomId: string,
  firstVoteAt: number,
  userVotes: [string, VoteType][],
): EventVote[] =>
  userVotes.map(([userId, voteType], index) =>
    vote(
      statementId,
      roomId,
      userId,
      voteType,
      firstVoteAt + index * 10 * SECOND_MS,
    )
  );

const STATEMENTS: Statement[] = [
  statement("a1", "a", MODERATOR_ID, BEFORE_SESSION),
  statement("a2", "a", MODERATOR_ID, BEFORE_SESSION),
  statement("a3", "a", "u1", at(1)),
  statement("a4", "a", MODERATOR_ID, at(2)),
  statement("b1", "b", COMMUNITY_ADMIN_ID, BEFORE_SESSION),
  statement("b2", "b", "u2", at(6)),
  statement("c1", "c", MODERATOR_ID, BEFORE_SESSION),
  statement("c2", "c", "u3", at(11)),
];

const VOTES: EventVote[] = [
  ...votesOn("a1", "a", at(0, 30), [
    ["u1", "agree"],
    ["u2", "agree"],
    ["u3", "agree"],
    ["u4", "agree"],
    ["u5", "super_agree"],
    ["u6", "agree"],
  ]),
  ...votesOn("a2", "a", at(1, 30), [
    ["u1", "agree"],
    ["u2", "agree"],
    ["u3", "agree"],
    ["u4", "disagree"],
    ["u5", "disagree"],
    ["u6", "pass"],
  ]),
  ...votesOn("a3", "a", at(2, 30), [
    ["u2", "agree"],
    ["u3", "agree"],
    ["u4", "agree"],
    ["u5", "agree"],
    ["u6", "disagree"],
  ]),
  ...votesOn("a4", "a", at(3, 30), [
    ["u1", "agree"],
    ["u2", "agree"],
    ["u3", "agree"],
    ["u4", "agree"],
    ["u5", "agree"],
  ]),
  ...votesOn("b1", "b", at(5, 30), [
    ["u1", "agree"],
    ["u2", "agree"],
    ["u3", "agree"],
    ["u4", "disagree"],
    ["u5", "disagree"],
  ]),
  ...votesOn("b2", "b", at(6, 30), [
    ["u1", "agree"],
    ["u3", "agree"],
  ]),
  ...votesOn("c1", "c", at(10, 30), [
    ["u1", "agree"],
    ["u2", "agree"],
    ["u3", "disagree"],
    ["u4", "disagree"],
  ]),
  ...votesOn("c2", "c", at(11, 30), [
    ["u1", "agree"],
    ["u2", "agree"],
  ]),
  vote("c1", "c", "u5", "pass", at(16)),
  vote("a3", "a", "u7", "agree", at(60)),
];

interface InputOverrides
  extends Partial<Omit<EventReportInputs, "content">> {
  statements?: Statement[];
  votes?: EventVote[];
}

const inputs = ({
  statements = STATEMENTS,
  votes = VOTES,
  ...overrides
}: InputOverrides = {}): EventReportInputs => ({
  content: { statements, votes, merges: [] },
  audience: "attendees",
  demographics: [],
  event: {
    name: "How has AI changed your pricing?",
    subtitle: "",
    creatorId: MODERATOR_ID,
  },
  community: { adminId: COMMUNITY_ADMIN_ID, modIds: [] },
  state: {
    roomOrder: ["a", "b", "c"],
    postChanges: [
      { roomId: "a", changedAt: at(0) },
      { roomId: "b", changedAt: at(5) },
      { roomId: "c", changedAt: at(10) },
    ],
    startedAt: STARTED_AT,
    endedAt: at(15),
  },
  rooms: [
    { id: "a", topic: "Post A" },
    { id: "b", topic: "Post B" },
    { id: "c", topic: "Post C" },
  ],
  now: at(90),
  ...overrides,
});

const buildReport = (reportInputs: EventReportInputs) =>
  buildEventReport(reportInputs).report;

const NEVER_ENDED_STATE = { ...inputs().state, endedAt: null };

Deno.test("percentOf rounds and treats no votes as zero", () => {
  assertEquals(percentOf(5, 6), 83);
  assertEquals(percentOf(3, 0), 0);
});

Deno.test(
  "isAttendeeStatement counts only non-moderators during the session",
  () => {
    const reportInputs = inputs();
    const isFromTheFloor = (author: string, timestamp: number) =>
      isAttendeeStatement({ author, timestamp }, reportInputs);

    assertEquals(isFromTheFloor("u1", at(1)), true);
    assertEquals(isFromTheFloor("u1", BEFORE_SESSION), false);
    assertEquals(isFromTheFloor(MODERATOR_ID, at(2)), false);
    assertEquals(isFromTheFloor(COMMUNITY_ADMIN_ID, at(2)), false);
  },
);

Deno.test("findSessionEnd uses endedAt when End was pressed", () => {
  assertEquals(
    findSessionEnd(inputs().state, VOTES, at(90)),
    at(15),
  );
});

Deno.test(
  "findSessionEnd stops at the final post's first quiet gap",
  () => {
    assertEquals(
      findSessionEnd(NEVER_ENDED_STATE, VOTES, at(90)),
      at(11, 40),
    );
  },
);

Deno.test(
  "findSessionEnd gives an unvoted final post five minutes",
  () => {
    const votesBeforeFinalPost = VOTES.filter(
      (sessionVote) => sessionVote.roomId !== "c",
    );
    assertEquals(
      findSessionEnd(NEVER_ENDED_STATE, votesBeforeFinalPost, at(90)),
      at(15),
    );
  },
);

Deno.test(
  "findSessionEnd treats a first vote after a quiet gap as no votes",
  () => {
    const lateFinalPostVotes = [
      vote("c1", "c", "u1", "agree", at(14)),
    ];
    assertEquals(
      findSessionEnd(NEVER_ENDED_STATE, lateFinalPostVotes, at(90)),
      at(15),
    );
  },
);

Deno.test("findSessionEnd never ends a session in the future", () => {
  assertEquals(
    findSessionEnd(NEVER_ENDED_STATE, [], at(12)),
    at(12),
  );
});

Deno.test("buildEventReport rejects an event not yet started", () => {
  const notStarted = inputs({
    state: { ...NEVER_ENDED_STATE, startedAt: null, postChanges: [] },
  });
  assertThrows(() => buildReport(notStarted), RouteError);
});

Deno.test("buildEventReport counts every vote in the opening", () => {
  assertEquals(buildReport(inputs()).opening, {
    eventName: "How has AI changed your pricing?",
    eventSubtitle: null,
    peopleCount: 7,
    voteCount: 37,
    postCount: 3,
    attendeeStatementCount: 3,
    averagePostParticipationPercent: 81,
    sessionStartedAt: STARTED_AT,
    sessionEndedAt: at(15),
  });
});

Deno.test(
  "buildEventReport measures participation against the busiest post",
  () => {
    const voterOnlyOnPostB = vote("b1", "b", "u8", "agree", at(7));
    const report = buildReport(
      inputs({ votes: [...VOTES, voterOnlyOnPostB] }),
    );

    assertEquals(report.opening.peopleCount, 8);
    assertEquals(report.opening.averagePostParticipationPercent, 86);
  },
);

Deno.test("buildEventReport picks each post's statements", () => {
  const [postA, postB, postC] = buildReport(inputs()).posts;

  assertEquals(postA, {
    roomId: "a",
    postNumber: 1,
    topic: "Post A",
    voterCount: 7,
    secondsOnPost: 300,
    mostAgreedStatement: {
      statementId: "a1",
      text: "Statement a1",
      agreePercent: 100,
      disagreePercent: 0,
    },
    mostSplitStatement: {
      statementId: "a2",
      text: "Statement a2",
      agreePercent: 50,
      disagreePercent: 33,
    },
    topAttendeeStatement: {
      statementId: "a3",
      text: "Statement a3",
      agreePercent: 83,
      disagreePercent: 17,
    },
  });
  assertEquals(postB.mostAgreedStatement?.statementId, "b1");
  assertEquals(postB.mostSplitStatement?.statementId, "b1");
  assertEquals(postB.topAttendeeStatement?.statementId, "b2");
  assertEquals(postC.voterCount, 5);
  assertEquals(postC.mostAgreedStatement?.statementId, "c1");
  assertEquals(postC.topAttendeeStatement?.statementId, "c2");
});

Deno.test(
  "buildEventReport leaves a post with no floor ideas empty",
  () => {
    const withoutFloorIdeaOnB = inputs({
      statements: STATEMENTS.filter(({ id }) => id !== "b2"),
    });
    const postB = buildReport(withoutFloorIdeaOnB).posts[1];
    assertEquals(postB.topAttendeeStatement, null);
  },
);

Deno.test("buildEventReport ranks the floor", () => {
  assertEquals(buildReport(inputs()).floor, {
    attendeeCount: 3,
    attendeeStatementVoteCount: 10,
    attendeeStatementsInTopTenCount: 1,
    averageAttendeeAgreePercent: 83,
    averagePreparedAgreePercent: 70,
    topAttendeeStatements: [
      {
        statementId: "a3",
        text: "Statement a3",
        agreePercent: 83,
        disagreePercent: 17,
        postNumber: 1,
        voteCount: 6,
      },
    ],
    lowVoteAttendeeStatements: [
      {
        statementId: "b2",
        text: "Statement b2",
        agreePercent: 100,
        disagreePercent: 0,
        postNumber: 2,
        voteCount: 2,
      },
      {
        statementId: "c2",
        text: "Statement c2",
        agreePercent: 100,
        disagreePercent: 0,
        postNumber: 3,
        voteCount: 2,
      },
    ],
  });
});

Deno.test(
  "buildEventReport shows the three most voted low vote ideas",
  () => {
    const extraFloorIdeas = [
      statement("c3", "c", "u4", at(12)),
      statement("c4", "c", "u5", at(12, 10)),
    ];
    const extraVotes = [
      ...votesOn("c3", "c", at(12, 20), [
        ["u1", "agree"],
        ["u2", "agree"],
        ["u3", "agree"],
      ]),
      vote("c4", "c", "u1", "agree", at(13)),
    ];
    const report = buildReport(
      inputs({
        statements: [...STATEMENTS, ...extraFloorIdeas],
        votes: [...VOTES, ...extraVotes],
      }),
    );
    const lowVoteStatementIds =
      report.floor.lowVoteAttendeeStatements.map(
        (lowVoteStatement) => lowVoteStatement.statementId,
      );
    assertEquals(lowVoteStatementIds, ["c3", "b2", "c2"]);
  },
);

Deno.test("buildEventReport finds no camps with five people", () => {
  assertEquals(
    buildReport(inputs()).campAnalysis,
    EMPTY_CAMP_ANALYSIS,
  );
});

Deno.test("buildEventReport bins the timeline by 20 seconds", () => {
  const { timeline } = buildReport(inputs());

  assertExists(timeline);
  assertEquals(timeline.binSeconds, 20);
  assertEquals(timeline.bins.length, 45);
  assertEquals(timeline.bins[0], {
    secondsSinceStart: 0,
    activeVoterCount: 0,
  });
  assertEquals(timeline.bins[7], {
    secondsSinceStart: 140,
    activeVoterCount: 2,
  });
  assertEquals(timeline.promptStarts, [
    { postNumber: 1, secondsSinceStart: 0 },
    { postNumber: 2, secondsSinceStart: 300 },
    { postNumber: 3, secondsSinceStart: 600 },
  ]);
  const addedAtSeconds = timeline.attendeeStatementsAdded.map(
    ({ statementId, secondsSinceStart }) => [
      statementId,
      secondsSinceStart,
    ],
  );
  assertEquals(addedAtSeconds, [
    ["a3", 60],
    ["b2", 360],
    ["c2", 660],
  ]);
  assertEquals(
    timeline.attendeeStatementsAdded[0].text,
    "Statement a3",
  );
});

Deno.test(
  "buildEventReport ends a session with no End at the quiet gap",
  () => {
    const report = buildReport(
      inputs({ state: NEVER_ENDED_STATE }),
    );

    assertEquals(report.opening.sessionEndedAt, at(11, 40));
    assertEquals(report.opening.voteCount, 37);
    assertEquals(report.posts[2].secondsOnPost, 100);
    assertExists(report.timeline);
    assertEquals(report.timeline.bins.length, 35);
  },
);

const feedVote = (
  statementId: string,
  roomId: string,
  userId: string,
  timestamp: number,
): EventVote => ({
  ...vote(statementId, roomId, userId, "agree", timestamp),
  source: "feed",
});

Deno.test(
  "isEventReportAudience accepts the three audiences only",
  () => {
    assertEquals(isEventReportAudience("attendees"), true);
    assertEquals(isEventReportAudience("feed"), true);
    assertEquals(isEventReportAudience("both"), true);
    assertEquals(isEventReportAudience("everyone"), false);
  },
);

Deno.test(
  "dropRoomVotesBeforeSession keeps feed votes from before the session",
  () => {
    const earlyFeedVote = feedVote("a1", "a", "f1", BEFORE_SESSION);
    const earlyRoomVote = vote(
      "a1",
      "a",
      "u1",
      "agree",
      BEFORE_SESSION,
    );
    const lateRoomVote = vote("a1", "a", "u2", "agree", at(1));

    assertEquals(
      dropRoomVotesBeforeSession(
        [earlyFeedVote, earlyRoomVote, lateRoomVote],
        STARTED_AT,
      ),
      [earlyFeedVote, lateRoomVote],
    );
  },
);

Deno.test(
  "isAttendeeStatement leaves out statements added from the feed",
  () => {
    const feedStatement = {
      ...statement("a9", "a", "f1", at(3)),
      source: "feed" as const,
    };

    assertEquals(isAttendeeStatement(feedStatement, inputs()), false);
  },
);

Deno.test(
  "buildEventReport counts feed votes for everyone and leaves out timing",
  () => {
    const feedVotes = [
      feedVote("a1", "a", "f1", BEFORE_SESSION),
      feedVote("b1", "b", "f2", at(80)),
    ];
    const roomReport = buildReport(inputs());
    const everyoneReport = buildReport(
      inputs({ votes: [...VOTES, ...feedVotes], audience: "both" }),
    );

    assertEquals(
      everyoneReport.opening.voteCount,
      roomReport.opening.voteCount + 2,
    );
    assertEquals(
      everyoneReport.opening.peopleCount,
      roomReport.opening.peopleCount + 2,
    );
    assertEquals(
      everyoneReport.posts[1].voterCount,
      roomReport.posts[1].voterCount + 1,
    );
    assertEquals(everyoneReport.opening.sessionStartedAt, STARTED_AT);
    assertEquals(everyoneReport.opening.sessionEndedAt, null);
    assertEquals(everyoneReport.timeline, null);
    assertEquals(
      everyoneReport.posts.map((post) => post.secondsOnPost),
      [null, null, null],
    );
  },
);

Deno.test(
  "buildEventReport counts only feed votes for the feed",
  () => {
    const feedVotes = [
      feedVote("a1", "a", "f1", BEFORE_SESSION),
      feedVote("a2", "a", "f1", at(80)),
    ];
    const feedReport = buildReport(
      inputs({ votes: [...VOTES, ...feedVotes], audience: "feed" }),
    );

    assertEquals(feedReport.opening.voteCount, 2);
    assertEquals(feedReport.opening.peopleCount, 1);
    assertEquals(
      feedReport.posts.map((post) => post.voterCount),
      [1, 0, 0],
    );
  },
);

const FIRST_CAMP = ["g1", "g2", "g3", "g4"];
const SECOND_CAMP = ["h1", "h2", "h3", "h4"];

const CAMP_STATEMENTS = [
  statement("first-camp-a", "a", MODERATOR_ID, BEFORE_SESSION),
  statement("first-camp-b", "a", MODERATOR_ID, BEFORE_SESSION),
  statement("second-camp", "b", MODERATOR_ID, BEFORE_SESSION),
];

const splitVotes = (
  statementId: string,
  roomId: string,
  agreeingUserIds: string[],
  disagreeingUserIds: string[],
): EventVote[] => [
  ...agreeingUserIds.map((userId) =>
    vote(statementId, roomId, userId, "agree", at(1))
  ),
  ...disagreeingUserIds.map((userId) =>
    vote(statementId, roomId, userId, "disagree", at(1))
  ),
];

const CAMP_VOTES = [
  ...splitVotes("first-camp-a", "a", FIRST_CAMP, SECOND_CAMP),
  ...splitVotes("first-camp-b", "a", FIRST_CAMP, SECOND_CAMP),
  ...splitVotes("second-camp", "b", SECOND_CAMP, FIRST_CAMP),
];

const asFeedVotes = (votes: EventVote[]): EventVote[] =>
  votes.map((roomVote) => ({ ...roomVote, source: "feed" }));

Deno.test(
  "buildEventReport builds camps from the selected audience",
  () => {
    const roomBuild = buildEventReport(
      inputs({ statements: CAMP_STATEMENTS, votes: CAMP_VOTES }),
    );
    const feedWithoutFeedVotesBuild = buildEventReport(
      inputs({
        statements: CAMP_STATEMENTS,
        votes: CAMP_VOTES,
        audience: "feed",
      }),
    );
    const feedBuild = buildEventReport(
      inputs({
        statements: CAMP_STATEMENTS,
        votes: asFeedVotes(CAMP_VOTES),
        audience: "feed",
      }),
    );

    assertEquals(roomBuild.report.campAnalysis.camps.length, 2);
    assertEquals(feedBuild.report.campAnalysis.camps.length, 2);
    assertEquals(
      feedWithoutFeedVotesBuild.report.campAnalysis.camps.length,
      0,
    );
    assertExists(roomBuild.campNamingRequest);
    assertExists(feedBuild.campNamingRequest);
    assertEquals(
      feedBuild.campNamingRequest.membershipSignature,
      roomBuild.campNamingRequest.membershipSignature,
    );
  },
);

Deno.test("buildEventReport ignores feed data in the room view", () => {
  const feedStatement = {
    ...statement("a9", "a", "f1", at(3)),
    source: "feed" as const,
  };
  const feedVotes = [
    feedVote("a1", "a", "f1", BEFORE_SESSION),
    feedVote("a9", "a", "f2", at(4)),
    feedVote("b1", "b", "f2", at(80)),
  ];
  const roomReportWithFeedData = buildReport(
    inputs({
      statements: [...STATEMENTS, feedStatement],
      votes: [...VOTES, ...feedVotes],
    }),
  );

  assertEquals(roomReportWithFeedData, buildReport(inputs()));
});

Deno.test(
  "buildEventReport lists every statement's totals by prompt",
  () => {
    const { audience, statementResults } = buildReport(inputs());

    assertEquals(audience, "attendees");
    assertEquals(
      statementResults.map((result) => result.statementId),
      ["a1", "a2", "a3", "a4", "b1", "b2", "c1", "c2"],
    );
    assertEquals(statementResults[0], {
      statementId: "a1",
      topic: "Post A",
      text: "Statement a1",
      origin: "prepared",
      agreeCount: 6,
      superAgreeCount: 1,
      disagreeCount: 0,
      passCount: 0,
      voteCount: 6,
    });
    assertEquals(statementResults[1].passCount, 1);
    assertEquals(statementResults[2].origin, "room");
  },
);

Deno.test("buildEventReport's totals follow the audience", () => {
  const feedStatement = {
    ...statement("a9", "a", "f1", at(3)),
    source: "feed" as const,
  };
  const votes = [
    ...VOTES,
    ...["f1", "f2", "f3", "f4", "f5"].map((userId) =>
      feedVote("a1", "a", userId, BEFORE_SESSION)
    ),
    feedVote("a9", "a", "f2", at(4)),
  ];
  const listResults = (audience: "feed" | "both") =>
    buildReport(
      inputs({
        statements: [...STATEMENTS, feedStatement],
        votes,
        audience,
      }),
    ).statementResults;

  assertEquals(
    listResults("feed").map(({ statementId, origin, voteCount }) => ({
      statementId,
      origin,
      voteCount,
    })),
    [
      { statementId: "a1", origin: "prepared", voteCount: 5 },
      { statementId: "a9", origin: "feed", voteCount: 1 },
    ],
  );
  assertEquals(listResults("both")[0].voteCount, 11);
});

Deno.test(
  "buildEventReport holds back totals that could expose a voter",
  () => {
    const votes = [
      ...VOTES,
      feedVote("a1", "a", "f1", BEFORE_SESSION),
    ];
    const listResults = (audience: "attendees" | "feed" | "both") =>
      buildReport(inputs({ votes, audience })).statementResults;

    assertEquals(listResults("feed"), []);
    assertEquals(listResults("both"), []);
    assertEquals(listResults("attendees").length, 8);
  },
);

const votesFrom = (
  voterCount: number,
  source: "event" | "feed",
): EventVote[] =>
  Array.from({ length: voterCount }, (_, index) => ({
    ...vote("a1", "a", `${source}-${index}`, "agree", at(1)),
    source,
  }));

Deno.test(
  "canShareStatementResults needs five voters in one audience",
  () => {
    const canShareRoom = (voterCount: number) =>
      canShareStatementResults(
        "attendees",
        votesFrom(voterCount, "event"),
      );
    const canShareFeed = (voterCount: number) =>
      canShareStatementResults("feed", votesFrom(voterCount, "feed"));

    assertEquals(canShareRoom(4), false);
    assertEquals(canShareRoom(5), true);
    assertEquals(canShareFeed(4), false);
    assertEquals(canShareFeed(5), true);
  },
);

Deno.test(
  "canShareStatementResults checks both sides for everyone",
  () => {
    const canShareEveryone = (
      roomVoterCount: number,
      feedVoterCount: number,
    ) =>
      canShareStatementResults("both", [
        ...votesFrom(roomVoterCount, "event"),
        ...votesFrom(feedVoterCount, "feed"),
      ]);

    assertEquals(canShareEveryone(5, 4), false);
    assertEquals(canShareEveryone(4, 5), false);
    assertEquals(canShareEveryone(5, 5), true);
    assertEquals(canShareEveryone(5, 0), true);
  },
);
