import _ from "lodash";
import {
  canModerateEvent,
  eventStateOrDefault,
} from "./live-event-utils.ts";
import {
  applyCampNames,
  buildCampAnalysis,
  type CampNamingRequest,
} from "./event-report-camp-utils.ts";
import {
  loadEventReportCampNames,
} from "./event-report-camp-naming.ts";
import {
  getCommunity,
  getEventOrThrow,
  getLiveEventState,
} from "./kv-utils.tsx";
import {
  type EventContent,
  isEventStatement,
  isEventVote,
  isFeedStatement,
  isFeedVote,
  loadEventContent,
  selectAudienceContent,
} from "./event-content-utils.ts";
import { loadEventRoomsInOrder } from "./event-utils.ts";
import {
  FEWEST_PEOPLE_PER_GROUP,
  loadReportDemographics,
} from "./event-audience-breakdown-utils.ts";
import { RouteError } from "./route-error.ts";
import { percentOf } from "./utils.tsx";
import {
  listPostsSoFar,
} from "./support-view-utils.ts";
import { toSimpleVote } from "./vote-type-utils.ts";
import type {
  AudienceBreakdownQuestion,
  Community,
  DebateRoom,
  Event,
  EventReport,
  EventReportAttendeeStatement,
  EventReportAudience,
  EventReportFloor,
  EventReportOpening,
  EventReportPost,
  EventReportStatement,
  EventReportStatementOrigin,
  EventReportStatementResult,
  EventReportTimeline,
  EventVote,
  LiveEventState,
  PostChange,
  Statement,
} from "./types.tsx";

const SECOND_MS = 1000;
const MINUTE_MS = 60 * SECOND_MS;

export const TIMELINE_BIN_SECONDS = 20;
export const FINAL_POST_QUIET_GAP_MS = 3 * MINUTE_MS;
export const UNVOTED_FINAL_POST_LENGTH_MS = 5 * MINUTE_MS;
export const MIN_VOTES_TO_RANK_STATEMENT = 5;

const TOP_ATTENDEE_STATEMENT_COUNT = 5;
const LOW_VOTE_ATTENDEE_STATEMENT_COUNT = 3;
const TOP_STATEMENT_COUNT = 10;

export type EventReportState = Pick<
  LiveEventState,
  "roomOrder" | "postChanges" | "startedAt" | "endedAt"
>;

export interface EventReportInputs {
  event: Pick<Event, "name" | "subtitle" | "creatorId">;
  community: Pick<Community, "adminId" | "modIds"> | null;
  state: EventReportState;
  rooms: Pick<DebateRoom, "id" | "topic">[];
  content: EventContent;
  audience: EventReportAudience;
  demographics: AudienceBreakdownQuestion[];
  now: number;
}

export interface StatementTally {
  statement: Statement;
  postNumber: number;
  isAttendeeStatement: boolean;
  agreeCount: number;
  superAgreeCount: number;
  disagreeCount: number;
  passCount: number;
  voteCount: number;
}

interface SessionTimes {
  sessionStartedAt: number;
  sessionEndedAt: number;
}

export const isEventReportAudience = (
  audience: string,
): audience is EventReportAudience =>
  ["attendees", "feed", "both"].includes(audience);

const isRoomOnlyAudience = (audience: EventReportAudience): boolean =>
  audience === "attendees";

export const dropRoomVotesBeforeSession = (
  votes: EventVote[],
  sessionStartedAt: number,
): EventVote[] =>
  votes.filter(
    (vote) => isFeedVote(vote) || vote.timestamp >= sessionStartedAt,
  );

export const requireSessionStarted = (
  state: Pick<LiveEventState, "startedAt">,
): number => {
  if (state.startedAt === null) {
    throw new RouteError(
      "This event hasn't started yet, so it has no report",
      409,
    );
  }
  return state.startedAt;
};

const findLastVoteBeforeQuietGap = (
  finalPostChange: PostChange,
  votes: EventVote[],
): number | null => {
  const finalPostVoteTimes = _.sortBy(
    votes
      .filter(
        (vote) =>
          vote.roomId === finalPostChange.roomId &&
          vote.timestamp >= finalPostChange.changedAt,
      )
      .map((vote) => vote.timestamp),
  );
  let lastActiveAt = finalPostChange.changedAt;
  let lastVoteAt: number | null = null;
  for (const voteTime of finalPostVoteTimes) {
    if (voteTime - lastActiveAt >= FINAL_POST_QUIET_GAP_MS) break;
    lastActiveAt = voteTime;
    lastVoteAt = voteTime;
  }
  return lastVoteAt;
};

const inferSessionEnd = (
  finalPostChange: PostChange,
  votes: EventVote[],
): number =>
  findLastVoteBeforeQuietGap(finalPostChange, votes) ??
    finalPostChange.changedAt + UNVOTED_FINAL_POST_LENGTH_MS;

export const findSessionEnd = (
  state: EventReportState,
  votes: EventVote[],
  now: number,
): number => {
  if (state.endedAt !== null) return state.endedAt;
  const finalPostChange = _.last(state.postChanges);
  if (!finalPostChange) return now;
  return Math.min(now, inferSessionEnd(finalPostChange, votes));
};

const tallyStatement = (
  statement: Statement,
  statementVotes: EventVote[],
  inputs: EventReportInputs,
): StatementTally => {
  const simpleVoteCounts = _.countBy(
    statementVotes,
    (vote: EventVote) => toSimpleVote(vote.voteType),
  );
  return {
    statement,
    postNumber: inputs.state.roomOrder.indexOf(statement.roomId) + 1,
    isAttendeeStatement: isAttendeeStatement(statement, inputs),
    agreeCount: simpleVoteCounts.agree ?? 0,
    superAgreeCount: statementVotes.filter(
      (vote) => vote.voteType === "super_agree",
    ).length,
    disagreeCount: simpleVoteCounts.disagree ?? 0,
    passCount: simpleVoteCounts.pass ?? 0,
    voteCount: statementVotes.length,
  };
};

export const isAttendeeStatement = (
  statement: Pick<Statement, "author" | "timestamp" | "source">,
  inputs: Pick<EventReportInputs, "event" | "community" | "state">,
): boolean => {
  if (!isEventStatement(statement)) return false;
  const { startedAt } = inputs.state;
  if (startedAt === null || statement.timestamp < startedAt) {
    return false;
  }
  return !canModerateEvent(
    statement.author,
    inputs.event,
    inputs.community,
  );
};

const tallyStatements = (
  statements: Statement[],
  inputs: EventReportInputs,
  sessionVotes: EventVote[],
): StatementTally[] => {
  const votesByStatementId = _.groupBy(sessionVotes, "statementId");
  return statements.map((statement) =>
    tallyStatement(
      statement,
      votesByStatementId[statement.id] ?? [],
      inputs,
    ),
  );
};

const hasEnoughVotesToRank = (tally: StatementTally): boolean =>
  tally.voteCount >= MIN_VOTES_TO_RANK_STATEMENT;

const agreeShare = (tally: StatementTally): number =>
  tally.voteCount === 0 ? 0 : tally.agreeCount / tally.voteCount;

const splitGap = (tally: StatementTally): number =>
  Math.abs(tally.agreeCount - tally.disagreeCount) / tally.voteCount;

const sortByAgreement = (
  tallies: StatementTally[],
): StatementTally[] =>
  _.orderBy(
    tallies,
    [hasEnoughVotesToRank, agreeShare, "voteCount"],
    ["desc", "desc", "desc"],
  );

const sortBySplit = (tallies: StatementTally[]): StatementTally[] =>
  _.orderBy(
    tallies,
    [hasEnoughVotesToRank, splitGap, "voteCount"],
    ["desc", "asc", "desc"],
  );

const toReportStatement = (
  tally: StatementTally,
): EventReportStatement => ({
  statementId: tally.statement.id,
  text: tally.statement.text,
  agreePercent: percentOf(tally.agreeCount, tally.voteCount),
  disagreePercent: percentOf(tally.disagreeCount, tally.voteCount),
});

const toReportStatementOrNull = (
  tally: StatementTally | undefined,
): EventReportStatement | null =>
  tally ? toReportStatement(tally) : null;

const toAttendeeStatement = (
  tally: StatementTally,
): EventReportAttendeeStatement => ({
  ...toReportStatement(tally),
  postNumber: tally.postNumber,
  voteCount: tally.voteCount,
});

const hasVotes = (tally: StatementTally): boolean =>
  tally.voteCount > 0;

const findMostAgreedTally = (
  postTallies: StatementTally[],
): StatementTally | undefined =>
  sortByAgreement(postTallies.filter(hasVotes))[0];

const findMostSplitTally = (
  postTallies: StatementTally[],
): StatementTally | undefined =>
  sortBySplit(postTallies.filter(hasVotes))[0];

const findTopAttendeeTally = (
  postTallies: StatementTally[],
): StatementTally | undefined =>
  sortByAgreement(
    postTallies.filter((tally) => tally.isAttendeeStatement),
  )[0];

const listReportPosts = (
  inputs: EventReportInputs,
  sessionVotes: EventVote[],
  tallies: StatementTally[],
  sessionTimes: SessionTimes | null,
): EventReportPost[] => {
  const stateEndingAtSessionEnd = sessionTimes
    ? { ...inputs.state, endedAt: sessionTimes.sessionEndedAt }
    : inputs.state;
  const postsShown = listPostsSoFar(
    stateEndingAtSessionEnd,
    inputs.rooms,
    sessionVotes,
    inputs.now,
  );
  const talliesByRoomId = _.groupBy(
    tallies,
    (tally: StatementTally) => tally.statement.roomId,
  );
  return postsShown.map((post) => {
    const postTallies = talliesByRoomId[post.roomId] ?? [];
    return {
      ...post,
      secondsOnPost: sessionTimes ? post.secondsOnPost : null,
      mostAgreedStatement: toReportStatementOrNull(
        findMostAgreedTally(postTallies),
      ),
      mostSplitStatement: toReportStatementOrNull(
        findMostSplitTally(postTallies),
      ),
      topAttendeeStatement: toReportStatementOrNull(
        findTopAttendeeTally(postTallies),
      ),
    };
  });
};

const statementTimestamp = (tally: StatementTally): number =>
  tally.statement.timestamp;

const averageAgreePercent =(tallies: StatementTally[]): number =>
  tallies.length === 0
    ? 0
    : Math.round(_.meanBy(tallies, agreeShare) * 100);

const buildFloor = (
  tallies: StatementTally[],
): EventReportFloor => {
  const rankableTallies = tallies.filter(hasEnoughVotesToRank);
  const attendeeTallies = tallies.filter(
    (tally) => tally.isAttendeeStatement,
  );
  const rankableAttendeeTallies = rankableTallies.filter(
    (tally) => tally.isAttendeeStatement,
  );
  const rankablePreparedTallies = rankableTallies.filter(
    (tally) =>
      !tally.isAttendeeStatement && isEventStatement(tally.statement),
  );
  const lowVoteAttendeeTallies = _.orderBy(
    attendeeTallies.filter((tally) => !hasEnoughVotesToRank(tally)),
    ["voteCount", statementTimestamp],
    ["desc", "asc"],
  );
  const topTenTallies = sortByAgreement(rankableTallies).slice(
    0,
    TOP_STATEMENT_COUNT,
  );
  return {
    attendeeCount: _.uniqBy(
      attendeeTallies,
      (tally: StatementTally) => tally.statement.author,
    ).length,
    attendeeStatementVoteCount: _.sumBy(attendeeTallies, "voteCount"),
    attendeeStatementsInTopTenCount: topTenTallies.filter(
      (tally) => tally.isAttendeeStatement,
    ).length,
    averageAttendeeAgreePercent: averageAgreePercent(
      rankableAttendeeTallies,
    ),
    averagePreparedAgreePercent: averageAgreePercent(
      rankablePreparedTallies,
    ),
    topAttendeeStatements: sortByAgreement(rankableAttendeeTallies)
      .slice(0, TOP_ATTENDEE_STATEMENT_COUNT)
      .map(toAttendeeStatement),
    lowVoteAttendeeStatements: lowVoteAttendeeTallies
      .slice(0, LOW_VOTE_ATTENDEE_STATEMENT_COUNT)
      .map(toAttendeeStatement),
  };
};

const averagePostParticipationPercent = (
  posts: EventReportPost[],
): number => {
  if (posts.length === 0) return 0;
  const mostVotersOnAnyPost = Math.max(
    ...posts.map((post) => post.voterCount),
  );
  return Math.round(
    _.meanBy(posts, (post: EventReportPost) =>
      percentOf(post.voterCount, mostVotersOnAnyPost)
    ),
  );
};

const buildOpening = (
  event: EventReportInputs["event"],
  sessionVotes: EventVote[],
  posts: EventReportPost[],
  tallies: StatementTally[],
  sessionStartedAt: number,
  sessionTimes: SessionTimes | null,
): EventReportOpening => {
  const peopleCount = _.uniqBy(sessionVotes, "userId").length;
  return {
    eventName: event.name,
    eventSubtitle: event.subtitle || null,
    peopleCount,
    voteCount: sessionVotes.length,
    postCount: posts.length,
    attendeeStatementCount: tallies.filter(
      (tally) => tally.isAttendeeStatement,
    ).length,
    averagePostParticipationPercent:
      averagePostParticipationPercent(posts),
    sessionStartedAt,
    sessionEndedAt: sessionTimes?.sessionEndedAt ?? null,
  };
};

const secondsBetween = (startedAt: number, timestamp: number) =>
  Math.round((timestamp - startedAt) / SECOND_MS);

const countActiveVotersInEachBin = (
  sessionVotes: EventVote[],
  sessionStartedAt: number,
  sessionEndedAt: number,
): number[] => {
  const binMs = TIMELINE_BIN_SECONDS * SECOND_MS;
  const binCount = Math.max(
    1,
    Math.ceil((sessionEndedAt - sessionStartedAt) / binMs),
  );
  const binIndexOf = (vote: EventVote) =>
    Math.min(
      binCount - 1,
      Math.floor((vote.timestamp - sessionStartedAt) / binMs),
    );
  const votesDuringSession = sessionVotes.filter(
    (vote) => vote.timestamp <= sessionEndedAt,
  );
  const votesByBinIndex = _.groupBy(votesDuringSession, binIndexOf);
  return _.range(binCount).map(
    (binIndex: number) =>
      _.uniqBy(votesByBinIndex[binIndex] ?? [], "userId").length,
  );
};

const buildTimeline = (
  state: EventReportState,
  sessionVotes: EventVote[],
  tallies: StatementTally[],
  sessionTimes: SessionTimes,
): EventReportTimeline => {
  const { sessionStartedAt, sessionEndedAt } = sessionTimes;
  const activeVoterCounts = countActiveVotersInEachBin(
    sessionVotes,
    sessionStartedAt,
    sessionEndedAt,
  );
  const attendeeStatementsDuringSession = _.sortBy(
    tallies
      .filter((tally) => tally.isAttendeeStatement)
      .map((tally) => tally.statement)
      .filter((statement) => statement.timestamp <= sessionEndedAt),
    "timestamp",
  );
  return {
    binSeconds: TIMELINE_BIN_SECONDS,
    bins: activeVoterCounts.map((activeVoterCount, binIndex) => ({
      secondsSinceStart: binIndex * TIMELINE_BIN_SECONDS,
      activeVoterCount,
    })),
    promptStarts: state.postChanges.map((postChange) => ({
      postNumber: state.roomOrder.indexOf(postChange.roomId) + 1,
      secondsSinceStart: secondsBetween(
        sessionStartedAt,
        postChange.changedAt,
      ),
    })),
    attendeeStatementsAdded: attendeeStatementsDuringSession.map(
      (statement: Statement) => ({
        statementId: statement.id,
        text: statement.text,
        secondsSinceStart: secondsBetween(
          sessionStartedAt,
          statement.timestamp,
        ),
      }),
    ),
  };
};

const findStatementOrigin = (
  tally: StatementTally,
): EventReportStatementOrigin => {
  if (isFeedStatement(tally.statement)) return "feed";
  if (tally.isAttendeeStatement) return "room";
  return "prepared";
};

const isTooFewVotersToShare = (votes: EventVote[]): boolean => {
  const voterCount = _.uniqBy(votes, "userId").length;
  return voterCount > 0 && voterCount < FEWEST_PEOPLE_PER_GROUP;
};

export const canShareStatementResults = (
  audience: EventReportAudience,
  audienceVotes: EventVote[],
): boolean => {
  if (audience === "both") {
    const [roomVotes, feedVotes] = _.partition(
      audienceVotes,
      isEventVote,
    );
    return (
      !isTooFewVotersToShare(roomVotes) &&
      !isTooFewVotersToShare(feedVotes)
    );
  } else {
    return !isTooFewVotersToShare(audienceVotes);
  }
};

const buildStatementResults = (
  tallies: StatementTally[],
  rooms: EventReportInputs["rooms"],
): EventReportStatementResult[] => {
  const topicByRoomId = new Map(
    rooms.map((room) => [room.id, room.topic]),
  );
  return _.sortBy(tallies, ["postNumber", statementTimestamp]).map(
    (tally: StatementTally) => ({
      statementId: tally.statement.id,
      topic: topicByRoomId.get(tally.statement.roomId) ?? "",
      text: tally.statement.text,
      origin: findStatementOrigin(tally),
      agreeCount: tally.agreeCount,
      superAgreeCount: tally.superAgreeCount,
      disagreeCount: tally.disagreeCount,
      passCount: tally.passCount,
      voteCount: tally.voteCount,
    }),
  );
};

export interface BuiltEventReport {
  report: EventReport;
  campNamingRequest: CampNamingRequest | null;
}

export const buildEventReport = (
  inputs: EventReportInputs,
): BuiltEventReport => {
  const sessionStartedAt = requireSessionStarted(inputs.state);
  const { statements, votes } = selectAudienceContent(
    inputs.content,
    inputs.audience,
  );
  const sessionVotes = dropRoomVotesBeforeSession(
    votes,
    sessionStartedAt,
  );
  const tallies = tallyStatements(statements, inputs, sessionVotes);
  const sessionTimes = isRoomOnlyAudience(inputs.audience)
    ? {
      sessionStartedAt,
      sessionEndedAt: findSessionEnd(
        inputs.state,
        sessionVotes,
        inputs.now,
      ),
    }
    : null;
  const posts = listReportPosts(
    inputs,
    sessionVotes,
    tallies,
    sessionTimes,
  );
  const { campAnalysis, campNamingRequest } = buildCampAnalysis({
    tallies,
    rankableTallies: tallies.filter(hasEnoughVotesToRank),
    sessionVotes,
  });
  const report: EventReport = {
    audience: inputs.audience,
    opening: buildOpening(
      inputs.event,
      sessionVotes,
      posts,
      tallies,
      sessionStartedAt,
      sessionTimes,
    ),
    posts,
    floor: buildFloor(tallies),
    campAnalysis,
    timeline: sessionTimes
      ? buildTimeline(inputs.state, sessionVotes, tallies, sessionTimes)
      : null,
    statementResults: canShareStatementResults(
      inputs.audience,
      sessionVotes,
    )
      ? buildStatementResults(tallies, inputs.rooms)
      : [],
    demographics: inputs.demographics,
  };
  return { report, campNamingRequest };
};

export const loadEventReport = async (
  eventId: number,
  audience: EventReportAudience,
  now: number,
): Promise<EventReport> => {
  const event = await getEventOrThrow(eventId);
  const state = eventStateOrDefault(
    await getLiveEventState(eventId),
    now,
  );
  const [community, rooms, content] = await Promise.all([
    getCommunity(event.communityName),
    loadEventRoomsInOrder(state.roomOrder),
    loadEventContent(state.roomOrder),
  ]);
  const demographics = await loadReportDemographics(
    event.id,
    audience,
    content,
  );
  const { report, campNamingRequest } = buildEventReport({
    event,
    community,
    state,
    rooms,
    content,
    audience,
    demographics,
    now,
  });
  const campNames = await loadEventReportCampNames(
    event.id,
    audience,
    event.name,
    campNamingRequest,
    now,
  );
  return {
    ...report,
    campAnalysis: applyCampNames(report.campAnalysis, campNames),
  };
};
