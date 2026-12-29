import { countRecords, createClientFromEnv, deleteRecord, insert, insertAndReturn, insertMany, selectAll, selectAllWithoutLimit, update, updateMany, upsert, upsertMany } from "./db-utils.ts";
import { toTimestamp } from "./time-utils.ts";
import {
  AppFeedbackVote,
  AvatarAnimal,
  DemographicAnswer,
  DemographicQuestion,
  Event,
  FlyerPlacement,
  InternalVar,
  InternalVarKey,
  NewDemographicAnswer,
  NewEvent,
  NewEventDemographicQuestion,
  NewFlyerPlacement,
  NewRoomDemographicQuestion,
  RoomDemographicQuestion,
  NewUserEvent,
  NewUserReport,
  PostLike,
  RateLimitedAction,
  RateLimitedActionType,
  RoomFollow,
  RoomView,
  SentEmail,
  StatementMerge,
  StatementTag,
  StatementTagLink,
  UserEvent,
  UserPresence,
  UserReport,
  Vote
  // @ts-ignore
} from "./types.tsx";
import type { Card, CardResponse } from "./card-types.ts";
import { RouteError } from "./route-error.ts";

const PRESENCE_TTL = 10_000;

export const updatePresence = async (
  userId: string,
  currentRoomIndex: number,
  avatarAnimal: AvatarAnimal
) =>
  upsert(
    "presences",
    { userId, currentRoomIndex, avatarAnimal, lastUpdated: new Date().toISOString() },
    "userId"
  );

export const getRecentPresences = async () =>
  selectAll<UserPresence>(
    "presences",
    {},
    (q: any) => q.gte("lastUpdated", new Date(Date.now() - PRESENCE_TTL).toISOString())
  );

export const insertUserReport = async (report: NewUserReport) => {
  return insert<NewUserReport>("user_reports", report);
};

export const getUserReports = async () => {
  return selectAll<UserReport>("user_reports");
};

export const insertEvent = async (event: NewEvent): Promise<Event> =>
  insertAndReturn<Event>("events", event);

export const getEventById = async (eventId: number): Promise<Event | null> => {
  const [event] = await selectAllWithoutLimit<Event>("events", { id: eventId });
  return event ?? null;
};

export const insertDemographicQuestion = async (question: NewRoomDemographicQuestion) => {
  return insert<NewRoomDemographicQuestion>("demographic_questions", question);
};

export const getDemographicQuestionsForEvent = async (eventId: number): Promise<DemographicQuestion[]> =>
  selectAllWithoutLimit<DemographicQuestion>("demographic_questions", { eventId }, "position");

export const countDemographicAnswersForQuestionIds = async (
  questionIds: number[],
): Promise<number> => {
  if (questionIds.length === 0) return 0;
  return countRecords("demographic_answers", {}, (q: any) =>
    q.in("questionId", questionIds),
  );
};

export const deleteDemographicQuestionsForEvent = async (eventId: number): Promise<void> => {
  const { success, error } = await deleteRecord("demographic_questions", { eventId });
  if (!success) throw new Error(error);
};

export const insertEventDemographicQuestions = async (questions: NewEventDemographicQuestion[]): Promise<void> =>
  insertMany("demographic_questions", questions);

export const getDemographicQuestionsForRoom = async (roomId: string) => {
  return selectAll<RoomDemographicQuestion>("demographic_questions", { roomId });
};

export const getDemographicQuestion = async (
  questionId: number,
): Promise<DemographicQuestion | undefined> => {
  const [question] = await selectAllWithoutLimit<DemographicQuestion>(
    "demographic_questions",
    { id: questionId },
  );
  return question;
};

export const getDemographicQuestionsForRooms = async (roomIds: string[]) => {
  return selectAll<RoomDemographicQuestion>(
    "demographic_questions",
    {},
    (q: any) => q.in("roomId", roomIds),
  );
};

export const getDemographicQuestionsForEvents = async (
  eventIds: number[],
): Promise<DemographicQuestion[]> => {
  if (eventIds.length === 0) return [];
  return selectAllWithoutLimit<DemographicQuestion>(
    "demographic_questions",
    {},
    "position",
    (q: any) => q.in("eventId", eventIds),
  );
};

export const getDemographicAnswersForQuestionIds = async (
  questionIds: number[],
) => {
  return selectAllWithoutLimit<DemographicAnswer>(
    "demographic_answers",
    {},
    "id",
    (q: any) => q.in("questionId", questionIds),
  );
};

export const getAttendeeAnswers = async (
  userId: string,
  questionIds: number[],
): Promise<DemographicAnswer[]> =>
  selectAllWithoutLimit<DemographicAnswer>(
    "demographic_answers",
    { userId },
    "id",
    (q: any) => q.in("questionId", questionIds),
  );

export const replaceDemographicAnswers = async (
  userId: string,
  questionId: number,
  answers: string[],
): Promise<void> => {
  const { success, error } = await deleteRecord(
    "demographic_answers",
    { userId, questionId },
  );
  if (!success) throw new Error(error);
  const rows: NewDemographicAnswer[] = answers.map((answer) => ({
    userId,
    questionId,
    answer,
  }));
  await insertMany("demographic_answers", rows);
};

export const getAnsweredDemographicQuestionIds = async (
  userId: string,
): Promise<number[]> => {
  const answers = await selectAll<DemographicAnswer>(
    "demographic_answers",
    { userId },
  );
  return answers.map((a) => a.questionId);
};

export const insertDataDump = async (kind: string, payload: Record<string, unknown>) => {
  return insert<{ kind: string; payload: Record<string, unknown> }>("data_dumps", { kind, payload });
};

export const insertFlyerEmail = async (email: string) => {
  return insert<{ email: string }>("flyer_emails", { email });
};

export const getFlyerScans = async () => {
  return selectAll<{ flyer: string }>("flyer_scans");
};

export const getFlyerScansForFlyer = async (flyer: string) =>
  selectAllWithoutLimit<{ flyer: string; userId: string | null; createdAt: string }>(
    "flyer_scans",
    { flyer },
  );

export const insertFlyerScan = async (
  flyer: string,
  userId?: string,
) => {
  return insert<{ flyer: string; userId?: string }>("flyer_scans", {
    flyer,
    ...(userId ? { userId } : {}),
  });
};

export const getFlyerPlacementsForRoom = async (roomId: string) =>
  selectAll<FlyerPlacement>("flyer_placements", { roomId }, (q: any) => q.order("flyerGroup"));

export const insertFlyerPlacements = async (placements: NewFlyerPlacement[]) =>
  insert("flyer_placements", placements);

export const hasSentEmail = async (userId: string, emailType: string): Promise<boolean> =>
  (await countRecords("sent_emails", { userId, emailType })) > 0;

export const recordSentEmail = async (userId: string, emailType: string) =>
  insert("sent_emails", { userId, emailType });

export const getSentEmailsForUser = async (userId: string): Promise<SentEmail[]> => {
  const rows = await selectAll<{ id: string; userId: string; emailType: string; sentAt: string }>(
    "sent_emails",
    { userId },
  );
  return rows.map((row) => ({ ...row, sentAt: new Date(row.sentAt).getTime() }));
};

export const getFlyerEmails = async () => {
  return selectAll<{ email: string }>("flyer_emails");
};

export const insertOrgEmail = async (email: string) => {
  return insert<{ email: string }>("org_signups", { email });
};

export const getOrgEmails = async () => {
  return selectAll<{ email: string }>("org_signups");
};

export const getMergesForRoom = async (roomId: string): Promise<StatementMerge[]> => {
  return selectAll<StatementMerge>("statement_merges", { roomId });
};

export const getStatementTagsForRoom = async (roomId: string): Promise<StatementTag[]> => {
  return selectAll<StatementTag>("statement_tags", { roomId });
};

export const getStatementTagLinksForRoom = async (roomId: string): Promise<StatementTagLink[]> => {
  return selectAll<StatementTagLink>("statement_tag_links", { roomId });
};

export const getOrCreateStatementTag = async (
  roomId: string,
  name: string,
  userId: string,
): Promise<StatementTag> => {
  const supabase = createClientFromEnv();

  const { data: existing } = await supabase
    .from("statement_tags")
    .select("*")
    .eq("roomId", roomId)
    .eq("name", name)
    .maybeSingle();
  if (existing) return existing as StatementTag;

  return insertAndReturn<StatementTag>("statement_tags", { roomId, name, createdBy: userId });
};

export const addStatementTagLink = async (
  roomId: string,
  statementId: string,
  tagId: string,
  userId: string,
) => insert("statement_tag_links", { roomId, statementId, tagId, createdBy: userId });

export const removeStatementTagLink = async (statementId: string, tagId: string) =>
  deleteRecord("statement_tag_links", { statementId, tagId });

export const getCertifyCardEvents = async () => {
  return selectAll<UserEvent>(
    "user_events",
    {},
    (q: any) => q.like("type", "certify_card_%").select("type, createdAt"),
  );
};

export const getCommunityTeaserEvents = async () => {
  return selectAll<UserEvent>(
    "user_events",
    {},
    (q: any) => q.like("type", "community_teaser_%").select("type"),
  );
};

export const getOneBillionEvents = async () => {
  return selectAll<UserEvent>(
    "user_events",
    {},
    (q: any) => q.like("type", "one_billion_%").select("type, userId"),
  );
};

export const getFundingEvents = async () => {
  return selectAll<UserEvent>(
    "user_events",
    {},
    (q: any) => q.like("type", "funding_%").select("type, userId"),
  );
};

export const getFlyerSwipeEvents = async () => {
  return selectAll<UserEvent>(
    "user_events",
    {},
    (q: any) =>
      q.or("type.like.flyer_swipe_%,type.eq.flyer_results_get_results_clicked").select("type, userId"),
  );
};

export const getSwipeSixEvents = async () => {
  return selectAll<UserEvent>(
    "user_events",
    {},
    (q: any) => q.like("type", "swipe_six_%").select("type, userId"),
  );
};

export const getEventsWithTypePrefix = async (prefix: string, columns = "type, userId") =>
  selectAll<UserEvent>("user_events", {}, (q: any) => q.like("type", `${prefix}%`).select(columns));

export const getCreateRoomEvents = () => getEventsWithTypePrefix("create_room_");

export const getFlyerLandingEvents = async () => {
  return selectAll<UserEvent>(
    "user_events",
    {},
    (q: any) => q.like("type", "flyer_landing_%").select("type, userId"),
  );
};

export const getFlyerScreenEvents = async (types: string[]) =>
  selectAll<UserEvent>(
    "user_events",
    {},
    (q: any) => q.in("type", types).select("type, userId, createdAt"),
  );

export const getEventDurations = async (type: string) =>
  selectAllWithoutLimit<Pick<UserEvent, "durationMs">>(
    "user_events",
    { type },
    "createdAt",
    (q: any) => q.select("durationMs"),
  );

export const getAppLoadEvents = async (userIds: string[]) =>
  userIds.length === 0
    ? []
    : selectAll<UserEvent>(
      "user_events",
      { type: "initial_load" },
      (q: any) => q.in("userId", userIds).select("userId, createdAt"),
    );

export const getOrganizersEvents = async () => {
  return selectAll<UserEvent>(
    "user_events",
    {},
    (q: any) => q.like("type", "organizers_%").select("type, userId"),
  );
};

export const insertAnalyticsEvent = async (event: NewUserEvent) => {
  return insert<NewUserEvent>( "user_events", event );
};

export const getEventsForUser = async (userId: string): Promise<UserEvent[]> =>
  selectAllWithoutLimit<UserEvent>("user_events", { userId }, "createdAt");

export const getUniqueUserIdsForEvent = async (type: string): Promise<Set<string>> => {
  const events = await selectAllWithoutLimit<UserEvent>("user_events", { type });
  return new Set(events.map(e => e.userId).filter((id): id is string => id !== null));
};

export const getAllEventsOfType = async (type: string): Promise<UserEvent[]> =>
  selectAllWithoutLimit<UserEvent>("user_events", { type }, "createdAt");

export const getEventsOfType = async (type: string): Promise<UserEvent[]> => {
  return selectAll<UserEvent>("user_events", { type });
};

export const countEventsOfType = async (type: string): Promise<number> =>
  countRecords("user_events", { type });

export const getRecentUserEvents = async (sinceTs: number): Promise<UserEvent[]> =>
  selectAll<UserEvent>(
    "user_events",
    {},
    (q: any) => q.gte("createdAt", new Date(sinceTs).toISOString()),
  );

export const getAllUserEventsSince = async (sinceTs: number): Promise<UserEvent[]> => {
  const events = await selectAllWithoutLimit<UserEvent>(
    "user_events",
    {},
    "createdAt",
    (q: any) => q.gte("createdAt", new Date(sinceTs).toISOString()),
  );
  return events.map((event) => ({ ...event, createdAt: toTimestamp(event.createdAt) }));
};

export const tagEventsWithSession = async (eventIds: string[], sessionId: string) =>
  updateMany("user_events", eventIds, { sessionId });

export const setInternalVar = async (key: InternalVarKey, value: any) =>
  upsert(
    "internal_vars",
    { key, value: JSON.stringify(value) },
    "key"
  );
  
export const getInternalVar = async <T>(key: InternalVarKey): Promise<T | null> =>
  selectAll<InternalVar>("internal_vars", { key })
    .then((vars) => (vars[0] ? JSON.parse(vars[0].value) : null));

export const getLastRateLimitedActionAt = async (
  userId: string,
  type: RateLimitedActionType,
): Promise<number | null> => {
  const rateLimitedActions =
    await selectAllWithoutLimit<RateLimitedAction>(
      "rate_limited_actions",
      { userId, type },
      "lastActionAt",
    );
  return rateLimitedActions[0]?.lastActionAt ?? null;
};

export const saveRateLimitedAction = async (
  rateLimitedAction: RateLimitedAction,
) =>
  upsert("rate_limited_actions", rateLimitedAction, "userId,type");

export const insertCard = async (card: Card) => {
  const { success, error } = await insert("cards", card);
  if (!success) throw new Error(error ?? "Couldn't save the card");
};

export const getCardsForRoom = async (roomId: string): Promise<Card[]> =>
  selectAllWithoutLimit<Card>("cards", { roomId }, "createdAt");

export const getVisibleCardsForRoom = async (
  roomId: string,
): Promise<Card[]> =>
  selectAllWithoutLimit<Card>(
    "cards",
    { roomId, isHidden: false },
    "createdAt",
  );

export const getCardOrThrow = async (cardId: string): Promise<Card> => {
  const [card] = await selectAllWithoutLimit<Card>("cards", { id: cardId });
  if (!card) throw new RouteError("Card not found", 404);
  return card;
};

export const saveCardHidden = async (
  cardId: string,
  isHidden: boolean,
) => {
  const { success, error } = await update(
    "cards",
    { id: cardId },
    { isHidden },
  );
  if (!success) throw new Error(error ?? "Couldn't update the card");
};

export const saveCardResponse = async (response: CardResponse) => {
  const { success, error } = await upsert(
    "responses",
    response,
    "itemId,userId",
  );
  if (!success) throw new Error(error ?? "Couldn't save the answer");
};

export const getResponsesForCards = async (
  cardIds: string[],
): Promise<CardResponse[]> => {
  if (cardIds.length === 0) return [];
  return selectAllWithoutLimit<CardResponse>(
    "responses",
    {},
    "id",
    (q: any) => q.in("itemId", cardIds),
  );
};

export const getUserResponsesForCards = async (
  userId: string,
  cardIds: string[],
): Promise<CardResponse[]> => {
  if (cardIds.length === 0) return [];
  return selectAllWithoutLimit<CardResponse>(
    "responses",
    { userId },
    "id",
    (q: any) => q.in("itemId", cardIds),
  );
};

export const saveCoverCardSwipe = async (userId: string, roomId: string) =>
  upsert("cover_card_swipes", { userId, roomId, swipedAt: Date.now() }, "userId,roomId");

export const getCoverCardSwipedRoomIds = async (userId: string): Promise<Set<string>> => {
  const rows = await selectAll<{ roomId: string }>("cover_card_swipes", { userId });
  return new Set(rows.map((r) => r.roomId));
};

export const deleteCoverCardSwipesForUser = async (userId: string) =>
  deleteRecord("cover_card_swipes", { userId });

export const saveCardSwipe = async (userId: string, roomId: string, cardType: string) =>
  upsert("card_swipes", { userId, roomId, cardType, swipedAt: Date.now() }, "userId,roomId,cardType");

export const getCardSwipesForUser = async (userId: string): Promise<{ roomId: string; cardType: string }[]> =>
  selectAll<{ roomId: string; cardType: string }>("card_swipes", { userId });

export const deleteCardSwipesForUser = async (userId: string) =>
  deleteRecord("card_swipes", { userId });

export const saveRoomView = async (view: RoomView) =>
  upsert("room_views", view, "userId,roomId");

export const getRoomViewsForUser = async (userId: string): Promise<RoomView[]> =>
  selectAll<RoomView>("room_views", { userId });

export const getAllRoomViews = async (): Promise<RoomView[]> =>
  selectAllWithoutLimit<RoomView>("room_views");

export const deleteRoomView = async (userId: string, roomId: string) =>
  deleteRecord("room_views", { userId, roomId });

export const bulkUpsertRoomViews = async (views: RoomView[]) =>
  upsert("room_views", views as any, "userId,roomId");

export const saveAppFeedbackVote = async (vote: AppFeedbackVote) =>
  upsert("app_feedback_votes", vote, "userId,statementKey");

export const getAppFeedbackVotesForUser = async (userId: string): Promise<AppFeedbackVote[]> =>
  selectAllWithoutLimit<AppFeedbackVote>("app_feedback_votes", { userId });

export const getAllAppFeedbackVotes = async (): Promise<AppFeedbackVote[]> =>
  selectAllWithoutLimit<AppFeedbackVote>("app_feedback_votes");

export const deleteAppFeedbackVotesForUser = async (userId: string) =>
  deleteRecord("app_feedback_votes", { userId });

const POST_LIKES_TABLE_NAME = "post_likes";

export const getPostLikes = async (
  postId: string,
): Promise<PostLike[]> =>
  selectAllWithoutLimit<PostLike>(POST_LIKES_TABLE_NAME, { postId });

export const getAllPostLikes = async (): Promise<PostLike[]> =>
  selectAllWithoutLimit<PostLike>(POST_LIKES_TABLE_NAME);

export const getPostLikesForUser = async (
  userId: string,
): Promise<PostLike[]> =>
  selectAllWithoutLimit<PostLike>(POST_LIKES_TABLE_NAME, { userId });

export const savePostLike = async (
  userId: string,
  postId: string,
) =>
  upsertMany(
    POST_LIKES_TABLE_NAME,
    [{ userId, postId }],
    "userId,postId",
  );

export const savePostLikes = async (likes: PostLike[]) =>
  upsertMany(POST_LIKES_TABLE_NAME, likes, "userId,postId");

const deletePostLikesMatching = async (
  conditions: Partial<PostLike>,
) => {
  const { error } = await deleteRecord(
    POST_LIKES_TABLE_NAME,
    conditions,
  );
  if (error) throw new Error(error);
};

export const deletePostLike = async (
  userId: string,
  postId: string,
) => deletePostLikesMatching({ userId, postId });

export const deletePostLikesForUser = async (userId: string) =>
  deletePostLikesMatching({ userId });

const VOTES_TABLE_NAME = "votes";

export const getVote = async (
  statementId: string,
  userId: string,
): Promise<Vote | null> => {
  const [vote] = await selectAllWithoutLimit<Vote>(VOTES_TABLE_NAME, {
    statementId,
    userId,
  });
  return vote ?? null;
};

export const getVotesOfUserOnStatements = async (
  userId: string,
  statementIds: string[],
): Promise<Vote[]> => {
  if (statementIds.length === 0) return [];
  return selectAllWithoutLimit<Vote>(
    VOTES_TABLE_NAME,
    { userId },
    "id",
    (query) => query.in("statementId", statementIds),
  );
};

export const getAllVotes = async (): Promise<Vote[]> =>
  selectAllWithoutLimit<Vote>(VOTES_TABLE_NAME);

export const getVotesForUser = async (userId: string): Promise<Vote[]> =>
  selectAllWithoutLimit<Vote>(VOTES_TABLE_NAME, { userId });

export const getVotesForStatement = async (
  statementId: string,
): Promise<Vote[]> =>
  selectAllWithoutLimit<Vote>(VOTES_TABLE_NAME, { statementId });

export const saveVote = async (vote: Vote) => {
  await bulkSaveVotes([vote]);
};

export const bulkSaveVotes = async (votes: Vote[]) =>
  upsertMany(VOTES_TABLE_NAME, votes, "statementId,userId");

export const deleteVote = async (statementId: string, userId: string) => {
  const { error } = await deleteRecord(VOTES_TABLE_NAME, {
    statementId,
    userId,
  });
  if (error) throw new Error(error);
};

export const saveRoomFollow = async (userId: string, roomId: string) =>
  upsert(
    "room_follows",
    { userId, roomId, followedAt: Date.now() },
    "userId,roomId",
  );

export const getFollowedRoomIds = async (userId: string): Promise<Set<string>> => {
  const rows = await selectAll<{ roomId: string }>("room_follows", { userId });
  return new Set(rows.map((r) => r.roomId));
};

export const bulkUpsertRoomFollows = async (follows: RoomFollow[]) =>
  upsert("room_follows", follows as any, "userId,roomId");

export const recordRoomEngagement = async (
  userId: string,
  roomId: string,
  now: number = Date.now(),
) => {
  await Promise.all([
    saveRoomFollow(userId, roomId),
    saveRoomView({ userId, roomId, lastSeenAt: now }),
  ]);
};

export const throwIfNotFound = <T,>(value: T | null | undefined, label: string): T => {
  if (value === null || value === undefined) throw new Error(`${label} not found`);
  return value;
};
