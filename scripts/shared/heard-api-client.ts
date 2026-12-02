import type {
  AttendeeOnboarding,
  DebateRoom,
  DemographicQuestion,
  Event,
  EventCardAnswer,
  EventOnboardingQuestionInput,
  EventPost,
  EventPostCard,
  EventSummary,
  LiveEventView,
  LiveHeartbeat,
  NewDebateRoom,
  NewEvent,
  NewEventCard,
  Statement,
  UserSession,
  VoteType,
} from "../../src/types/index.ts";
import type { RoomStatusResponse } from "../../src/types/api-responses.ts";
import type { HeardScriptEnvironment } from "./heard-script-environment.ts";
import { POLL_TIME_LIMIT_MS } from "../../src/utils/polling-loop.ts";

export const REQUEST_TIME_LIMIT_MS = 30_000;

export interface ApiCallRecord {
  routeName: string;
  status: number | null;
  durationMs: number;
  finishedAt: number;
}

export type ApiCallListener = (record: ApiCallRecord) => void;

export interface AnonymousAccount {
  user: UserSession;
  sessionId: string;
}

export class HeardApiError extends Error {
  constructor(
    readonly routeName: string,
    readonly status: number | null,
    message: string,
  ) {
    super(`${routeName} failed (${status ?? "no response"}): ${message}`);
  }
}

type HttpMethod = "GET" | "POST" | "PUT";

export class HeardApiClient {
  constructor(
    private readonly environment: HeardScriptEnvironment,
    private sessionId: string | null = null,
    private readonly onApiCall?: ApiCallListener,
  ) {}

  async createAnonymousUser(environmentName: string, fingerprint: string): Promise<AnonymousAccount> {
    const account = await this.send<AnonymousAccount>("POST", "POST /user/anonymous", "/user/anonymous", {
      environment: environmentName,
      fingerprint,
      userAgent: `Heard script (${environmentName})`,
      webdriver: false,
    });
    this.sessionId = account.sessionId;
    return account;
  }

  getUser() {
    return this.send<{ user: UserSession }>("GET", "GET /user/me", "/user/me");
  }

  getEvent(eventId: string) {
    return this.send<{ event: Event }>("GET", "GET /event/:id", `/event/${eventId}`);
  }

  getLiveEvent(eventId: string, heartbeat?: LiveHeartbeat) {
    const query = heartbeat
      ? `?${new URLSearchParams({ screen: heartbeat.screen, shownRoomId: heartbeat.shownRoomId ?? "" })}`
      : "";
    return this.sendPoll<{ live: LiveEventView }>(
      "GET /event/:id/live",
      `/event/${eventId}/live${query}`,
    );
  }

  getAttendeeOnboarding(eventId: string) {
    return this.send<AttendeeOnboarding>(
      "GET",
      "GET /event/:id/onboarding",
      `/event/${eventId}/onboarding`,
    );
  }

  saveEventDemographicAnswer(
    eventId: string,
    questionId: string,
    answers: string[],
  ) {
    return this.send<undefined>(
      "POST",
      "POST /event/:id/demographic-answers",
      `/event/${eventId}/demographic-answers`,
      { questionId, answers },
    );
  }

  updateEventOnboardingQuestions(
    eventId: string,
    questions: EventOnboardingQuestionInput[],
  ) {
    return this.send<{ questions: DemographicQuestion[] }>(
      "PUT",
      "PUT /event/:id/onboarding/questions",
      `/event/${eventId}/onboarding/questions`,
      { questions },
    );
  }

  getPost(roomId: string) {
    return this.send<RoomStatusResponse>("GET", "GET /room/:id", `/room/${roomId}`);
  }

  getEventPost(roomId: string) {
    return this.sendPoll<{ post: EventPost }>(
      "GET /event-post/:roomId",
      `/event-post/${roomId}?includesVoteCounts=false`,
    );
  }

  getEventPostWithCounts(roomId: string) {
    return this.send<{ post: EventPost }>(
      "GET",
      "GET /event-post/:roomId counts",
      `/event-post/${roomId}`,
    );
  }

  voteOnStatement(statementId: string, voteType: VoteType) {
    return this.send<{ statement: Statement }>("POST", "POST /statement/:id/vote", `/statement/${statementId}/vote`, {
      voteType,
      source: "event",
    });
  }

  answerCard(
    cardId: string,
    answer: Exclude<EventCardAnswer, { type: "statement" }>,
  ) {
    return this.send<{ card: EventPostCard }>("POST", "POST /card/:id/answer", `/card/${cardId}/answer`, {
      answer,
    });
  }

  addCard(
    roomId: string,
    card: Exclude<NewEventCard, { type: "statement" }>,
  ) {
    return this.send<{ card: EventPostCard }>("POST", "POST /room/:id/card", `/room/${roomId}/card`, {
      card,
    });
  }

  addStatement(roomId: string, text: string) {
    return this.send<{ statement: Statement }>("POST", "POST /room/:id/statement", `/room/${roomId}/statement`, {
      text,
      source: "event",
    });
  }

  createEvent(newEvent: NewEvent) {
    return this.send<{ event: EventSummary }>("POST", "POST /event/create", "/event/create", newEvent);
  }

  createPost(newPost: NewDebateRoom) {
    return this.send<DebateRoom>("POST", "POST /room/create", "/room/create", newPost);
  }

  private sendPoll<T>(routeName: string, path: string): Promise<T> {
    return this.send<T>(
      "GET",
      routeName,
      path,
      undefined,
      POLL_TIME_LIMIT_MS,
    );
  }

  private async send<T>(
    method: HttpMethod,
    routeName: string,
    path: string,
    body?: unknown,
    timeLimitMs: number = REQUEST_TIME_LIMIT_MS,
  ): Promise<T> {
    const startedAt = performance.now();
    let status: number | null = null;
    try {
      const response = await fetch(`${this.environment.apiBaseUrl}${path}`, {
        method,
        headers: this.buildHeaders(),
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(timeLimitMs),
      });
      status = response.status;
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new HeardApiError(routeName, status, payload.message ?? payload.error ?? response.statusText);
      }
      return payload as T;
    } catch (error) {
      if (error instanceof HeardApiError) throw error;
      throw new HeardApiError(routeName, null, error instanceof Error ? error.message : String(error));
    } finally {
      this.onApiCall?.({ routeName, status, durationMs: performance.now() - startedAt, finishedAt: Date.now() });
    }
  }

  private buildHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${this.environment.supabaseAnonKey}`,
      "X-API-Key": this.environment.heardApiSecret,
    };
    if (this.sessionId) headers["X-Session-Id"] = this.sessionId;
    return headers;
  }
}
