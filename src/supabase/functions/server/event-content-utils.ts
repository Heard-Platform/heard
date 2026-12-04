import _ from "lodash";
import {
  getStatementsForRoom,
  getStatementsForRoomIncludingHidden,
} from "./kv-utils.tsx";
import { getMergesForRoom, getVotesOfUserOnStatements, getVotesForStatement } from "./model-utils.ts";
import { applyStatementMerges } from "./room-utils.ts";
import { calculateVoteStats } from "./vote-stats-utils.ts";
import type {
  EventReportAudience,
  EventVote,
  Statement,
  StatementMerge,
  Vote,
} from "./types.tsx";

export const isEventVote = (vote: Pick<Vote, "source">): boolean =>
  vote.source === "event";

export const isFeedVote = (vote: Pick<Vote, "source">): boolean =>
  !isEventVote(vote);

export const isEventStatement = (
  statement: Pick<Statement, "source">,
): boolean => statement.source !== "feed";

export const isFeedStatement = (
  statement: Pick<Statement, "source">,
): boolean => statement.source === "feed";

const isAnyContent = (): boolean => true;

const VOTE_FILTER_BY_AUDIENCE: Record<
  EventReportAudience,
  (vote: Pick<Vote, "source">) => boolean
> = {
  attendees: isEventVote,
  feed: isFeedVote,
  both: isAnyContent,
};

const ADDED_STATEMENT_FILTER_BY_AUDIENCE: Record<
  EventReportAudience,
  (statement: Pick<Statement, "source">) => boolean
> = {
  attendees: isEventStatement,
  feed: isFeedStatement,
  both: isAnyContent,
};

const reduceToViewerVotes = (
  voters: Statement["voters"],
  viewerId: string | undefined,
): Statement["voters"] => {
  if (!viewerId || !voters[viewerId]) return {};
  return { [viewerId]: voters[viewerId] };
};

export const trimVotersToViewer = (
  statements: Statement[],
  viewerId: string | undefined,
): Statement[] =>
  statements.map((statement) => ({
    ...statement,
    voters: reduceToViewerVotes(statement.voters, viewerId),
  }));

export const setVotersToViewerEventVotes = (
  statements: Statement[],
  viewerVotes: Pick<Vote, "statementId" | "voteType" | "source">[],
  viewerId: string | undefined,
): Statement[] => {
  const viewerVoteTypeByStatementId = new Map(
    viewerVotes
      .filter(isEventVote)
      .map((vote) => [vote.statementId, vote.voteType]),
  );
  return statements.map((statement) => {
    const viewerVoteType = viewerVoteTypeByStatementId.get(statement.id);
    const voters: Statement["voters"] =
      viewerId && viewerVoteType ? { [viewerId]: viewerVoteType } : {};
    return { ...statement, voters };
  });
};

export const loadEventStatementsForViewer = async (
  roomId: string,
  viewerId: string | undefined,
): Promise<Statement[]> => {
  const [roomStatements, merges] = await Promise.all([
    getStatementsForRoom(roomId),
    getMergesForRoom(roomId),
  ]);
  const statements = roomStatements.filter(isEventStatement);
  const viewerVotes = viewerId
    ? await getVotesOfUserOnStatements(
      viewerId,
      statements.map((statement) => statement.id),
    )
    : [];
  return applyStatementMerges(
    setVotersToViewerEventVotes(statements, viewerVotes, viewerId),
    merges,
  );
};

export const updateVoteCounts = (
  statements: Statement[],
  votes: Pick<Vote, "statementId" | "userId" | "voteType">[],
): Statement[] => {
  const eventVotesByStatementId = _.groupBy(
    votes,
    "statementId",
  );
  return statements.map((statement) => ({
    ...statement,
    ...calculateVoteStats(
      eventVotesByStatementId[statement.id] ?? [],
    ),
  }));
};

const statementVoterKey = (vote: EventVote) =>
  `${vote.statementId}:${vote.userId}`;

export const moveVotesToMergeTargets = (
  votes: EventVote[],
  merges: StatementMerge[],
): EventVote[] => {
  const targetIdBySourceId = new Map(
    merges.map((merge) => [
      merge.sourceStatementId,
      merge.targetStatementId,
    ]),
  );
  const votesOnKeptStatements = votes.filter(
    (vote) => !targetIdBySourceId.has(vote.statementId),
  );
  const votesMovedToTargets = votes.flatMap((vote) => {
    const targetId = targetIdBySourceId.get(vote.statementId);
    return targetId ? [{ ...vote, statementId: targetId }] : [];
  });
  return _.uniqBy(
    [...votesOnKeptStatements, ...votesMovedToTargets],
    statementVoterKey,
  );
};

const loadVotesForStatements = async (
  statements: Statement[],
): Promise<EventVote[]> =>
  (await Promise.all(
    statements.map(async (statement) =>
      (await getVotesForStatement(statement.id)).map((vote) => ({
        ...vote,
        roomId: statement.roomId,
      })),
    ),
  )).flat();

interface EventStatementsAndVotes {
  statements: Statement[];
  votes: EventVote[];
}

export interface EventContent {
  statements: Statement[];
  votes: EventVote[];
  merges: StatementMerge[];
}

interface LoadEventStatementsOptions {
  includesHiddenStatements?: boolean;
}

const loadRoomStatementsAndMerges = async (
  roomIds: string[],
  includesHiddenStatements: boolean,
) => {
  const loadRoomStatements = includesHiddenStatements
    ? getStatementsForRoomIncludingHidden
    : getStatementsForRoom;
  const [roomStatements, roomMerges] = await Promise.all([
    Promise.all(roomIds.map(loadRoomStatements)),
    Promise.all(roomIds.map(getMergesForRoom)),
  ]);
  return {
    statements: roomStatements.flat(),
    merges: roomMerges.flat(),
  };
};

const countVotesAndApplyMerges = (
  statements: Statement[],
  votes: EventVote[],
  merges: StatementMerge[],
): EventStatementsAndVotes => ({
  statements: applyStatementMerges(
    updateVoteCounts(statements, votes),
    merges,
  ),
  votes,
});

export const loadEventStatementsAndVotes = async (
  roomIds: string[],
  {
    includesHiddenStatements = false,
  }: LoadEventStatementsOptions = {},
): Promise<EventStatementsAndVotes> => {
  const { statements: allStatements, merges } =
    await loadRoomStatementsAndMerges(roomIds, includesHiddenStatements);
  const statements = allStatements.filter(isEventStatement);
  const eventVotes = (await loadVotesForStatements(statements)).filter(
    isEventVote,
  );
  const votes = moveVotesToMergeTargets(eventVotes, merges);
  return countVotesAndApplyMerges(statements, votes, merges);
};

export const loadEventContent = async (
  roomIds: string[],
): Promise<EventContent> => {
  const { statements, merges } = await loadRoomStatementsAndMerges(
    roomIds,
    false,
  );
  return {
    statements,
    votes: await loadVotesForStatements(statements),
    merges,
  };
};

export const selectAudienceContent = (
  content: EventContent,
  audience: EventReportAudience,
): EventStatementsAndVotes => {
  const mergedStatements = applyStatementMerges(
    content.statements,
    content.merges,
  );
  const mergedVotes = moveVotesToMergeTargets(
    content.votes,
    content.merges,
  );
  const audienceVotes = mergedVotes.filter(
    VOTE_FILTER_BY_AUDIENCE[audience],
  );
  const votedStatementIds = new Set(
    audienceVotes.map((vote) => vote.statementId),
  );
  const isAddedByAudience = ADDED_STATEMENT_FILTER_BY_AUDIENCE[audience];
  const audienceStatements = mergedStatements.filter(
    (statement) =>
      isAddedByAudience(statement) ||
      votedStatementIds.has(statement.id),
  );
  return {
    statements: updateVoteCounts(audienceStatements, audienceVotes),
    votes: audienceVotes,
  };
};
