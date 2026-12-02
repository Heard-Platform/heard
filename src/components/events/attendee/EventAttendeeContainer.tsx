// @ts-ignore
import { toast } from "sonner@2.0.3";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import * as Sentry from "@sentry/react";
import type {
  EventCard,
  EventCardAnswer,
  LiveHeartbeat,
  NewEventCard,
  Statement,
  VoteType,
} from "../../../types";
import { api } from "../../../utils/api";
import { RATE_LIMITED_ERROR } from "../../../utils/constants/errors";
import {
  FeatureFlags,
  isFeatureEnabled,
} from "../../../utils/constants/feature-flags";
import { APPROVAL_PENDING_MESSAGE } from "../../../utils/constants/text";
import { useAttendeeOnboarding } from "../../../hooks/useAttendeeOnboarding";
import { useDebateSession } from "../../../hooks/useDebateSession";
import { useEventPolling } from "../../../hooks/useEventPolling";
import { useEventPost } from "../../../hooks/useEventPost";
import { usePolling } from "../../../hooks/usePolling";
import { useReloadOnNonceChange } from "../../../hooks/useReloadOnNonceChange";
import {
  buildCardDeck,
  buildPostDeck,
  EVENT_POLL_MS,
  getAttendeeScreen,
  toLiveScreen,
} from "../../../utils/live-event";
import { Loader } from "../../widgets/Loader";
import { AttendeeFrame, AttendeeMessage } from "./AttendeeFrame";
import { DeckScreen } from "./DeckScreen";
import { EventLobby } from "./EventLobby";
import { EventOnboarding } from "./EventOnboarding";
import { EventSwipeScreen } from "./EventSwipeScreen";

export function EventAttendeeContainer({ eventId }: { eventId: string }) {
  return (
    <div className="heard-feed-bg h-dvh overflow-y-auto">
      <div className="mx-auto flex min-h-full max-w-md flex-col">
        <Sentry.ErrorBoundary fallback={<AttendeeNotice title="Something went wrong" body="Reload the page to rejoin." />}>
          <EventAttendeeFlow eventId={eventId} />
        </Sentry.ErrorBoundary>
      </div>
    </div>
  );
}

function EventAttendeeFlow({ eventId }: { eventId: string }) {
  const { t } = useTranslation(["deck"]);
  const { user, voteOnStatement, submitStatement } = useDebateSession();
  const [answeredIds, setAnsweredIds] = useState(new Set<string>());
  const [isRevealingLastCard, setIsRevealingLastCard] = useState(false);
  const isCardsEnabled = isFeatureEnabled(FeatureFlags.EVENT_CARDS);
  const [statementText, setStatementText] = useState("");
  const heartbeatRef = useRef<LiveHeartbeat | null>(null);
  const { eventState, error } = useEventPolling(eventId, {
    includesHeadcount: false,
    getHeartbeat: () => heartbeatRef.current,
  });
  const currentRoomId = eventState?.status === "live" ? eventState.currentRoomId : null;
  const {
    post,
    refresh: refreshPost,
    addStatement,
    addCard,
    updateStatement,
    updateCard,
  } = useEventPost(currentRoomId, {
    includesVoteCounts: false,
  });
  const canAnswerQuestions =
    eventState?.status === "open" || eventState?.status === "live";

  const {
    questions,
    answeredQuestionIds,
    isLoadingOnboarding,
    isAnsweringQuestions,
    saveAnswer,
    finishOnboarding,
  } = useAttendeeOnboarding(eventId, canAnswerQuestions);

  const shownPost = post && post.room.id === currentRoomId ? post : null;
  const userId = user?.id ?? "";

  const deck = useMemo(
    () => (shownPost && !isCardsEnabled ? buildPostDeck(shownPost.statements, userId, answeredIds) : null),
    [shownPost, userId, answeredIds, isCardsEnabled],
  );
  const startedAt = eventState?.startedAt ?? null;
  const cardDeck = useMemo(
    () =>
      shownPost && isCardsEnabled
        ? buildCardDeck(shownPost, userId, answeredIds, startedAt)
        : null,
    [shownPost, userId, answeredIds, startedAt, isCardsEnabled],
  );
  const statementsLeftCount = deck
    ? deck.statements.length - deck.votedCount
    : 0;
  const cardsLeftCount = cardDeck
    ? cardDeck.cards.length - cardDeck.answeredCount
    : statementsLeftCount;
  const isWritingStatement = statementText.trim().length > 0;
  const screen = eventState
    ? getAttendeeScreen(eventState, {
        isAnsweringQuestions,
        hasCardsLeft: cardsLeftCount > 0 || isRevealingLastCard,
        isWritingStatement,
      })
    : null;
  const isLoadingPost = (screen === "swiping" || screen === "waiting") && !shownPost;

  const heartbeatScreen =
    screen && !isLoadingPost ? toLiveScreen(screen) : null;

   heartbeatRef.current = heartbeatScreen
    ? { screen: heartbeatScreen, shownRoomId: currentRoomId }
    : null;

  useReloadOnNonceChange(eventState?.reloadNonce);

  useEffect(() => {
    if (eventState) api.trackEvent("live_joined");
  }, [!!eventState]);

  useEffect(() => {
    if (shownPost) api.trackEvent("live_post_shown", shownPost.room.id);
  }, [shownPost?.room.id]);

  useEffect(() => {
    setStatementText("");
    setIsRevealingLastCard(false);
  }, [currentRoomId]);

  useEffect(() => {
    if (screen !== "swiping") setIsRevealingLastCard(false);
  }, [screen]);

  usePolling(refreshPost, {
    intervalMs: EVENT_POLL_MS,
    isEnabled: screen === "waiting",
  });

  const markAnswered = (id: string) => {
    setAnsweredIds((current) => new Set(current).add(id));
  };

  const sendVote = async (
    statementId: string,
    vote: VoteType,
  ): Promise<Statement | null> => {
    try {
      const { statement } = await voteOnStatement(statementId, vote, {
        source: "event",
      });
      return statement;
    } catch (voteError) {
      toast.error(
        voteError instanceof Error && voteError.message
          ? voteError.message
          : "That vote didn't go through.",
      );
      return null;
    }
  };

  const handleVote = (statement: Statement, vote: VoteType) => {
    markAnswered(statement.id);
    sendVote(statement.id, vote);
  };

  const handleAnswer = async (
    card: EventCard,
    answer: EventCardAnswer,
  ) => {
    if (cardsLeftCount === 1) setIsRevealingLastCard(true);
    markAnswered(card.id);
    if (answer.type === "statement") {
      const statement = await sendVote(card.id, answer.vote);
      if (statement) updateStatement(statement);
      return;
    }
    const response = await api.answerCard(card.id, answer);
    if (!response.success || !response.data) {
      toast.error(response.error || t("answerFailed"));
      return;
    }
    api.trackEvent("live_card_answered", currentRoomId ?? undefined);
    updateCard(response.data.card);
  };

  const handleDeckFinish = () => {
    setIsRevealingLastCard(false);
  };

  const handleSuperAgree = (statement: Statement) => {
    handleVote(statement, "super_agree");
  };

  const handleAddStatement = async (
    text: string,
    trackedEventType = "live_statement_added",
  ): Promise<boolean> => {
    if (!currentRoomId) return false;
    try {
      const { statement, isAwaitingApproval } = await submitStatement(
        currentRoomId,
        text,
        { source: "event" },
      );
      api.trackEvent(trackedEventType, currentRoomId);
      setStatementText("");
      if (isAwaitingApproval) {
        toast.success(APPROVAL_PENDING_MESSAGE);
      } else {
        toast.success("Added!");
        addStatement(statement);
      }
      refreshPost();
      return true;
    } catch (submitError) {
      toast.error(submitError instanceof Error ? submitError.message : "Couldn't add that. Try again.");
      return false;
    }
  };

  const handleAddCard = async (
    newCard: NewEventCard,
    isRewrite: boolean,
  ): Promise<boolean> => {
    if (newCard.type === "statement") {
      return handleAddStatement(
        newCard.text,
        isRewrite
          ? "live_rewrite_added"
          : "live_statement_added_mid_deck",
      );
    }
    if (!currentRoomId) return false;
    const response = await api.addCard(currentRoomId, newCard);
    if (!response.success || !response.data) {
      const isRateLimited = response.error === RATE_LIMITED_ERROR;
      toast.error(
        isRateLimited
          ? t("cardRateLimited")
          : response.error || t("cardFailed"),
      );
      return false;
    }
    api.trackEvent("live_card_added", currentRoomId);
    toast.success(t("cardAdded"));
    addCard(currentRoomId, response.data.card);
    return true;
  };

  const handleRewrite = () => {
    api.trackEvent(
      "live_rewrite_tapped",
      currentRoomId ?? undefined,
    );
  };

  const handleVoteOnNewCards = () => {
    api.trackEvent("live_new_statements_tapped", currentRoomId ?? undefined);
    setStatementText("");
  };

  if (!eventState && error) return <AttendeeNotice title="Can't find this event" body="Check the link and try again." />;
  if (
    !eventState ||
    !screen ||
    isLoadingPost ||
    isLoadingOnboarding
  ) {
    return <AttendeeLoading />;
  }

  switch (screen) {
    case "closed":
      return <EventLobby moment="closed" />;
    case "onboarding":
      return (
        <EventOnboarding
          questions={questions}
          welcomeVariant="joining-event"
          answeredQuestionIds={answeredQuestionIds}
          onAnswer={saveAnswer}
          onFinish={finishOnboarding}
        />
      );
    case "starting":
      return <EventLobby moment="starting" />;
    case "paused":
      return <EventLobby moment="paused" />;
    case "waiting":
      return (
        <EventLobby
          moment="waiting"
          statementText={statementText}
          newCardCount={cardsLeftCount}
          onStatementTextChange={setStatementText}
          onAddStatement={handleAddStatement}
          onVoteOnNewCards={handleVoteOnNewCards}
        />
      );
    case "swiping":
      if (cardDeck) {
        return (
          <DeckScreen
            cards={cardDeck.cards}
            answeredCount={cardDeck.answeredCount}
            onAnswer={handleAnswer}
            onAddCard={handleAddCard}
            onRewrite={handleRewrite}
            onFinish={handleDeckFinish}
          />
        );
      }
      return (
        <EventSwipeScreen
          room={shownPost!.room}
          statements={deck!.statements}
          votedCount={deck!.votedCount}
          onVote={handleVote}
          onSuperAgree={handleSuperAgree}
          onAddStatement={(text) =>
            handleAddStatement(text, "live_statement_added_mid_deck")
          }
        />
      );
    case "end":
      return <EventLobby moment="ended" />;
  }
}

function AttendeeNotice({ title, body }: { title: string; body: string }) {
  return (
    <AttendeeFrame>
      <div className="my-auto">
        <AttendeeMessage title={title} body={body} />
      </div>
    </AttendeeFrame>
  );
}

function AttendeeLoading() {
  return (
    <AttendeeFrame>
      <div className="my-auto flex justify-center">
        <Loader />
      </div>
    </AttendeeFrame>
  );
}
