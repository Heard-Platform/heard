import { AvatarAnimal } from "../utils/constants/avatars";
import type { FeedbackStatement, FeedbackStatementKey } from "../utils/constants/feedback-statements";

export * from "./cards";
import type { EventPostCard, NewEventCard } from "./cards";

export type Phase =
  | "lobby"
  | "round1"
  | "round2"
  | "round3"
  | "results";

export type SubPhase = "ranting" | "voting" | "results";

export type VoteType =
  | "agree"
  | "disagree"
  | "pass"
  | "super_agree";

export type SimpleVoteType = Exclude<VoteType, "super_agree">;
export type StampedVote = Exclude<SimpleVoteType, "pass">;

export type SortBy = VoteType | "none";

export type ContentSource = "event" | "feed";

export interface Statement {
  id: string;
  text: string;
  author: string;
  agrees: number;
  disagrees: number;
  passes: number;
  superAgrees: number;
  type?: string;
  isSpicy?: boolean;
  roomId: string;
  timestamp: number;
  round: number;
  voters: { [userId: string]: VoteType };
  mergedFrom?: Array<{ id: string; text: string }>;
  isHidden?: boolean;
  hiddenAt?: number | null;
  hiddenBy?: string | null;
}

export type StatementApprovalDecision = "approve" | "reject";

export interface RoomAwaitingApproval {
  roomId: string;
  topic: string;
  statements: Statement[];
}

export interface Comment {
  id: string;
  statementId: string;
  userId: string;
  text: string;
  timestamp: number;
}

export type StatementCard = {
  type: "statement";
  statement: Statement;
  stampedVote?: StampedVote;
}

export type EventInviteCard = {
  type: "event-invite";
  invite: EventInvite;
}

export type ChanceCard = {
  type: "chance";
}

export type CoverCard = {
  type: "cover";
  cover: FullCoverData;
}

export type FullCoverData =
  Cover & { description?: string };

export type StandardDemographicQuestionType =
  "gender" | "age_range" | "occupation";

export type DemographicQuestionType =
  StandardDemographicQuestionType | "custom";

export interface DemographicQuestion {
  id: string;
  roomId: string | null;
  eventId: number | null;
  type: DemographicQuestionType;
  text?: string;
  options?: string[];
  multiSelect: boolean;
  position: number | null;
};

export interface EventOnboardingQuestionInput {
  text: string;
  options: string[];
  multiSelect: boolean;
}

export interface AttendeeOnboarding {
  questions: DemographicQuestion[];
  answeredQuestionIds: string[];
}

export interface EventOnboardingQuestionList {
  questions: DemographicQuestion[];
  hasAnswers: boolean;
}

export type EventOnboardingQuestionDraft = EventOnboardingQuestionInput & { draftId: string };

export type NewDemographicQuestion =
  Omit<DemographicQuestion, "id" | "roomId" | "eventId" | "multiSelect" | "position"> & { draftId: string }

export type NewCustomDemographicQuestion = NewDemographicQuestion &
  Required<Pick<DemographicQuestion, "text" | "options">>;

export const isCustomDemographicQuestion = (
  q: NewDemographicQuestion,
): q is NewCustomDemographicQuestion => q.type === "custom";

export type DemographicsCard = {
  type: "demographics";
  question: DemographicQuestion;
}

export type FeedbackCard = {
  type: "feedback";
  statement: FeedbackStatement;
}

export type Card = (
  | StatementCard
  | ChanceCard
  | CoverCard
  | DemographicsCard
  | FeedbackCard
  | EventInviteCard
) & { isUndraggable?: boolean };

export const isStatementCard = (card: Card): card is StatementCard => {
  return card.type === "statement";
};

export const isChanceCard = (card: Card): card is ChanceCard => {
  return card.type === "chance";
};

export const isCoverCard = (card: Card): card is CoverCard => {
  return card.type === "cover";
};

export const isDemographicsCard = (card: Card): card is DemographicsCard => {
  return card.type === "demographics";
};

export interface StatementMerge {
  id: string;
  roomId: string;
  sourceStatementId: string;
  targetStatementId: string;
  creatorId: string;
  createdAt: string;
}

export interface StatementTag {
  id: string;
  roomId: string;
  name: string;
  createdBy: string;
  createdAt: string;
}

export interface StatementTagLink {
  statementId: string;
  tagId: string;
  roomId: string;
  createdBy: string;
  createdAt: string;
}

export interface Event {
  id: string;
  name: string;
  subtitle?: string;
  communityName: string;
  totalMembers: number;
  rooms: EventRoomStatus[];
  canModerate: boolean;
  displayKey: string | null;
  creatorId: string;
  createdAt: number;
}

export interface EventInvite {
  headline: string;
  details: string;
  imageUrl: string;
  registrationUrl: string;
}

export interface EventLink {
  label: string;
  url: string;
}

export interface FlyerIntro {
  statement: Statement;
  vote: StampedVote;
}

export type NewEvent = Pick<
  Event,
  "name" | "subtitle" | "communityName"
>;

export type EventSummary = Pick<
  Event,
  "id" | "name" | "subtitle" | "communityName"
>;


export interface EventRoomStatus extends Pick<
  DebateRoom,
  | "id"
  | "topic"
  | "description"
  | "emoji"
  | "participants"
  | "createdAt"
  | "endTime"
> {
  status: RoomStatus;
  userHasVoted: boolean;
  newStatementCount: number;
  participantAvatars: AvatarAnimal[];
}

export type RoomStatus = "needs_input" | "caught_up" | "completed";

export type LiveEventStatus = "setup" | "open" | "live" | "ended";

export interface EventTotals {
  people: number;
  votes: number;
  statementsFromRoom: number;
  stayedToEndPercent: number;
}

export interface PostChange {
  roomId: string;
  changedAt: number;
}

export interface LiveEventState {
  roomOrder: string[];
  currentIndex: number | null;
  status: LiveEventStatus;
  isIntroducingPost: boolean;
  votingPaused: boolean;
  reloadNonce: number;
  totals: EventTotals | null;
  postChanges: PostChange[];
  startedAt: number | null;
  endedAt: number | null;
  updatedAt: number;
}

export interface LiveEventView extends LiveEventState {
  currentRoomId: string | null;
  peopleHere: number;
  answeringQuestions: number;
  finishedCurrentPost: number;
}

export interface AudienceBreakdownOption {
  label: string;
  percent: number;
  isOptOut: boolean;
}

export interface AudienceBreakdownQuestion {
  questionId: number;
  text: string;
  multiSelect: boolean;
  hasEnoughAnswers: boolean;
  options: AudienceBreakdownOption[];
  hasHiddenAnswers: boolean;
}

export interface EventReportOpening {
  eventName: string;
  eventSubtitle: string | null;
  peopleCount: number;
  voteCount: number;
  postCount: number;
  attendeeStatementCount: number;
  averagePostParticipationPercent: number;
  sessionStartedAt: number;
  sessionEndedAt: number | null;
}

export interface EventReportStatement {
  statementId: string;
  text: string;
  agreePercent: number;
  disagreePercent: number;
}

export interface EventReportPost {
  roomId: string;
  postNumber: number;
  topic: string;
  voterCount: number;
  secondsOnPost: number | null;
  mostAgreedStatement: EventReportStatement | null;
  mostSplitStatement: EventReportStatement | null;
  topAttendeeStatement: EventReportStatement | null;
}

export interface EventReportAttendeeStatement
  extends EventReportStatement {
  postNumber: number;
  voteCount: number;
}

export interface EventReportFloor {
  attendeeCount: number;
  attendeeStatementVoteCount: number;
  attendeeStatementsInTopTenCount: number;
  averageAttendeeAgreePercent: number;
  averagePreparedAgreePercent: number;
  topAttendeeStatements: EventReportAttendeeStatement[];
  lowVoteAttendeeStatements: EventReportAttendeeStatement[];
}

export interface EventReportCampStatement {
  statementId: string;
  text: string;
  postNumber: number;
  isAttendeeStatement: boolean;
  campAgreePercent: number;
  otherCampsAgreePercent: number;
}

export interface EventReportCamp {
  campId: string;
  name: string;
  memberCount: number;
  sizePercent: number;
  representativeStatements: EventReportCampStatement[];
}

export interface EventReportCampAgreement {
  campId: string;
  agreePercent: number;
}

export interface EventReportStatementByCamp {
  statementId: string;
  text: string;
  postNumber: number;
  isAttendeeStatement: boolean;
  overallAgreePercent: number;
  campAgreements: EventReportCampAgreement[];
}

export interface EventReportBridge {
  campIds: [string, string];
  statement: EventReportStatementByCamp;
}

export interface EventReportCampAnalysis {
  camps: EventReportCamp[];
  statementsByCamp: EventReportStatementByCamp[];
  bridges: EventReportBridge[];
  commonGroundStatement: EventReportStatementByCamp | null;
}

export interface EventReportTimelineBin {
  secondsSinceStart: number;
  activeVoterCount: number;
}

export interface EventReportPromptStart {
  postNumber: number;
  secondsSinceStart: number;
}

export interface EventReportAttendeeStatementAdded {
  statementId: string;
  text: string;
  secondsSinceStart: number;
}

export interface EventReportTimeline {
  binSeconds: number;
  bins: EventReportTimelineBin[];
  promptStarts: EventReportPromptStart[];
  attendeeStatementsAdded: EventReportAttendeeStatementAdded[];
}

export type EventReportStatementOrigin = "prepared" | "room" | "feed";

export interface EventReportStatementResult {
  statementId: string;
  topic: string;
  text: string;
  origin: EventReportStatementOrigin;
  agreeCount: number;
  superAgreeCount: number;
  disagreeCount: number;
  passCount: number;
  voteCount: number;
}

export type EventReportAudience = "attendees" | "feed" | "both";

export interface EventReport {
  audience: EventReportAudience;
  opening: EventReportOpening;
  posts: EventReportPost[];
  floor: EventReportFloor;
  campAnalysis: EventReportCampAnalysis;
  timeline: EventReportTimeline | null;
  statementResults: EventReportStatementResult[];
  demographics: AudienceBreakdownQuestion[];
}

export type ModeratorAction =
  | "open"
  | "start"
  | "start-voting"
  | "next"
  | "back"
  | "pause"
  | "resume"
  | "end";

export type LiveScreen =
  | "onboarding"
  | "lobby"
  | "swiping"
  | "waiting"
  | "end";

export interface LiveHeartbeat {
  shownRoomId: string | null;
  screen: LiveScreen;
}

export type AttendeePhoneState =
  | "swiping"
  | "waiting"
  | "onboarding"
  | "lobby"
  | "end"
  | "idle";

export interface SupportViewCurrentPost {
  postNumber: number;
  topic: string;
  finishedCount: number;
  swipingCount: number;
  agreeVotes: number;
  disagreeVotes: number;
  passVotes: number;
  medianSecondsToFinish: number | null;
  startedAt: number;
}

export interface SupportViewPost {
  roomId: string;
  postNumber: number;
  topic: string;
  voterCount: number;
  secondsOnPost: number;
}

export interface SupportViewAttendeeStatement {
  id: string;
  roomId: string;
  postNumber: number;
  text: string;
  agreeVotes: number;
  disagreeVotes: number;
  passVotes: number;
  isAwaitingApproval: boolean;
  isHidden: boolean;
  createdAt: number;
}

export interface SupportViewMinute {
  minuteSinceStart: number;
  votes: number;
  peopleJoined: number;
}

export interface SupportViewAttendeeCard {
  id: string;
  roomId: string;
  postNumber: number;
  type: EventPostCard["type"];
  text: string;
  isHidden: boolean;
  createdAt: number;
}

export interface EventApprovalView {
  eventName: string;
  attendeeStatements: SupportViewAttendeeStatement[];
  attendeeCards: SupportViewAttendeeCard[];
}

export interface SupportViewStats {
  eventName: string;
  status: LiveEventStatus;
  isIntroducingPost: boolean;
  votingPaused: boolean;
  postCount: number;
  peopleHere: number;
  activeNow: number;
  votes: number;
  statementsFromRoom: number;
  phoneCountsByState: Record<AttendeePhoneState, number>;
  currentPost: SupportViewCurrentPost | null;
  postsSoFar: SupportViewPost[];
  minutes: SupportViewMinute[];
  nextPressedAtMinutes: number[];
  startedAt: number | null;
  endedAt: number | null;
}

export type LiveEventAction =
  | {
      action:
        | "open"
        | "start"
        | "start-voting"
        | "pause"
        | "resume"
        | "end"
        | "reload";
    }
  | { action: "next" | "back"; fromIndex: number }
  | { action: "reorder"; roomOrder: string[] };

export type EventSetupRoom = Pick<EventRoomStatus, "id" | "topic" | "emoji">;

export type RoomAlertReason = "new-activity" | "ended";

export interface RoomAlert {
  roomId: string;
  topic: string;
  emoji?: string;
  subHeard?: string;
  reason: RoomAlertReason;
  lastActivityAt: number;
}

export interface Achievement {
  title: string;
  description: string;
  points: number;
  type: "score" | "streak";
}

export interface UserSession {
  id: string;
  nickname: string;
  email: string;
  phoneSuffix?: string;
  score: number;
  streak: number;
  currentRoomId?: string;
  lastActive: number;
  isTestUser?: boolean;
  isDeveloper?: boolean;
  createdAt: number;
  isAnonymous?: boolean;
  isUnsubbedFromUpdates?: boolean;
  phoneVerified?: boolean;
  flyerId?: string;
  createdInEnvironment?: string;
  avatarAnimal?: AvatarAnimal;
}

export interface UserHistorySession extends UserSession {
  mergedIntoUserId?: string;
}

export type DebateMode = "realtime" | "host-controlled";

export interface SwipeSixItem {
  statement: Statement;
  room: DebateRoom;
}

export interface DebateRoom {
  id: string;
  topic: string;
  description?: string;
  emoji?: string;
  imageUrl?: string;
  youtubeUrl?: string;
  phase: Phase;
  subPhase?: SubPhase;
  gameNumber: number;
  roundStartTime: number;
  participants: string[];
  hostId: string;
  cohostIds?: string[];
  isActive: boolean;
  createdAt: number;
  mode: DebateMode;
  rantFirst?: boolean;
  subHeard?: string;
  endTime?: number;
  allowAnonymous?: boolean;
  requiresStatementApproval?: boolean;
  anonymousLinkId?: string;
  isTestRoom?: boolean;
  chanceCardSwiped?: boolean;
  coverCardSwiped?: boolean;
  lastActivityAt?: number;
  totalVotes?: number;
  demographicQuestions: DemographicQuestion[];
  eventId?: number;
  responsesPaused?: boolean | null;
  responsesPausedAt?: number | null;
  responsesPausedBy?: string | null;
  restartedAt?: number;
}

export type NewDebateRoom = Pick<
  DebateRoom,
  | "topic"
  | "description"
  | "subHeard"
  | "allowAnonymous"
  | "requiresStatementApproval"
  | "eventId"
> & {
  seedStatements?: string[];
  seedCards?: Exclude<NewEventCard, { type: "statement" }>[];
  cover?: Cover;
  debateLength: number;
  demographicQuestions: NewDemographicQuestion[];
};

export type RoomEdits = Partial<
  Pick<
    DebateRoom,
    | "topic"
    | "description"
    | "requiresStatementApproval"
    | "imageUrl"
    | "endTime"
  >
>;


export interface EventPost {
  room: DebateRoom;
  statements: Statement[];
  cards: EventPostCard[];
  answeredCardIds: string[];
}

export type VoteOnStatementOptions = {
  source: ContentSource;
};

export type SubmitStatementOptions = {
  source: ContentSource;
};

export type Cover = {
  type: CoverType;
  url: string;
};

export type CoverType = "youtube" | "image";

export interface SubHeard {
  name: string;
  displayName?: string;
  count?: number;
  adminId: string;
  isPrivate: boolean;
  hostOnlyPosting: boolean;
  createdAt?: number;
  modIds?: string[];
}

export interface Rant {
  id: string;
  text: string;
  author: string;
  roomId: string;
  timestamp: number;
}

export interface ClusterVoteBreakdown {
  clusterId: number;
  stableId: string;
  slot: number;
  clusterSize: number;
  agreeVotes: number;
  superAgreeVotes: number;
  disagreeVotes: number;
  passVotes: number;
}

export interface StatementVotes {
  id: string;
  text: string;
  agreeVotes: number;
  rawAgreeVotes: number;
  superAgreeVotes: number;
  disagreeVotes: number;
  passVotes: number;
  consensusScore: number;
  totalVotes: number;
  mergedFrom: Array<{ id: string; text: string }>;
  clusterVotes: ClusterVoteBreakdown[];
  tags?: Array<{ id: string; name: string }>;
}

export interface ClusterStatement {
  id: string;
  text: string;
  agreeVotes: number;
  disagreeVotes: number;
  totalVotes: number;
  distinguishingScore: number;
}

export interface Cluster {
  id: number;
  stableId: string;
  slot: number;
  name: string | null;
  size: number;
  statements: ClusterStatement[];
}

export type ClusterColumn = Pick<Cluster, "size" | "slot" | "name">;

export interface ClusterNameReviewCluster {
  stableId: string;
  slot: number;
  size: number;
  name: string | null;
  previousName: string | null;
  renameReason: string | null;
}

export interface RoomSummary {
  roomId: string;
  topic: string;
  voteCount: number;
  createdAt: number;
}

export interface ClusterNameReviewRoom {
  roomId: string;
  topic: string;
  voteCount: number;
  clusters: ClusterNameReviewCluster[] | null;
  lastNamedAt: number | null;
  createdAt: number;
}

export type VoteRates = [agree: number, disagree: number, pass: number];

export interface DeckOrderCluster {
  stableId: string;
  slot: number;
  name: string | null;
  size: number;
  voteRates: Record<string, VoteRates>;
}

export interface DeckOrder {
  leadStatementIds: string[];
  consensusStatementId: string | null;
  clusters: DeckOrderCluster[];
}

export interface ClusterNamingConfig {
  enabled: boolean;
}

export interface ClusterConsensus {
  totalClusters: number;
  clusters: Cluster[];
  currentUserClusterId?: number | null;
}

export type DemographicBreakdown = Record<
  string,
  { [option: string]: number }
>;

export interface AnalysisMetrics {
  totalParticipants: number;
  totalPosters: number;
  totalVoters: number;
  totalVotes: number;
  demographics: DemographicBreakdown;
  participation: number;
  consensusData: {
    highConsensusPostCount: number;
    consensus: number;
  };
  spicinessData: {
    lowConsensusPostCount: number;
    spiciness: number;
  };
  reachData: {
    postersWithHighConsensusPost: number;
    reach: number;
  };
  topAgreedPosts: StatementVotes[];
  topDisagreedPosts: StatementVotes[];
  spiciestPosts: StatementVotes[];
}

export interface AnalysisData extends AnalysisMetrics {
  debateTopic: string;
  totalStatements: number;
  clusterConsensus?: ClusterConsensus | null;
  allStatements: StatementVotes[];
}

export interface UserPresence {
  userId: string;
  currentRoomIndex: number;
  lastUpdated: number;
  avatarAnimal: AvatarAnimal;
}

export type DryRunResult = {
  summary: {
    debateName: string;
    subHeard: string;
    userCount: number;
    statementCount: number;
    voteCount: number;
    avgVotesPerStatement: string;
  };
  room: {
    topic: string;
    phase: string;
    mode: string;
    participantCount: number;
  };
  voteDistribution: {
    agree: number;
    disagree: number;
    pass: number;
  };
  samples: {
    users: Array<{ nickname: string; email: string; isTestUser: boolean }>;
    statements: Array<{ text: string; author: string; agrees: number; disagrees: number; passes: number }>;
  };
  warnings: string[];
};

export interface Feedback {
  id: string;
  userId: string;
  text: string;
  timestamp: number;
  createdAt: string;
  source?: "feedback_card";
  statementKey?: FeedbackStatementKey;
  roomId?: string | null;
}

export interface FeedbackCardStatementResult {
  statementKey: FeedbackStatementKey;
  agree: number;
  superAgree: number;
  disagree: number;
  pass: number;
  total: number;
}

export interface FounderChatOptIn {
  userId: string;
  email: string | null;
  votedAt: number;
}

export interface FeedbackCardNote {
  id: string;
  userId: string;
  statementKey: FeedbackStatementKey;
  roomId: string | null;
  text: string;
  createdAt: string;
}

export interface FeedbackCardResults {
  statements: FeedbackCardStatementResult[];
  founderOptIns: FounderChatOptIn[];
  notes: FeedbackCardNote[];
  usersShown: number;
  usersVoted: number;
  usersWithNote: number;
}

export interface ActivityMetricsData {
  dau: number;
  wau: number;
  mau: number;
  dailyBreakdown: Array<{ date: string; activeUsers: number }>;
  calculatedAt: string;
}

export interface PublicStatsData {
  totalUsers: number;
  totalSubHeards: number;
  totalDebates: number;
  usersSparkline: Array<{ day: number; count: number; timestamp: number }>;
  subHeardsSparkline: Array<{ day: number; count: number; timestamp: number }>;
  debatesSparkline: Array<{ day: number; count: number; timestamp: number }>;
}

export interface RetentionStatsData {
  d1Retention: { rate: number; eligible: number; retained: number; totalInCohort: number };
  d7Retention: { rate: number; eligible: number; retained: number; totalInCohort: number };
  d30Retention: { rate: number; eligible: number; retained: number; totalInCohort: number };
}

export interface FunnelMetricsData {
  users: number;
  flyerUsers: number;
  flyerEmails: number;
  flyerUsersWithAccounts: number;
  createdAccount: number;
  tookAction: number;
  tookActionTwoDays: number;
  tookActionTenDays: number;
}

export interface CohortVoteBucket {
  label: string;
  count: number;
  pct: number;
}

export interface CohortTopPost {
  id: string;
  topic: string;
  votes: number;
  subHeard?: string;
}

export interface CohortFunnelEntry {
  cohortStart: number;
  cohortLabel: string;
  totalUsers: number;
  multiPostViewCount: number;
  votedCount: number;
  moreThanFiveVotesCount: number;
  respondedCount: number;
  createdRoomCount: number;
  nonAnonCount: number;
  multiRoomCount: number;
  multiCommunityCount: number;
  multiDayCount: number;
  multiWeekCount: number;
  activeThisWeekCount: number;
  votesThisWeekCount: number;
  multiPostViewPct: number;
  votedPct: number;
  moreThanFiveVotesPct: number;
  respondedPct: number;
  createdRoomPct: number;
  nonAnonPct: number;
  multiRoomPct: number;
  multiCommunityPct: number;
  multiDayPct: number;
  multiWeekPct: number;
  activeThisWeekPct: number;
  voteBuckets: CohortVoteBucket[];
  topPosts: CohortTopPost[];
}

export interface SessionMinutesWeek {
  weekStart: string;
  medianMinutes: number;
  sessions: number;
}

export interface CohortFunnelData {
  cohorts: CohortFunnelEntry[];
  sessionMinutesWeekly: SessionMinutesWeek[];
}

export type ActivityFeedEventType =
  | "vote"
  | "statement"
  | "user"
  | "room"
  | "community"
  | "session"
  | "modInviteAccept"
  | "cohost"
  | "askTheData"
  | "userReport"
  | "pageLoad";

export interface ActivityFeedEvent {
  type: ActivityFeedEventType;
  timestamp: number;
  id: string;
  label: string;
  meta?: Record<string, string>;
  isAutoGenerated?: boolean;
}

export type ActivityDayCount = { day: string } & Partial<Record<ActivityFeedEventType, number>>;

export interface ActivityFeedData {
  events: ActivityFeedEvent[];
  dayCounts: ActivityDayCount[];
  fetchedAt: number;
}


export interface FeatureResults {
  webDriverUsers: number;
  webDriverUsersSince: number;
  uniqueIpAddresses: number;
  uniqueIpAddressesSince: number;
  uniqueFingerprints: number;
  uniqueFingerprintsSince: number;
  uniqueUserAgents: number;
  uniqueUserAgentsSince: number;
  tosAgreedUsers: number;
  tosAgreedSince: number;
  privacyPolicyAgreedUsers: number;
  privacyPolicyAgreedSince: number;
  flyerEmails: number;
  flyerEmailsSince: number;
  userReports: number;
  userReportsSince: number;
  phoneVerifiedUsers: number;
  phoneVerifiedSince: number;
  flyerUsers: number;
  flyerUsersSince: number;
  avatarAnimalUsers: number;
  avatarAnimalUsersSince: number;
  avatarAnimalData: { counts: Record<string, number> };
  phoneSubmissions: number;
  phoneSubmissionsSince: number;
  flyerScans: number;
  flyerScansSince: number;
  roomViews: number;
  roomViewsSince: number;
  roomFollows: number;
  roomFollowsSince: number;
  certifyCardShown: number;
  certifyCardShownSince: number;
  flyerResultsClicked: number;
  flyerResultsClickedSince: number;
  certifyCardMonthly: { month: string; shown: number; emailSubmitted: number }[];
  oneBillionEvents: {
    pageLoad: number;
    clickProjects: number;
    clickOrg: number;
    clickForm: number;
    clickCopy: number;
  };
  fundingEvents: {
    pageView: number;
    pageViewUsers: number;
    swipeDonate: number;
    swipeDonateUsers: number;
    amountPickerOpened: number;
    amountPickerOpenedUsers: number;
    amountSelected: number;
    amountSelectedUsers: number;
    customAmountConfirmed: number;
    customAmountConfirmedUsers: number;
    checkoutStarted: number;
    checkoutStartedUsers: number;
    checkoutError: number;
    checkoutErrorUsers: number;
    donationSuccess: number;
    donationSuccessUsers: number;
    shareCopy: number;
    shareCopyUsers: number;
    shareNative: number;
    shareNativeUsers: number;
    shareDismissed: number;
    shareDismissedUsers: number;
    goToHeardClicked: number;
    goToHeardClickedUsers: number;
    substackLinkClicked: number;
    substackLinkClickedUsers: number;
    nugmodeToggled: number;
    nugmodeToggledUsers: number;
    exitClicked: number;
    exitClickedUsers: number;
    fallbackDonate: number;
    fallbackDonateUsers: number;
    teaserClicked: number;
    teaserClickedUsers: number;
    teaserDismissed: number;
    teaserDismissedUsers: number;
  };
  fundingEventsSince: number;
  organizersEvents: {
    pageView: number;
    pageViewUsers: number;
    scrolledBelowFold: number;
    scrolledBelowFoldUsers: number;
    demoVoteAgree: number;
    demoVoteDisagree: number;
    demoVotePass: number;
    demoVoteSuperAgree: number;
    demoCompleted: number;
    demoCompletedUsers: number;
    clickScheduleTop: number;
    clickScheduleTopUsers: number;
    clickScheduleBottom: number;
    clickScheduleBottomUsers: number;
    clickFounderLinkedin: number;
    clickFounderInstagram: number;
    clickFounderYoutube: number;
    clickVtaiwanLink: number;
    clickExitLogo: number;
    clickTestimonialBeagleFreedomProject: number;
    clickTestimonialInterdependanceDay: number;
    resultsExpanded: number;
    resultsExpandedUsers: number;
    resultsCollapsed: number;
    resultsLoadError: number;
  };
  organizersEventsSince: number;
  cohostInviteAccepted: number;
  cohostInviteAcceptedSince: number;
  llmApiCalls: number;
  llmApiCallsSince: number;
  ggwashPublished: number;
  ggwashRejected: number;
  ggwashPending: number;
  ggwashSince: number;
  modInvitesAccepted: number;
  modInvitesAcceptedSince: number;
  verifyHumanShown: number;
  verifyHumanClicked: number;
  verifyHumanShownSince: number;
  askTheDataQuestions: number;
  askTheDataQuestionsSince: number;
  communityTeaserEvents: number;
  communityTeaserEventsSince: number;
  roomAnalyticsOpened: number;
  roomAnalyticsOpenedSince: number;
  subscribeUpdatesClicked: number;
  subscribeUpdatesClickedSince: number;
  voteSwingSeen: number;
  voteSwingSeenSince: number;
  voteSwingShareClicked: number;
  voteSwingShareClickedSince: number;
  newPostButtonTapped: number;
  newPostButtonTappedSince: number;
  responseVotesNotifEmailsSent: number;
  responseVotesNotifEmailsSentSince: number;
  responseVotesNotifButtonClicks: number;
  responseVotesNotifReturnedWithinWeek: number;
  clusterRecomputesLast7Days: number;
  clusterRecomputesSince: number;
  clusterRecomputesWeekly: { weekStart: string; count: number }[];
  clusterIdentityKeptPercent: number | null;
  clusterNamingTokens: number;
  clusterNamingTokensSince: number;
  sessionExpiredRecovered: number;
  sessionExpiredRecoveredSince: number;
  sessionExpiryBypassed: number;
  sessionExpiryBypassedUsers: number;
  sessionExpiryBypassedSince: number;
  rateLimitedStatements: number;
  rateLimitHitsSince: number;
  rantListsUsedAsWritten: number;
  rantListsUsedAsWrittenSince: number;
  anonResponseTripwireShown: number;
  anonResponseTripwireEmailSubmitted: number;
  anonResponseTripwireSince: number;
  feedbackCards: {
    shown: number;
    voted: number;
    wroteNote: number;
    founderOptIns: number;
    emailSignups: number;
  };
  feedbackCardsSince: number;
  eventInvite: {
    shown: number;
    tappedGoToEvent: number;
    tappedKeepVoting: number;
  };
  eventInviteSince: number;
  voteMethods: {
    taps: number;
    swipes: number;
  };
  voteMethodsSince: number;
  flyerSwipeFunnel: { opened: number; swipes: number[]; saved: number; exited: number };
  flyerSwipeFunnelSince: number;
  swipeSixFunnel: { bannerShown: number; started: number; swipes: number[]; completed: number; allDoneClicked: number };
  swipeSixDailyCompletions: { date: string; count: number }[];
  swipeSixFunnelSince: number;
  dailyUserCounts: DailyUserCount[];
  dailyUserCountsSince: number;
  postLikes: { count: number; dailyCounts: DailyCount[] };
  postLikesSince: number;
  createRoomFunnel: { opened: number; reviewed: number; created: number; shared: number };
  createRoomFunnelSince: number;
  eventReportOpens: {
    openCount: number;
    openCountsByEvent: EventReportOpenCount[];
  };
  eventReportOpensSince: number;
  eventReportDownloads: number;
  eventReportDownloadsSince: number;
  flyerLandingFunnel: { opened: number; submitted: number; lookedAround: number };
  flyerLandingFunnelSince: number;
  flyerScreenFunnel: { opened: number; emailAdded: number; returnedViaEmail: number; returnedOnMultipleDays: number };
  flyerScreenFunnelSince: number;
  personalFlyerScreenFunnel: { opened: number; emailAdded: number; returnedViaEmail: number; returnedOnMultipleDays: number };
  personalFlyerScreenFunnelSince: number;
  personalFlyerScreenLoadTimes: { loadCount: number; medianMs: number; slowestTenthStartsAtMs: number };
  personalFlyerScreenLoadTimesSince: number;
  flyerWelcomeEmailsSent: number;
  flyerResultsEmailsSent: number;
  flyerEmailsSentSince: number;
}

export interface PostLikeSummary {
  likeCount: number;
  isLiked: boolean;
}

export interface DailyCount {
  date: string;
  count: number;
}

export interface DailyUserCount {
  date: string;
  users: number;
  realUsers: number;
}

export interface EventReportOpenCount {
  eventId: number;
  eventName: string;
  openCount: number;
}

export interface GGWashImportResult {
  posted: number;
  considered: number;
  skipped: number;
  preview?: {
    article: { title: string; url: string; imageUrl?: string } | null;
    topic: string | null;
    description: string | null;
    statements: string[] | null;
    rejected: boolean;
  };
}

export type UserTimelineEventKind =
  | "anon_session_started"
  | "account_created"
  | "first_seen"
  | "room_created"
  | "statement_posted"
  | "vote_cast"
  | "rant_submitted"
  | "email_sent"
  | "tracked_event";

export interface UserTimelineEvent {
  timestamp: number;
  kind: UserTimelineEventKind;
  label: string;
  detail?: string;
  roomId?: string;
  roomTopic?: string;
  wasAnonymous: boolean;
}

export interface UserHistoryVote {
  id: string;
  statementId: string;
  voteType: VoteType;
  timestamp: number;
  anonymousUserId?: string;
  statementText?: string;
  roomId?: string;
}

export interface UserHistoryActivity {
  date: string;
  userId: string;
  timestamp: number;
}

export interface UserHistoryData {
  user: UserHistorySession;
  anonymousUserIds: string[];
  timeline: UserTimelineEvent[];
  rooms: DebateRoom[];
  statements: Statement[];
  votes: UserHistoryVote[];
  rants: Rant[];
  activities: UserHistoryActivity[];
}

export interface DevAnonDebate extends DebateRoom {
  invitePath: string;
  anonymousLinkId: Required<DebateRoom>["anonymousLinkId"];
}

export interface EnrichmentConfig {
  enabled: boolean;
  averageIntervalMins: number;
}

export type Environment = "production" | "development";

export interface UserTimelineEntry {
  id: string;
  nickname: string;
  email: string;
  createdAt: number;
  lastActive: number;
  activeDays?: number[]; // UTC day-start timestamps for days with any action
  isTestUser?: boolean;
  isDeveloper?: boolean;
}

export interface RoomVoteDepthBucket {
  statementsVotedOn: number;
  reachedVoterCount: number;
  reachedPercent: number;
  stoppedVoterCount: number;
}

export interface RoomVoteDepth {
  statementCount: number;
  voterCount: number;
  medianStatementsVotedOn: number;
  buckets: RoomVoteDepthBucket[];
}

export interface RoomActivity {
  roomId: string;
  voteDepth: RoomVoteDepth;
}

export interface WeeklySignupCount {
  weekLabel: string;
  signups: number;
  weekStart: number;
}

// Mirrors UserEvent on backend
export interface UserEvent {
  id?: string;
  type: string;
  userId: string | null;
  roomId?: string;
  url?: string;
  referralUserId?: string;
  durationMs?: number;
  createdAt: number;
  sessionId?: string | null;
}

export type NewAnalyticsEvent = Pick<
  UserEvent,
  "type" | "roomId" | "referralUserId" | "durationMs"
>;

export interface VoteStats {
  total: number;
  uniqueVoters: number;
  avgVotesPerUser: number;
  byType: Record<string, number>;
  distributionByUser: Record<string, number>;
}

export interface SentEmail {
  id: string;
  recipientId: string;
  recipientEmail: string;
  template: string;
  sentAt: number;
  previewSubject?: string;
  previewHtml?: string;
}
export interface CampaignFunnelSteps {
  arrived: number;
  didAnythingMore: number;
  addedEmailOnFlyerScreen: number;
  votedMoreThanOnce: number;
  addedResponse: number;
  viewedSecondPost: number;
  votedOnSecondPost: number;
  addedEmailLater: number;
}

// Each person is attributed to the channel they first arrived through.
export interface CampaignFunnel {
  campaignName: string;
  flyerScan: CampaignFunnelSteps;
  directUrl: CampaignFunnelSteps;
  arrivedViaBoth: number;
}

export interface NewsletterSectionContent {
  title: string;
  text: string;
  imageUrl: string;
  imageLink: string;
}

export interface NewsletterContent {
  editionNumber: number;
  subject: string;
  sections: [NewsletterSectionContent, NewsletterSectionContent, NewsletterSectionContent];
}

export interface SavedNewsletter extends NewsletterContent {
  sentAt?: number;
  updatedAt: number;
}

export interface SavedNewsletterList {
  newsletters: SavedNewsletter[];
  nextEditionNumber: number;
}

export interface Message {
  nickname: string;
  text: string;
}
