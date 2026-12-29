import {
  ActivityFeedData,
  ActivityMetricsData,
  AnalysisData,
  CohortFunnelData,
  DevAnonDebate,
  DryRunResult,
  Feedback,
  FeedbackCardResults,
  RoomActivity,
  GGWashImportResult,
  FeatureResults,
  FunnelMetricsData,
  PublicStatsData,
  RetentionStatsData,
  RoomAlert,
  SentEmail,
  RoomAwaitingApproval,
  Statement,
  StatementApprovalDecision,
  SubHeard,
  UserHistoryData,
  UserHistorySession,
  UserPresence,
  UserSession,
  WeeklySignupCount,
  UserEvent,
  NewAnalyticsEvent,
  type DebateRoom,
  type NewDebateRoom,
  type RoomEdits,
  type VoteOnStatementOptions,
  type SubmitStatementOptions,
  type VoteType,
  EnrichmentConfig,
  ClusterNamingConfig,
  ClusterNameReviewRoom,
  RoomSummary,
  DeckOrder,
  SwipeSixItem,
  type Event,
  type NewEvent,
  type LiveEventAction,
  type LiveEventView,
  type DemographicQuestion,
  type EventOnboardingQuestionInput,
  type EventOnboardingQuestionList,
  type AttendeeOnboarding,
  type SupportViewStats,
  type EventApprovalView,
  type AudienceBreakdownQuestion,
  type EventPost,
  type EventPostCard,
  type EventCardAnswer,
  type NewEventCard,
  type EventReport,
  type EventReportAudience,
  type LiveHeartbeat,
  EventSummary,
  StatementMerge,
  StatementTag,
  StatementTagLink,
} from "../types";
import {
  AskTheDataResponse,
  FlyerVoteResponse,
  QuickFlyerVoteResponse,
  RoomStatusResponse,
  UserSessionResponse,
} from "../types/api-responses";
import type { AnonymityBreakdown, ParticipantJoin, ParticipationBreakdown, ReferrerShareCount, TrafficSourceCount } from "../components/room/RoomAnalyticsModal";
import type { RoomDebugData } from "../components/room/RoomDebugDataPanel";
import {
  BaseApiClient,
  ApiResponse,
} from "./api-client";
import { getSessionId } from "./session-store";
import { FeatureFlags, isFeatureEnabled } from "./constants/feature-flags";
import type { FeedbackStatementKey } from "./constants/feedback-statements";
import type { VotedFeedback } from "./feedback-cards";
import { getEnvironment } from "./constants/general";
import { convertImageToJPEG, shouldConvertImage } from "./image-converter";
import { safelyGetStorageItem, safelySetStorageItem } from "./localStorage";
import FingerprintJS from "@fingerprintjs/fingerprintjs";

export async function safelyMakeApiCall<T>(
  callFn: () => Promise<ApiResponse<T>>
): Promise<ApiResponse<T> | null> {
  try {
    const response = await callFn();
    if (response.success) {
      return response;
    } else {
      throw new Error(response.error || "Unknown error");
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Unknown error";
    console.error("API call failed:", errorMsg);
    return null;
  }
}

export interface LiveEventRequestOptions {
  includesHeadcount: boolean;
  heartbeat?: LiveHeartbeat;
}

export interface EventPostRequestOptions {
  includesVoteCounts: boolean;
}

class ApiClient extends BaseApiClient {
  async getUser() {
    return this.request<{ user: UserSession }>("/user/me");
  }

  async sendMagicLink(email: string) {
    return this.request<undefined>("/auth/send-magic-link", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }

  async verifyMagicLink(token: string) {
    return this.request<UserSessionResponse>("/auth/verify-magic-link", {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  }

  async loginViaEmailLink(token: string) {
    return this.request<UserSessionResponse>("/auth/email-link-login", {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  }

  async sendSmsCode(phone: string, requireExisting: boolean = false) {
    return this.request<undefined>("/auth/send-sms-code", {
      method: "POST",
      body: JSON.stringify({ phone, requireExisting }),
    });
  }

  async verifySmsCode(phone: string, code: string, tosAcknowledged: boolean = true, privacyPolicyAcknowledged: boolean = true) {
    return this.request<UserSessionResponse>("/auth/verify-sms-code", {
      method: "POST",
      body: JSON.stringify({ phone, code, tosAcknowledged, privacyPolicyAcknowledged }),
    });
  }

  async addPhoneToAccount(phone: string, code: string) {
    return this.request<{ user: UserSession }>("/auth/add-phone-to-account", {
      method: "POST",
      body: JSON.stringify({ phone, code }),
    });
  }

  async addEmailToAccount(email: string) {
    return this.request<{ user: UserSession }>("/auth/add-email-to-account", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }

  async anonAddEmailAndLogin(email: string) {
    return this.request<
      | { requiresOtp: false; user: UserSession }
      | { requiresOtp: true; email: string }
    >("/auth/anon-add-email-and-login", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }

  async updateAvatar(avatarAnimal: string) {
    return this.request<{ user: UserSession }>("/account/avatar", {
      method: "POST",
      body: JSON.stringify({ avatarAnimal }),
    });
  }

  async logout() {
    return this.request<undefined>("/account/logout", { method: "POST" });
  }

  async subscribeToUpdates() {
    return this.request<{ user: UserSession }>("/account/subscribe-updates", {
      method: "POST",
    });
  }

  // Room management
  async createRoom(
    newDebate: NewDebateRoom,
  ): Promise<ApiResponse<DebateRoom>> {
    return this.request<DebateRoom>("/room/create", {
      method: "POST",
      body: JSON.stringify(newDebate),
    });
  }

  async uploadDebateImage(
    imageFile: File,
  ): Promise<ApiResponse<{ imageUrl: string; filename: string }>> {
    const fileToUpload = shouldConvertImage(imageFile)
      ? await convertImageToJPEG(imageFile)
      : imageFile;

    const formData = new FormData();
    formData.append("image", fileToUpload);

    return await this.request<{
      imageUrl: string;
      filename: string;
    }>("/upload-debate-image", {
      method: "POST",
      body: formData,
    });
  }

  async createEvent(newEvent: NewEvent): Promise<ApiResponse<{ event: EventSummary }>> {
    return this.request<{ event: EventSummary }>("/event/create", {
      method: "POST",
      body: JSON.stringify(newEvent),
    });
  }

  async getEvents(
    community?: string,
  ): Promise<ApiResponse<{ events: EventSummary[] }>> {
    const params = new URLSearchParams();
    if (community) params.append("community", community);
    const queryString = params.toString();
    return this.request<{ events: EventSummary[] }>(
      `/events${queryString ? `?${queryString}` : ""}`,
    );
  }

  async getEvent(
    eventId: string,
  ): Promise<ApiResponse<{ event: Event }>> {
    return this.request<{ event: Event }>(`/event/${eventId}`);
  }

  async getLiveEvent(
    eventId: string,
    { includesHeadcount, heartbeat }: LiveEventRequestOptions,
  ): Promise<ApiResponse<{ live: LiveEventView }>> {
    const queryParams = new URLSearchParams();
    if (includesHeadcount) queryParams.set("includesHeadcount", "true");
    if (heartbeat) {
      queryParams.set("screen", heartbeat.screen);
      queryParams.set("shownRoomId", heartbeat.shownRoomId ?? "");
    }
    const queryString = queryParams.toString();
    const query = queryString ? `?${queryString}` : "";
    return this.request<{ live: LiveEventView }>(`/event/${eventId}/live${query}`);
  }

  async updateLiveEvent(
    eventId: string,
    action: LiveEventAction,
    displayKey?: string,
  ): Promise<ApiResponse<{ live: LiveEventView }>> {
    return this.request<{ live: LiveEventView }>(`/event/${eventId}/live`, {
      method: "POST",
      body: JSON.stringify({ ...action, displayKey }),
    });
  }

  async getEventOnboardingQuestions(
    eventId: string,
  ): Promise<ApiResponse<EventOnboardingQuestionList>> {
    return this.request<EventOnboardingQuestionList>(
      `/event/${eventId}/onboarding/questions`,
    );
  }

  async getAttendeeOnboarding(
    eventId: string,
  ): Promise<ApiResponse<AttendeeOnboarding>> {
    return this.request<AttendeeOnboarding>(
      `/event/${eventId}/onboarding`,
    );
  }

  async saveEventDemographicAnswer(
    eventId: string,
    questionId: string,
    answers: string[],
  ) {
    return this.request<undefined>(
      `/event/${eventId}/demographic-answers`,
      {
        method: "POST",
        body: JSON.stringify({ questionId, answers }),
      },
    );
  }

  async updateEventOnboardingQuestions(
    eventId: string,
    questions: EventOnboardingQuestionInput[],
  ): Promise<ApiResponse<{ questions: DemographicQuestion[] }>> {
    return this.request<{ questions: DemographicQuestion[] }>(`/event/${eventId}/onboarding/questions`, {
      method: "PUT",
      body: JSON.stringify({ questions }),
    });
  }

  async getSupportView(
    eventId: string,
    displayKey: string | null,
  ): Promise<ApiResponse<{ stats: SupportViewStats }>> {
    const query = displayKey ? `?${new URLSearchParams({ displayKey })}` : "";
    return this.request<{ stats: SupportViewStats }>(`/event/${eventId}/support${query}`);
  }

  async getEventApproval(
    eventId: string,
    displayKey: string | null,
  ): Promise<ApiResponse<{ approval: EventApprovalView }>> {
    const query = displayKey
      ? `?${new URLSearchParams({ displayKey })}`
      : "";
    return this.request<{ approval: EventApprovalView }>(
      `/event/${eventId}/approval${query}`,
    );
  }

  async getAudienceBreakdown(
    eventId: string,
    displayKey: string | null,
  ): Promise<
    ApiResponse<{ questions: AudienceBreakdownQuestion[] }>
  > {
    const query = displayKey
      ? `?${new URLSearchParams({ displayKey })}`
      : "";
    return this.request<{ questions: AudienceBreakdownQuestion[] }>(
      `/event/${eventId}/audience-breakdown${query}`,
    );
  }

  async getEventPost(
    roomId: string,
    { includesVoteCounts }: EventPostRequestOptions,
  ): Promise<ApiResponse<{ post: EventPost }>> {
    const query = includesVoteCounts ? "" : "?includesVoteCounts=false";
    return this.request<{ post: EventPost }>(`/event-post/${roomId}${query}`);
  }

  async addCard(
    roomId: string,
    card: NewEventCard,
  ): Promise<ApiResponse<{ card: EventPostCard }>> {
    return this.request<{ card: EventPostCard }>(
      `/room/${roomId}/card`,
      { method: "POST", body: JSON.stringify({ card }) },
    );
  }

  async answerCard(
    cardId: string,
    answer: EventCardAnswer,
  ): Promise<ApiResponse<{ card: EventPostCard }>> {
    return this.request<{ card: EventPostCard }>(
      `/card/${cardId}/answer`,
      { method: "POST", body: JSON.stringify({ answer }) },
    );
  }

  async getEventReport(
    eventId: string,
    audience: EventReportAudience,
  ): Promise<ApiResponse<{ report: EventReport }>> {
    const query = new URLSearchParams({ audience });
    return this.request<{ report: EventReport }>(
      `/event/${eventId}/report?${query}`,
    );
  }

  async setEventStatementHidden(
    eventId: string,
    statementId: string,
    isHidden: boolean,
    displayKey: string | null,
  ): Promise<ApiResponse<{ statement: Statement }>> {
    return this.request<{ statement: Statement }>(`/event/${eventId}/support/statement/${statementId}/hidden`, {
      method: "POST",
      body: JSON.stringify({ isHidden, displayKey: displayKey ?? undefined }),
    });
  }

  async setEventCardHidden(
    eventId: string,
    cardId: string,
    isHidden: boolean,
    displayKey: string | null,
  ) {
    return this.request(`/event/${eventId}/support/card/${cardId}/hidden`, {
      method: "POST",
      body: JSON.stringify({ isHidden, displayKey: displayKey ?? undefined }),
    });
  }

  async setRoomInactive(roomId: string) {
    return this.request(`/room/${roomId}/inactive`, {
      method: "POST",
    });
  }

  async getRoomStatus(roomId: string) {
    return this.request<RoomStatusResponse>(`/room/${roomId}`);
  }

  async createAnonymousUser() {
    const environment = getEnvironment();
    
    let fingerprint = "unknown";
    try {
      const fp = await FingerprintJS.load();
      const result = await fp.get();
      fingerprint = result.visitorId;
    } catch (error) {
      console.error("Failed to generate fingerprint:", error);
    }
    
    const userAgent = navigator.userAgent;
    const webdriver = navigator.webdriver;
    
    return this.request<UserSessionResponse>("/user/anonymous", {
      method: "POST",
      body: JSON.stringify({ environment, fingerprint, userAgent, webdriver }),
    });
  }

  async markRoomSeen(roomId: string) {
    return this.request<{}>(`/rooms/${roomId}/seen`, {
      method: "POST",
    });
  }

  async getRoomAlerts() {
    return this.request<{ alerts: RoomAlert[] }>("/alerts/rooms");
  }

  async getActiveRooms(subHeard?: string, targetRoomId?: string) {
    const params = new URLSearchParams();
    if (subHeard) params.append("subHeard", subHeard);
    if (targetRoomId) params.append("targetRoomId", targetRoomId);
    params.append("onlyJoined", isFeatureEnabled(FeatureFlags.ONLY_JOINED_COMMUNITIES).toString());
    params.append("includeDemographics", isFeatureEnabled(FeatureFlags.DEMOGRAPHICS).toString());
    const queryString = params.toString();
    return this.request<{ rooms: DebateRoom[] }>(
      `/rooms/active${queryString ? `?${queryString}` : ""}`,
      { method: "POST" },
    );
  }

  async getSubHeards(): Promise<
    ApiResponse<{ subHeards: SubHeard[] }>
  > {
    const params = new URLSearchParams();
    params.append("onlyJoined", isFeatureEnabled(FeatureFlags.ONLY_JOINED_COMMUNITIES).toString());
    const queryString = params.toString();
    return this.request(`/subheards${queryString ? `?${queryString}` : ""}`);
  }

  async getExplorableSubHeards(): Promise<ApiResponse<SubHeard[]>> {
    const params = new URLSearchParams();
    const queryString = params.toString();
    return this.request(`/subheards/explorable${queryString ? `?${queryString}` : ""}`);
  }

  async createSubHeard(community: Partial<SubHeard>) {
    return this.request("/subheard/create", {
      method: "POST",
      body: JSON.stringify({ community }),
    });
  }

  async updateSubHeardSettings(community: SubHeard) {
    return this.request(`/subheard/${community.name}/settings`, {
      method: "PATCH",
      body: JSON.stringify({ settings: community }),
    });
  }

  async joinSubHeard(name: string) {
    return this.request<undefined>(`/subheard/${name}/join`, {
      method: "POST",
    });
  }

  async leaveSubHeard(name: string) {
    return this.request<undefined>(`/subheard/${name}/leave`, {
      method: "DELETE",
    });
  }

  async createModInvite(subHeardName: string) {
    return this.request<{ token: string }>(`/subheard/${subHeardName}/mod-invite`, {
      method: "POST",
    });
  }

  async acceptModInvite(subHeardName: string, token: string) {
    return this.request<undefined>(`/subheard/${subHeardName}/mod-invite/accept`, {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  }

  async clearSubHeardMods(subHeardName: string) {
    return this.request<undefined>(`/subheard/${subHeardName}/mods`, {
      method: "DELETE",
    });
  }

  async renameSubHeard(subHeardName: string, newName: string) {
    return this.request<{ newName: string }>(`/subheard/${subHeardName}/rename`, {
      method: "PATCH",
      body: JSON.stringify({ newName }),
    });
  }

  // Statement management
  async submitStatement(
    roomId: string,
    text: string,
    { source }: SubmitStatementOptions,
  ) {
    return this.request(`/room/${roomId}/statement`, {
      method: "POST",
      body: JSON.stringify({
        text,
        source,
      }),
    });
  }

  async extractTopicAndStatements(rant: string) {
    return this.request<{ topic: string; statements: string[] }>(
      "/rant/extract",
      {
        method: "POST",
        body: JSON.stringify({ rant }),
      },
    );
  }

  async getAssemblyAIToken() {
    return this.request<{ token: string }>(
      "/rant/assemblyai-token",
      { method: "POST" },
    );
  }

  async voteOnStatement(
    statementId: string,
    voteType: "agree" | "disagree" | "pass" | "super_agree",
    { source }: VoteOnStatementOptions,
  ) {
    type VoteResponse = {
      statement: Statement;
      user: UserSession;
      pointsEarned: number;
      userVote: VoteType | null;
    };
    return this.request<VoteResponse>(`/statement/${statementId}/vote`, {
      method: "POST",
      body: JSON.stringify({ voteType, source }),
    });
  }

  private async postFlyerVote<FlyerVoteResult>(
    endpoint: string,
    flyerId: string,
    statementId: string,
    vote: VoteType,
    flyerGroup?: number,
  ) {
    const environment = getEnvironment();
    return this.request<FlyerVoteResult>(endpoint, {
      method: "POST",
      body: JSON.stringify({
        flyerId,
        statementId,
        vote,
        environment,
        flyerGroup,
      }),
    });
  }

  async voteViaFlyer(
    flyerId: string,
    statementId: string,
    vote: VoteType,
    flyerGroup?: number,
  ) {
    return this.postFlyerVote<FlyerVoteResponse>(
      "/flyer/vote",
      flyerId,
      statementId,
      vote,
      flyerGroup,
    );
  }

  async quickVoteViaFlyer(
    flyerId: string,
    statementId: string,
    vote: VoteType,
    flyerGroup?: number,
  ) {
    return this.postFlyerVote<QuickFlyerVoteResponse>(
      "/flyer/quick-vote",
      flyerId,
      statementId,
      vote,
      flyerGroup,
    );
  }

  async submitFlyerEmail(email: string) {
    return this.request<undefined>(
      "/flyer/submit-email",
      {
        method: "POST",
        body: JSON.stringify({ email }),
      },
    );
  }

  async saveDataDump(kind: string, payload: Record<string, unknown>) {
    return this.request<undefined>("/data-dump", {
      method: "POST",
      body: JSON.stringify({ kind, payload }),
    });
  }

  async markChanceCardSwiped(roomId: string) {
    return this.request("/chance-card/mark-swiped", {
      method: "POST",
      body: JSON.stringify({ roomId }),
    });
  }

  async markCoverCardSwiped(roomId: string) {
    return this.request("/cover-card/mark-swiped", {
      method: "POST",
      body: JSON.stringify({ roomId }),
    });
  }

  async setPostLiked(postId: string, isLiked: boolean) {
    return this.request<undefined>(`/post/${postId}/like`, {
      method: "POST",
      body: JSON.stringify({ isLiked }),
    });
  }

  async saveDemographicAnswers(
    questionId: string,
    answers: string[],
  ) {
    return this.request<undefined>("/demographic-answer", {
      method: "POST",
      body: JSON.stringify({ questionId, answers }),
    });
  }

  async reportContent(
    type: "statement" | "ask-the-data",
    targetId: string,
    roomId: string,
    reason: string,
  ) {
    return this.request(`/report`, {
      method: "POST",
      body: JSON.stringify({ type, targetId, roomId, reason }),
    });
  }

  async flagStatement(statementId: string, roomId: string, reason: string) {
    return this.reportContent("statement", statementId, roomId, reason);
  }

  async flagAskTheDataResponse(recordId: string, roomId: string, reason: string) {
    return this.reportContent("ask-the-data", recordId, roomId, reason);
  }

  // Invite management
  async sendInvites(
    roomId: string,
    emails: string[],
    customMessage?: string,
  ) {
    return this.request(`/room/${roomId}/invite`, {
      method: "POST",
      body: JSON.stringify({ emails, customMessage }),
    });
  }

  // Development helpers
  async createSeedData() {
    return this.request("/seed/create", {
      method: "POST",
    });
  }

  async createTestRoom() {
    return this.request("/test-room/create", {
      method: "POST",
    });
  }

  async createRantTestRoom() {
    return this.request("/rant-test-room/create", {
      method: "POST",
    });
  }

  async createRealtimeTestRoom() {
    return this.request("/realtime-test-room/create", {
      method: "POST",
    });
  }

  async createScalabilityTest() {
    return this.request("/dev/scalability-test", {
      method: "POST",
    });
  }

  async createAnonDebate() {
    return this.request<DevAnonDebate>(
      "/dev/create-anon-enabled-debate",
      {
        method: "POST",
      },
    );
  }

  async getAnonDebates() {
    return this.request<{ debates: DevAnonDebate[] }>(
      "/dev/anon-debates",
      {
        method: "GET",
      },
    );
  }

  // Admin methods (require X-Admin-Key header)
  async adminGetUsers(adminKey: string) {
    return this.request<{ users: UserHistorySession[] }>("/admin/users", {
      headers: {
        "X-Admin-Key": adminKey,
      },
    });
  }

  async adminGetActiveDayCounts(adminKey: string) {
    return this.request<{ activeDayCounts: Record<string, number> }>(
      "/admin/users/active-day-counts",
      {
        headers: {
          "X-Admin-Key": adminKey,
        },
      },
    );
  }

  async adminGetSubHeards(adminKey: string) {
    return this.request<{ subHeards: SubHeard[] }>(
      "/admin/subheards",
      {
        headers: {
          "X-Admin-Key": adminKey,
        },
      },
    );
  }

  async adminUpdateSubHeardAdmin(
    subHeardName: string,
    newAdminId: string,
    adminKey: string,
  ) {
    return this.request(`/admin/subheard/${subHeardName}/admin`, {
      method: "PATCH",
      body: JSON.stringify({ newAdminId }),
      headers: {
        "X-Admin-Key": adminKey,
      },
    });
  }

  async adminRenameSubHeard(
    subHeardName: string,
    newName: string,
    adminKey: string,
  ) {
    return this.request(`/admin/subheard/${subHeardName}/rename`, {
      method: "PATCH",
      body: JSON.stringify({ newName }),
      headers: {
        "X-Admin-Key": adminKey,
      },
    });
  }

  async adminBackfillTokens(adminKey: string) {
    return this.request("/admin/backfill-tokens", {
      method: "POST",
      headers: {
        "X-Admin-Key": adminKey,
      },
    });
  }

  async adminGetDebates(adminKey: string) {
    return this.request<{ debates: DebateRoom[] }>("/admin/debates", {
      headers: {
        "X-Admin-Key": adminKey,
      },
    });
  }

  async adminToggleDebateActive(debateId: string, adminKey: string) {
    return this.request<{ debate: DebateRoom }>(
      `/admin/debate/${debateId}/toggle-active`,
      {
        method: "PATCH",
        headers: {
          "X-Admin-Key": adminKey,
        },
      },
    );
  }

  async adminUpdateUser(
    userId: string,
    updates: Partial<Pick<UserSession, "isDeveloper" | "isTestUser" | "isUnsubbedFromUpdates">>,
    adminKey: string,
  ) {
    return this.request(`/admin/user/${userId}`, {
      method: "PATCH",
      body: JSON.stringify({ updates }),
      headers: {
        "X-Admin-Key": adminKey,
      },
    });
  }

  async adminUpdateDebateSubHeard(
    debateId: string,
    newSubHeard: string | null,
    adminKey: string,
  ) {
    return this.request<{ debate: DebateRoom }>(
      `/admin/debate/${debateId}/subheard`,
      {
        method: "PATCH",
        body: JSON.stringify({ newSubHeard }),
        headers: {
          "X-Admin-Key": adminKey,
        },
      },
    );
  }

  async adminGetUserHistory(userId: string, adminKey: string) {
    return this.request<UserHistoryData>(
      `/admin/user-history/${userId}`,
      {
        headers: {
          "X-Admin-Key": adminKey,
        },
      },
    );
  }

  // Data fixes - one-time operations
  async adminDataFixNormalizeDupontCircle(adminKey: string) {
    return this.request("/admin/data-fix/normalize-dupont-circle", {
      method: "POST",
      headers: {
        "X-Admin-Key": adminKey,
      },
    });
  }

  // Create test room from Reddit post
  async adminCreateRedditSeedRoom(
    redditUrl: string,
    userId: string,
    adminKey: string,
    subHeard?: string,
  ) {
    return this.request("/reddit/seed", {
      method: "POST",
      body: JSON.stringify({ redditUrl, userId, subHeard }),
      headers: {
        "X-Admin-Key": adminKey,
      },
    });
  }

  // Feedback
  async submitFeedback(feedbackText: string, card?: { statementKey: FeedbackStatementKey; roomId: string }) {
    return this.request("/feedback/submit", {
      method: "POST",
      body: JSON.stringify({ feedbackText, ...card }),
    });
  }

  async getVotedFeedback() {
    return this.request<{ votedFeedback: VotedFeedback[] }>("/feedback/cards/voted");
  }

  async voteOnFeedbackCard(statementKey: FeedbackStatementKey, vote: VoteType, roomId: string) {
    return this.request("/feedback/cards/vote", {
      method: "POST",
      body: JSON.stringify({ statementKey, vote, roomId }),
    });
  }

  async getFeedbackCardResults() {
    return this.request<FeedbackCardResults>("/stats/feedback-cards");
  }

  async getRoomActivity(roomId: string) {
    return this.request<RoomActivity>(`/stats/room-activity?roomId=${encodeURIComponent(roomId)}`);
  }

  async getFeedbackList() {
    return this.request<{ feedback: Feedback[] }>("/stats/feedback/list");
  }

  // Activity tracking
  async trackActivity() {
    return this.request("/activity/track", {
      method: "POST",
    });
  }

  async getPublicActivityMetrics() {
    return this.request<ActivityMetricsData>(
      "/activity/public-metrics",
    );
  }

  async getPublicStats() {
    return this.request<PublicStatsData>("/public-stats");
  }

  async getRetentionStats() {
    return this.request<RetentionStatsData>("/stats/retention", {
      method: "GET",
    });
  }

  async getFunnelMetrics() {
    return this.request<FunnelMetricsData>("/stats/funnel", {
      method: "GET",
    });
  }

  async getCohortFunnel(mode: "joined" | "active" = "joined", sinceMs?: number) {
    const params = new URLSearchParams({ mode: mode });
    if (sinceMs !== undefined) params.set("since", sinceMs.toString());
    return this.request<CohortFunnelData>(`/stats/cohort-funnel?${params.toString()}`, {
      method: "GET",
    });
  }

  async getWeeklySignups() {
    return this.request<{ weeks: WeeklySignupCount[] }>("/stats/weekly-signups");
  }

  async getRecentEvents() {
    return this.request<{ events: UserEvent[] }>("/stats/recent-events");
  }

  async getActivityFeed() {
    return this.request<ActivityFeedData>("/stats/activity-feed");
  }

  async getUserTimeline() {
    return this.request<{ entries: import("../types").UserTimelineEntry[] }>("/stats/user-timeline");
  }

  async getFeatureStats() {
    return this.request<FeatureResults>("/stats/features", {
      method: "GET",
    });
  }

  async importPolisData(data: {
    debateName: string;
    subHeard: string;
    statementsCSV: string;
    votesCSV: string;
    importerId: string;
    dryRun: boolean;
  }): Promise<{
    success: boolean;
    data?:
      | { userCount: number; statementCount: number }
      | DryRunResult;
    error?: string;
  }> {
    return this.request("/import-polis", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getRoomAnalysis(roomId: string, tags?: string[]) {
    const query = tags && tags.length > 0 ? `?tags=${encodeURIComponent(tags.join(","))}` : "";
    return this.request<AnalysisData>(`/room/${roomId}/analysis${query}`);
  }

  async askTheData(roomId: string, question: string) {
    return this.request<AskTheDataResponse>(
      `/room/${roomId}/ask`,
      {
        method: "POST",
        body: JSON.stringify({ question }),
      },
    );
  }

  async regenerateClusters(roomId: string) {
    return this.request(`/room/${roomId}/regenerate-clusters`, {
      method: "POST",
    });
  }

  async updateUserPresence(currentRoomIndex: number) {
    return this.request("/vine/presence", {
      method: "POST",
      body: JSON.stringify({ currentRoomIndex }),
    });
  }

  async getActivePresences() {
    return this.request<{ data: UserPresence[] }>("/vine/presences");
  }

  async getEmailPreview(digestType?: string): Promise<{ subject: string; html: string }> {
    const params = new URLSearchParams();
    if (digestType) params.append("digestType", digestType);

    const queryString = params.toString();
    const response = await this.get(
      `/dev/email-previews${queryString ? `?${queryString}` : ""}`,
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async sendTestEmail(
    useMockData: boolean,
    digestType?: string,
  ) {
    return this.request("/dev/email-previews/send", {
      method: "POST",
      body: JSON.stringify({ useMockData, digestType }),
    });
  }

  async triggerDebateCompletionCron() {
    return this.request<{
      processed: number;
      results: Array<{
        roomId: string;
        emails: { sent: number; failed: number; skipped: number };
      }>;
    }>("/cron/send-completion-celebrations", {
      method: "POST",
    });
  }

  async getEmailDigestCount(digestType: string) {
    const params = new URLSearchParams();
    params.append("digestType", digestType);

    return this.request<{
      eligibleCount: number;
      totalCount: number;
      sinceTimestamp: number;
      eligibleUsers: Array<{
        email: string;
        nickname: string;
        id: string;
      }>;
      consideredUsers: Array<{
        email: string;
        nickname: string;
        id: string;
      }>;
    }>(`/dev/email-previews/count?${params.toString()}`);
  }

  async getSentEmails() {
    return this.request<{ sentEmails: SentEmail[] }>(
      "/dev/sent-emails",
    );
  }

  async unsubscribe(userId: string) {
    return this.request("/unsubscribe", {
      method: "POST",
      body: JSON.stringify({ userId }),
    });
  }

  async getEnrichmentConfig() {
    return this.request<EnrichmentConfig>("/internal/config/enrichment");
  }

  async setEnrichmentConfig(config: EnrichmentConfig) {
    return this.request<EnrichmentConfig>("/internal/config/enrichment", {
      method: "POST",
      body: JSON.stringify(config),
    });
  }

  async getClusterNamingConfig() {
    return this.request<ClusterNamingConfig>("/internal/config/cluster-naming");
  }

  async setClusterNamingConfig(config: ClusterNamingConfig) {
    return this.request<ClusterNamingConfig>("/internal/config/cluster-naming", {
      method: "POST",
      body: JSON.stringify(config),
    });
  }

  async getClusterNamesForReview(offset: number, limit: number) {
    return this.request<{ rooms: ClusterNameReviewRoom[]; hasMore: boolean }>(
      `/dev/ai-review/cluster-names?offset=${offset}&limit=${limit}`,
    );
  }

  async getSwipeSix() {
    return this.request<{ items: SwipeSixItem[] }>("/swipe-six");
  }

  async getRoomSwipeSix(roomId: string) {
    return this.request<{ items: SwipeSixItem[] }>(`/swipe-six/room/${roomId}`);
  }

  async getSwipeSixStatus(localDate: string) {
    return this.request<{ completedToday: boolean }>(`/swipe-six/status/${localDate}`);
  }

  async completeSwipeSix(localDate: string) {
    return this.request<{}>("/swipe-six/complete", {
      method: "POST",
      body: JSON.stringify({ localDate }),
    });
  }

  async getDeckOrder(roomId: string) {
    return this.request<{ deckOrder: DeckOrder | null }>(`/room/${roomId}/deck-order`);
  }

  async getRoomSummaries() {
    return this.request<{ rooms: RoomSummary[] }>("/dev/rooms");
  }

  async regenerateClusterNames(roomId: string) {
    return this.request<{ room: ClusterNameReviewRoom }>(
      `/dev/room/${roomId}/cluster-names/regenerate`,
      { method: "POST" },
    );
  }

  async runEnrichmentNow() {
    return this.request<{ roomId: string; statementIds: string[] }>("/enrichment/run", {
      method: "POST",
      body: JSON.stringify({ forceRun: true }),
    });
  }

  async runGGWashImport(dryRun = false) {
    return this.request<GGWashImportResult>("/enrichment/ggwash-import/run", {
      method: "POST",
      body: JSON.stringify({ dryRun }),
    });
  }

  async getUserRank() {
    return this.request<{ rank: number; totalUsers: number }>("/user-rank", {
      method: "POST",
    });
  }

  async getAllPosts() {
    return this.request<{posts: DebateRoom[]}>("/dev/posts");
  }

  async getNotifyRoomPreview(roomId: string) {
    return this.request<{
      subject: string;
      html: string;
      newStatementCount: number;
      participantCount: number;
      recipientCount: number;
    }>(`/notification/room/preview?roomId=${encodeURIComponent(roomId)}`);
  }

  async sendNotifyRoomTestEmail(roomId: string) {
    return this.request<{ message: string; emailId?: string }>(
      "/notification/room/send-test",
      {
        method: "POST",
        body: JSON.stringify({ roomId }),
      },
    );
  }

  async sendNotifyRoomEmail(roomId: string, dryRun: boolean) {
    return this.request<{
      dryRun: boolean;
      roomId: string;
      topic: string;
      recipientCount: number;
      sent: number;
      failed: number;
      errors: string[];
      message: string;
    }>("/notification/room/send", {
      method: "POST",
      body: JSON.stringify({ roomId, dryRun }),
    });
  }

  async recordFlyerScan(flyer: string) {
    return this.request("/flyer/scan", {
      method: "POST",
      body: JSON.stringify({ flyer }),
    });
  }

  async submitOrgEmail(email: string) {
    return this.request<undefined>("/orgs/submit-email", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }

  async getNewsletter(edition: number) {
    return this.request<{ html: string }>(`/newsletter/${edition}`, {
      method: "GET",
    });
  }

  async updateRoom(
    roomId: string,
    updates: RoomEdits,
  ) {
    return this.request<{ room: DebateRoom }>(
      `/room/${roomId}/mod/edit`,
      {
        method: "POST",
        body: JSON.stringify(updates),
      },
    );
  }

  async restartRoom(roomId: string, endTime: number) {
    return this.request<{ room: DebateRoom }>(
      `/room/${roomId}/mod/restart`,
      {
        method: "POST",
        body: JSON.stringify({ endTime }),
      },
    );
  }

  async createCohostInvite(roomId: string) {
    return this.request<{ token: string }>(
      `/room/${roomId}/mod/cohost-invite`,
      { method: "POST" },
    );
  }

  async acceptCohostInvite(roomId: string, token: string) {
    return this.request<undefined>(
      `/room/${roomId}/cohost-invite/accept`,
      {
        method: "POST",
        body: JSON.stringify({ token }),
      },
    );
  }

  async clearRoomCohosts(roomId: string) {
    return this.request<undefined>(`/room/${roomId}/cohosts`, { method: "DELETE" });
  }

  async getStatementMerges(roomId: string) {
    return this.request<{ merges: StatementMerge[] }>(`/room/${roomId}/mod/statement-merges`);
  }

  async createStatementMerge(roomId: string, sourceStatementId: string, targetStatementId: string) {
    return this.request<undefined>(`/room/${roomId}/mod/statement-merges`, {
      method: "POST",
      body: JSON.stringify({ sourceStatementId, targetStatementId }),
    });
  }

  async deleteStatementMerge(roomId: string, mergeId: string) {
    return this.request<undefined>(`/room/${roomId}/mod/statement-merges/${mergeId}`, {
      method: "DELETE",
    });
  }

  async getStatementTags(roomId: string) {
    return this.request<{ tags: StatementTag[]; links: StatementTagLink[] }>(
      `/room/${roomId}/statement-tags`,
    );
  }

  async addStatementTag(roomId: string, statementId: string, name: string) {
    return this.request<{ tag: StatementTag }>(
      `/room/${roomId}/mod/statement/${statementId}/tags`,
      {
        method: "POST",
        body: JSON.stringify({ name }),
      },
    );
  }

  async removeStatementTag(roomId: string, statementId: string, tagId: string) {
    return this.request<undefined>(
      `/room/${roomId}/mod/statement/${statementId}/tags/${tagId}`,
      { method: "DELETE" },
    );
  }

  async getVoteMatrix(roomId: string) {
    return this.request<{
      statements: Statement[];
      merges: StatementMerge[];
      phoneVerified: Record<string, boolean>;
      userClusters: Record<string, number>;
    }>(`/room/${roomId}/mod/vote-matrix`);
  }

  async getRoomTrafficSources(roomId: string) {
    return this.request<{
      trafficSources: TrafficSourceCount[];
      referrers: ReferrerShareCount[];
      anonymity: AnonymityBreakdown;
      participation: ParticipationBreakdown;
      joins: ParticipantJoin[];
    }>(`/room/${roomId}/mod/traffic-sources`);
  }

  async getRoomDebugData(roomId: string) {
    return this.request<RoomDebugData>(`/room/${roomId}/mod/debug-data`);
  }

  async setResponsesPaused(roomId: string, paused: boolean) {
    return this.request<{ room: DebateRoom }>(
      `/room/${roomId}/mod/responses-paused`,
      {
        method: "POST",
        body: JSON.stringify({ paused }),
      },
    );
  }

  async getStatementsForModeration(roomId: string) {
    return this.request<{ statements: Statement[] }>(
      `/room/${roomId}/mod/statements`,
    );
  }

  async setStatementHidden(roomId: string, statementId: string, isHidden: boolean) {
    return this.request<{ statement: Statement }>(
      `/room/${roomId}/mod/statement/${statementId}/hidden`,
      {
        method: "POST",
        body: JSON.stringify({ isHidden }),
      },
    );
  }

  async getRoomsAwaitingApproval() {
    return this.request<{ rooms: RoomAwaitingApproval[] }>(
      "/dev/statement-approval",
    );
  }

  async decideStatementApproval(
    roomId: string,
    statementId: string,
    decision: StatementApprovalDecision,
  ) {
    return this.request<{ statement: Statement }>(
      `/dev/statement-approval/${roomId}/${statementId}`,
      {
        method: "POST",
        body: JSON.stringify({ decision }),
      },
    );
  }

  trackEvent(type: string, roomId?: string, referralUserId?: string): void {
    this.sendAnalyticsEvent({ type, roomId, referralUserId });
  }

  trackTimedEvent(type: string, durationMs: number, roomId?: string): void {
    this.sendAnalyticsEvent({ type, roomId, durationMs });
  }

  private sendAnalyticsEvent(event: NewAnalyticsEvent): void {
    if (getEnvironment() !== "production")
      return;
    if (safelyGetStorageItem("showComponentShowcase", false))
      return;
    if (!getSessionId())
      return;
    const url = typeof window !== "undefined" ? window.location.href : undefined;
    this.post("/analytics/event", { ...event, url })
      .catch(() => {});
  }

  async createCheckoutSession(amount: number, successUrl: string, cancelUrl: string) {
    const mode = import.meta.env.VITE_STRIPE_MODE ?? "test";
    return this.request<{ url: string }>("/create-checkout-session", {
      method: "POST",
      body: JSON.stringify({ amount, mode, successUrl, cancelUrl }),
    });
  }

  async getFundingStats() {
    return this.request<{ totalDollars: number; donorCount: number }>("/funding-stats", {
      method: "GET",
    });
  }
}

export const api = new ApiClient();

export const getRoomId = (): string | null => {
  if (typeof window === "undefined") return null;
  return safelyGetStorageItem<string | null>("heard_room_id", null);
};

export const setRoomId = (roomId: string) => {
  if (typeof window === "undefined") return;
  safelySetStorageItem("heard_room_id", roomId);
};

export const clearRoomId = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("heard_room_id");
};