import type {
  AttendeeOnboarding,
  DemographicQuestion,
  EventPost,
  EventPostCard,
  LiveEventView,
  LiveHeartbeat,
} from "../../src/types/index.ts";
import {
  type AttendeeScreen,
  EVENT_POLL_MS,
  getAttendeeScreen,
  pickNewestState,
  type SentHeartbeat,
  shouldSendHeartbeat,
  toLiveScreen,
} from "../../src/utils/live-event.ts";
import { getIntervalWithBackoff } from "../../src/utils/polling-loop.ts";
import { type HeardApiClient, HeardApiError } from "../shared/heard-api-client.ts";
import { sleep } from "../shared/sleep.ts";
import {
  type AttendeePostPlan,
  type DeckItem,
  findDeckItemsLeft,
  MID_DECK_RESPONSE_VOTE_REQ,
  pickCardAnswer,
  pickCardThinkingMs,
  pickFromList,
  pickOnboardingAnswers,
  pickQuestionAnsweringMs,
  pickStatementWritingMs,
  pickVote,
  planAttendeePost,
  type RandomNumberSource,
  type StatementTiming,
} from "./attendee-behavior.ts";
import type {
  CardAnswerLedger,
  StateChangeTracker,
  VoteLedger,
} from "./simulation-measurements.ts";
import {
  SIMULATED_ATTENDEE_CARDS,
  SIMULATED_ATTENDEE_STATEMENTS,
} from "./simulation-content.ts";

export const SIMULATED_ENVIRONMENT_NAME = "event-simulation";

const POST_LOAD_RETRY_MS = 3000;
const JOIN_ATTEMPT_LIMIT = 5;
const IDLE_CHECK_MS = 500;

const NO_ONBOARDING: AttendeeOnboarding = {
  questions: [],
  answeredQuestionIds: [],
};

export interface SimulatedAttendeeDependencies {
  api: HeardApiClient;
  eventId: string;
  random: RandomNumberSource;
  stateChanges: StateChangeTracker;
  voteLedger: VoteLedger;
  cardAnswerLedger: CardAnswerLedger;
  onEventStateSeen: (eventState: LiveEventView) => void;
}

interface ShownPost {
  roomId: string;
  post: EventPost;
  shownAt: number;
}

export class SimulatedAttendee {
  hasJoined = false;
  private userId = "";
  private eventState: LiveEventView | null = null;
  private shownPost: ShownPost | null = null;
  private loadingRoomId: string | null = null;
  private onboarding: AttendeeOnboarding | null = null;
  private isLoadingOnboarding = false;
  private readonly answeredQuestionIds = new Set<string>();
  private readonly answeredIds = new Set<string>();
  private readonly postPlansByRoomId = new Map<string, AttendeePostPlan>();
  private readonly roomIdsWithStatementWritten = new Set<string>();
  private readonly roomIdsWithCardAdded = new Set<string>();
  private readonly roomIdsWithPhoneLocked = new Set<string>();
  private lastSentHeartbeat: SentHeartbeat | null = null;
  private consecutivePollFailures = 0;
  private phoneLockedUntil = 0;
  private isWritingStatement = false;
  private isMakingCard = false;

  constructor(
    readonly attendeeNumber: number,
    private readonly dependencies: SimulatedAttendeeDependencies,
  ) {}

  get api(): HeardApiClient {
    return this.dependencies.api;
  }

  async run(stopSignal: AbortSignal) {
    await this.join(stopSignal);
    await Promise.all([this.pollEventState(stopSignal), this.actOnScreen(stopSignal)]);
  }

  private async join(stopSignal: AbortSignal) {
    for (let attempt = 1; attempt <= JOIN_ATTEMPT_LIMIT && !stopSignal.aborted; attempt++) {
      try {
        const account = await this.api.createAnonymousUser(
          SIMULATED_ENVIRONMENT_NAME,
          `${SIMULATED_ENVIRONMENT_NAME}-${this.attendeeNumber}`,
        );
        this.userId = account.user.id;
        this.hasJoined = true;
        return;
      } catch {
        await sleep(POST_LOAD_RETRY_MS, stopSignal);
      }
    }
    throw new Error(`Attendee ${this.attendeeNumber} couldn't join`);
  }

  private hasEventEnded(): boolean {
    return this.eventState?.status === "ended";
  }

  private isPhoneLocked(): boolean {
    return Date.now() < this.phoneLockedUntil;
  }

  private canAnswerQuestions(): boolean {
    const status = this.eventState?.status;
    return status === "open" || status === "live";
  }

  private nextUnansweredQuestion(): DemographicQuestion | null {
    const questions = this.onboarding?.questions ?? [];
    const unansweredQuestion = questions.find(
      (question) => !this.answeredQuestionIds.has(question.id),
    );
    return unansweredQuestion ?? null;
  }

  private currentRoomId(): string | null {
    return this.eventState?.status === "live" ? this.eventState.currentRoomId : null;
  }

  private currentPost(): ShownPost | null {
    return this.shownPost && this.shownPost.roomId === this.currentRoomId() ? this.shownPost : null;
  }

  private deckItemsLeft(): DeckItem[] {
    const shownPost = this.currentPost();
    if (!shownPost) return [];
    const { statements, cards } = shownPost.post;
    return findDeckItemsLeft(statements, cards, this.userId, this.answeredIds);
  }

  private currentScreen(): AttendeeScreen | null {
    if (!this.eventState) return null;
    return getAttendeeScreen(this.eventState, {
      isAnsweringQuestions: this.nextUnansweredQuestion() !== null,
      hasCardsLeft: this.deckItemsLeft().length > 0,
      isWritingStatement: this.isWritingStatement,
    });
  }

  private currentHeartbeat(): LiveHeartbeat | null {
    const screen = this.currentScreen();
    const isLoadingPost = (screen === "swiping" || screen === "waiting") && !this.currentPost();
    if (!screen || isLoadingPost) return null;
    const heartbeatScreen = toLiveScreen(screen);
    return heartbeatScreen
      ? { screen: heartbeatScreen, shownRoomId: this.currentRoomId() }
      : null;
  }

  private heartbeatToSend(): LiveHeartbeat | undefined {
    const heartbeat = this.currentHeartbeat();
    const now = Date.now();
    if (!heartbeat || !shouldSendHeartbeat(this.lastSentHeartbeat, heartbeat, now)) return undefined;
    this.lastSentHeartbeat = { heartbeat, sentAt: now };
    return heartbeat;
  }

  private async pollEventState(stopSignal: AbortSignal) {
    while (!stopSignal.aborted && !this.hasEventEnded()) {
      if (!this.isPhoneLocked()) await this.refreshEventState(stopSignal);
      await sleep(getIntervalWithBackoff(EVENT_POLL_MS, this.consecutivePollFailures), stopSignal);
    }
  }

  private async refreshEventState(stopSignal: AbortSignal) {
    try {
      const { live } = await this.api.getLiveEvent(this.dependencies.eventId, this.heartbeatToSend());
      this.consecutivePollFailures = 0;
      this.applyEventState(live, stopSignal);
    } catch {
      this.consecutivePollFailures += 1;
    }
  }

  private applyEventState(incoming: LiveEventView, stopSignal: AbortSignal) {
    const previous = this.eventState;
    const next = pickNewestState(previous, incoming);
    if (previous?.updatedAt !== next.updatedAt) {
      this.dependencies.stateChanges.recordObservation(next, Date.now(), previous === null);
    }
    this.eventState = next;
    this.dependencies.onEventStateSeen(next);

    const isReload = previous !== null && previous.reloadNonce !== next.reloadNonce;
    if (this.canAnswerQuestions()) this.loadOnboarding();
    if (isReload) this.reloadPage(stopSignal);
    else if (next.status === "live" && next.currentRoomId && next.currentRoomId !== this.shownPost?.roomId) {
      this.loadPost(next.currentRoomId, stopSignal);
    }
  }

  private reloadPage(stopSignal: AbortSignal) {
    this.shownPost = null;
    this.lastSentHeartbeat = null;
    this.api.getUser().catch(() => {});
    this.onboarding = null;
    if (this.canAnswerQuestions()) this.loadOnboarding();
    const roomId = this.currentRoomId();
    if (roomId) this.loadPost(roomId, stopSignal);
  }

  private async loadOnboarding() {
    if (this.onboarding || this.isLoadingOnboarding) return;
    this.isLoadingOnboarding = true;
    this.onboarding = await this.api
      .getAttendeeOnboarding(this.dependencies.eventId)
      .catch(() => NO_ONBOARDING);
    this.onboarding.answeredQuestionIds.forEach((questionId) =>
      this.answeredQuestionIds.add(questionId)
    );
    this.isLoadingOnboarding = false;
  }

  private async loadPost(roomId: string, stopSignal: AbortSignal) {
    if (this.loadingRoomId === roomId) return;
    this.loadingRoomId = roomId;
    this.shownPost = null;
    while (!stopSignal.aborted && this.currentRoomId() === roomId) {
      try {
        const { post } = await this.api.getEventPost(roomId);
        this.showPost(roomId, post);
        break;
      } catch {
        await sleep(POST_LOAD_RETRY_MS, stopSignal);
      }
    }
    if (this.loadingRoomId === roomId) this.loadingRoomId = null;
  }

  private showPost(roomId: string, post: EventPost) {
    if (this.currentRoomId() !== roomId) return;
    const shownAt = this.shownPost?.roomId === roomId ? this.shownPost.shownAt : Date.now();
    this.shownPost = { roomId, post, shownAt };
    post.answeredCardIds.forEach((cardId) => this.answeredIds.add(cardId));
    if (!this.postPlansByRoomId.has(roomId)) {
      this.postPlansByRoomId.set(roomId, planAttendeePost(this.dependencies.random));
    }
  }

  private async actOnScreen(stopSignal: AbortSignal) {
    while (!stopSignal.aborted && !this.hasEventEnded()) {
      const post = this.currentPost();
      if (this.isPhoneLocked()) await sleep(IDLE_CHECK_MS, stopSignal);
      else if (this.currentScreen() === "onboarding") {
        await this.answerNextQuestion(stopSignal);
      }
      else if (post && this.isTimeToLockPhone(post)) this.lockPhone(post);
      else if (post && this.isTimeToWriteMidDeck(post)) {
        await this.writeStatement(post, stopSignal);
      }
      else if (post && this.currentScreen() === "swiping") await this.answerNextItem(post, stopSignal);
      else if (post && this.currentScreen() === "waiting") await this.waitForMoreCards(post, stopSignal);
      else await sleep(IDLE_CHECK_MS, stopSignal);
    }
  }

  private async answerNextQuestion(stopSignal: AbortSignal) {
    const question = this.nextUnansweredQuestion();
    if (!question) return;
    const { random, eventId } = this.dependencies;
    await sleep(pickQuestionAnsweringMs(random), stopSignal);
    if (stopSignal.aborted) return;

    const answers = pickOnboardingAnswers(random, question);
    this.answeredQuestionIds.add(question.id);
    try {
      await this.api.saveEventDemographicAnswer(
        eventId,
        question.id,
        answers,
      );
    } catch (error) {
      if (!(error instanceof HeardApiError)) throw error;
    }
  }

  private isTimeToLockPhone(post: ShownPost): boolean {
    const phoneLock = this.postPlansByRoomId.get(post.roomId)?.phoneLock;
    return !!phoneLock && !this.roomIdsWithPhoneLocked.has(post.roomId) &&
      Date.now() - post.shownAt >= phoneLock.startsAfterMs;
  }

  private lockPhone(post: ShownPost) {
    const phoneLock = this.postPlansByRoomId.get(post.roomId)!.phoneLock!;
    this.roomIdsWithPhoneLocked.add(post.roomId);
    this.phoneLockedUntil = Date.now() + phoneLock.lastsMs;
  }

  private async answerNextItem(post: ShownPost, stopSignal: AbortSignal) {
    const item = this.deckItemsLeft()[0];
    await sleep(pickCardThinkingMs(this.dependencies.random), stopSignal);
    if (stopSignal.aborted || this.currentPost() !== post || this.currentScreen() !== "swiping") return;

    try {
      if (item.type === "statement") await this.voteOnStatement(item.statement.id);
      else await this.answerCard(item.card);
    } catch (error) {
      if (!(error instanceof HeardApiError)) throw error;
    }
  }

  private async voteOnStatement(statementId: string) {
    const vote = pickVote(this.dependencies.random);
    this.answeredIds.add(statementId);
    await this.api.voteOnStatement(statementId, vote);
    this.dependencies.voteLedger.recordVoteCounted(statementId, vote);
  }

  private async answerCard(card: EventPostCard) {
    const answer = pickCardAnswer(this.dependencies.random, card);
    this.answeredIds.add(card.id);
    await this.api.answerCard(card.id, answer);
    this.dependencies.cardAnswerLedger.recordAnswerCounted(card.id);
  }

  private async waitForMoreCards(post: ShownPost, stopSignal: AbortSignal) {
    if (this.shouldStartWritingStatement(post, "after_deck")) {
      this.writeStatement(post, stopSignal);
    }
    if (this.shouldStartMakingCard(post)) this.makeCard(post, stopSignal);
    await this.refreshShownPost(post.roomId);
    await sleep(EVENT_POLL_MS, stopSignal);
  }

  private shouldStartWritingStatement(
    post: ShownPost,
    timing: StatementTiming,
  ): boolean {
    return !this.isWritingStatement &&
      !this.roomIdsWithStatementWritten.has(post.roomId) &&
      this.postPlansByRoomId.get(post.roomId)?.statementTiming === timing;
  }

  private countMyVotesOnPost(post: ShownPost): number {
    return post.post.statements.filter((statement) =>
      this.answeredIds.has(statement.id)
    ).length;
  }

  private isTimeToWriteMidDeck(post: ShownPost): boolean {
    return this.currentScreen() === "swiping" &&
      this.shouldStartWritingStatement(post, "mid_deck") &&
      this.countMyVotesOnPost(post) >= MID_DECK_RESPONSE_VOTE_REQ;
  }

  private async writeStatement(post: ShownPost, stopSignal: AbortSignal) {
    this.isWritingStatement = true;
    this.roomIdsWithStatementWritten.add(post.roomId);
    await sleep(pickStatementWritingMs(this.dependencies.random), stopSignal);
    const isStillOnPost = this.currentPost()?.roomId === post.roomId && this.eventState?.votingPaused === false;
    if (!stopSignal.aborted && isStillOnPost) {
      const text = pickFromList(this.dependencies.random, SIMULATED_ATTENDEE_STATEMENTS);
      await this.api.addStatement(post.roomId, text).catch(() => {});
      await this.refreshShownPost(post.roomId);
    }
    this.isWritingStatement = false;
  }

  private shouldStartMakingCard(post: ShownPost): boolean {
    return !this.isMakingCard &&
      !this.roomIdsWithCardAdded.has(post.roomId) &&
      !!this.postPlansByRoomId.get(post.roomId)?.willAddCard;
  }

  private async makeCard(post: ShownPost, stopSignal: AbortSignal) {
    this.isMakingCard = true;
    this.roomIdsWithCardAdded.add(post.roomId);
    await sleep(pickStatementWritingMs(this.dependencies.random), stopSignal);
    const isStillOnPost = this.currentPost()?.roomId === post.roomId && this.eventState?.votingPaused === false;
    if (!stopSignal.aborted && isStillOnPost) {
      const card = pickFromList(this.dependencies.random, SIMULATED_ATTENDEE_CARDS);
      await this.api.addCard(post.roomId, card).catch(() => {});
      await this.refreshShownPost(post.roomId);
    }
    this.isMakingCard = false;
  }

  private async refreshShownPost(roomId: string) {
    const response = await this.api
      .getEventPost(roomId)
      .catch(() => null);
    if (response) this.showPost(roomId, response.post);
  }
}
