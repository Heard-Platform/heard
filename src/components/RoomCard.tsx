// @ts-ignore
import { toast } from "sonner@2.0.3";

import { motion } from "motion/react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { cn } from "./ui/utils";
import {
  BarChart3,
  Loader2,
  MessageCirclePlus,
} from "lucide-react";
import { SwipeableStatementStack } from "./room/SwipeableStatementStack";
import { InProgressResults } from "./results/InProgressResults";
import { ConcludedResults } from "./results/ConcludedResults";
import { VotesDrawer } from "./results/VotesDrawer";
import { AddResponseModal } from "./room/AddResponseModal";
import { AnonResponseTripwire } from "./AnonResponseTripwire";
import { DebateAnalysisView } from "./analysis/DebateAnalysisView";
import { useState, useEffect, useRef } from "react";
import { updateUrlForAnalysis } from "../utils/url";
import {
  hasUserAuthoredStatement,
  isDisagreeOrSuperAgree,
  shouldNudgeRespond,
} from "../utils/add-response-nudge";
import { ANONYMOUS_ACTION_NOT_ALLOWED_ERROR } from "../utils/constants/errors";
import { DebateRoom, PostLikeSummary, Statement, VoteType, UserSession, FullCoverData } from "../types";
import { PostHeader } from "./room/PostHeader";
import { RoomCardMenu } from "./room/RoomCardMenu";
import { LikeButton } from "./room/LikeButton";
import { ShareButton } from "./ShareButton";
import { HideAndMergeModal } from "./room/mod/HideAndMergeModal";
import { EditRoomModal } from "./room/mod/EditRoomModal";
import { RestartRoomModal } from "./room/mod/RestartRoomModal";
import { VoteMatrixModal } from "./room/VoteMatrixModal";
import { DisplayModeScreen } from "./DisplayModeScreen";
import { useDebateSession } from "../hooks/useDebateSession";
import { useFeedbackCardsContext } from "../contexts/FeedbackCardsContext";
import { useFeedbackCardFlow } from "../hooks/useFeedbackCardFlow";
import { usePostLike } from "../hooks/usePostLike";
import { api } from "../utils/api";
import { FeatureFlags, isFeatureEnabled } from "../utils/constants/feature-flags";
import { LinkedText } from "./widgets/LinkedText";
import { formatSubHeardDisplay } from "../utils/subheard";
import { useTranslation, Trans } from "react-i18next";
import { getUniqueVoterCount } from "../utils/room";
import { getRoomVoteCount } from "../utils/votes";
import { pluralizePerson } from "../utils/text";
import { FeedCardMotion } from "./FeedCardMotion";
import { RollingNumber } from "./widgets/RollingNumber";
import { RoomProgressBar } from "./room/RoomProgressBar";
import { EventQuestionsDrawer } from "./room/EventQuestionsDrawer";
import {
  GEORGETOWN_EVENT_ID,
  GEORGETOWN_EVENT_INVITE,
  GEORGETOWN_EVENT_RESULTS_LINK,
  GEORGETOWN_EVENT_RESULTS_LINK_HIDDEN_FROM,
} from "../utils/constants/events";

interface RoomCardProps {
  room: DebateRoom;
  statements: Statement[];
  likeSummary?: PostLikeSummary;
  loadingStatements: boolean;
  isDeveloper: boolean;
  isActive: boolean;
  user: UserSession;
  currentSubHeard?: string;
  analysisRoomId?: string;
  targetStatementId?: string;
  onSubmitStatement: (
    roomId: string,
    text: string,
  ) => Promise<any>;
  onVoteOnStatement: (
    statement: Statement,
    voteType: VoteType,
  ) => Promise<any>;
  onRefreshStatements: () => Promise<void>;
  onDiscussStatement: (statementText: string, subHeard?: string) => void;
  onShowAccountSetupModal: (featureText: string) => void;
  onSubHeardChange: (subHeard: string | null) => void;
}

const ADD_RESPONSE_PILL_CLASS =
  "heard-pill add-response-shimmer-host add-response-pill";
const ADD_RESPONSE_ICON_CLASS = "w-4 h-4 add-response-icon";

export function RoomCard({
  room,
  statements,
  likeSummary,
  loadingStatements,
  isDeveloper,
  isActive,
  user,
  currentSubHeard,
  analysisRoomId,
  targetStatementId,
  onSubmitStatement,
  onVoteOnStatement,
  onRefreshStatements,
  onDiscussStatement,
  onShowAccountSetupModal,
  onSubHeardChange,
}: RoomCardProps) {
  const { t } = useTranslation(["postControls"]);

  const [chanceCardSwiped, setChanceCardSwiped] = useState(room.chanceCardSwiped || false);
  const [coverCardSwiped, setCoverCardSwiped] = useState(room.coverCardSwiped || false);
  const [answeredQuestionIds, setAnsweredQuestionIds] = useState<Set<string>>(new Set());
  const [isEventQuestionsDrawerOpen, setIsEventQuestionsDrawerOpen] =
    useState(false);

  const [showAnalysis, setShowAnalysis] = useState(false);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [canExpandDescription, setCanExpandDescription] = useState(false);
  const descriptionRef = useRef<HTMLSpanElement>(null);
  const [showFullscreenImage, setShowFullscreenImage] = useState(false);
  const [showAddResponseModal, setShowAddResponseModal] = useState(false);
  const [isRespondNudging, setIsRespondNudging] = useState(false);
  const hasNudgedRespondRef = useRef(false);
  const didNudgeRespondLastTimeRef = useRef(false);
  const [showDeduplication, setShowDeduplication] = useState(false);
  const [showVoteMatrix, setShowVoteMatrix] = useState(false);
  const [showEditRoom, setShowEditRoom] = useState(false);
  const [showRestartRoom, setShowRestartRoom] = useState(false);
  const [showDisplayMode, setShowDisplayMode] = useState(false);
  const [showVotesDrawer, setShowVotesDrawer] = useState(false);
  const [pendingVoteBump, setPendingVoteBump] = useState(0);
  const [isTripwireOpen, setIsTripwireOpen] = useState(false);
  const [votedThisVisit, setVotedThisVisit] = useState(false);
  const {
    markChanceCardSwiped,
    markCoverCardSwiped,
    saveDemographicAnswers,
  } = useDebateSession();
  const { shownLikeSummary, handleToggleLike } = usePostLike(
    room.id,
    likeSummary,
  );
  const { pickFeedbackForRoom, recordVote } = useFeedbackCardsContext();

  const isEventPost = !!room.eventId;
  const shouldShowPostHeader = isFeatureEnabled(
    FeatureFlags.POST_HEADER,
  );
  const titleGridClass = cn(
    "grid grid-cols-[auto_1fr] items-start gap-y-1",
    room.imageUrl && "gap-x-3",
  );
  const canShowFeedback =
    isFeatureEnabled(FeatureFlags.FEEDBACK_CARDS) &&
    votedThisVisit &&
    !isEventPost;

  const feedbackStatement = canShowFeedback
    ? pickFeedbackForRoom(room.id)
    : null;

  const { handleVoted, handleTellMore, sheets: feedbackSheets } = useFeedbackCardFlow({
    roomId: room.id,
    onVote: (statement, vote) => recordVote(statement, vote, room.id),
    onSendNote: async (statement, text) => {
      const response = await api.submitFeedback(text, { statementKey: statement.key, roomId: room.id });
      return response.success;
    },
  });

  const isTrueHost = user.id === room.hostId;
  const isHost = isTrueHost || !!room.cohostIds?.includes(user.id);

  useEffect(() => {
    if (analysisRoomId === room.id) {
      setShowAnalysis(true);
    }
  }, [analysisRoomId, room.id]);

  useEffect(() => {
    setChanceCardSwiped(room.chanceCardSwiped || false);
  }, [room.chanceCardSwiped]);

  useEffect(() => {
    setCoverCardSwiped(room.coverCardSwiped || false);
  }, [room.coverCardSwiped]);

  useEffect(() => {
    const el = descriptionRef.current;
    if (el) {
      setCanExpandDescription(el.scrollWidth > el.clientWidth);
    }
  }, [room.description]);

  const handleOpenAnalysis = () => {
    api.trackEvent("results_opened", room.id);
    setShowAnalysis(true);
    updateUrlForAnalysis(room.id);
  };

  const handleCloseAnalysis = () => {
    setShowAnalysis(false);
    updateUrlForAnalysis(null);
  };

  const handleOpenCommunity = () => {
    if (!room.subHeard) return;
    api.trackEvent("community_header_tapped", room.id);
    onSubHeardChange(room.subHeard);
  };

  const participantCount = (() => {
    const engaged = new Set<string>();
    engaged.add(room.hostId);
    for (const statement of statements) {
      engaged.add(statement.author);
      if (statement.voters) {
        for (const userId of Object.keys(statement.voters)) {
          engaged.add(userId);
        }
      }
    }
    return engaged.size;
  })();
  
  const effectiveChanceCardSwiped =
    !isFeatureEnabled(FeatureFlags.CHANCE_CARD) || chanceCardSwiped || !!room.responsesPaused;

  const hasSwipedAll =
    statements.length > 0 &&
    statements.every(
      (statement) =>
        statement.voters && statement.voters[user.id],
    ) &&
    effectiveChanceCardSwiped &&
    !feedbackStatement &&
    (coverCardSwiped || !(room.imageUrl || room.youtubeUrl)) &&
    (!room.demographicQuestions.length ||
      room.demographicQuestions.every((q) =>
        answeredQuestionIds.has(q.id),
      ));

  const isRealtime = room.mode === "realtime";

  const hasRealtimeEnded =
    isRealtime && room.endTime && Date.now() >= room.endTime;

  const isCompleted =
    room.phase === "results" || hasRealtimeEnded;

  const canNudgeRespond =
    isActive &&
    !isCompleted &&
    !room.responsesPaused &&
    !hasUserAuthoredStatement(statements, user.id);

  const maybeNudgeRespond = () => {
    if (!canNudgeRespond) return;
    const shouldNudge = shouldNudgeRespond(
      hasNudgedRespondRef.current,
      didNudgeRespondLastTimeRef.current,
    );
    didNudgeRespondLastTimeRef.current = shouldNudge;
    if (!shouldNudge) return;
    hasNudgedRespondRef.current = true;
    setIsRespondNudging(true);
  };

  // Handle voting
  const handleVote = async (
    statement: Statement,
    voteType: "agree" | "disagree" | "pass" | "super_agree",
  ) => {
    try {
      await onVoteOnStatement(
        statement,
        voteType,
      );
    } catch (error: any) {
      if (error.message === ANONYMOUS_ACTION_NOT_ALLOWED_ERROR) {
        onShowAccountSetupModal("voting in this conversation");
        toast.error("⚠️ This discussion requires an account.");
      } else {
        toast.error(
          "⚠️ Your vote couldn't be saved. Please try again.",
          { duration: 3000 },
        );
        console.error("Error voting on statement:", error);
      }
      throw error;
    }
  };

  const handleSwipeVote = async (
    statement: Statement,
    voteType: VoteType,
  ) => {
    setPendingVoteBump((n) => n + 1);
    setVotedThisVisit(true);
    if (isDisagreeOrSuperAgree(voteType)) {
      maybeNudgeRespond();
    }
    try {
      await handleVote(statement, voteType);
    } finally {
      setPendingVoteBump((n) => n - 1);
    }
  };

  const handleChangeVote = async (
    statementId: string,
    voteType: VoteType,
  ) => {
    const statement = statements.find((s) => s.id === statementId);
    if (!statement) return;
    await handleVote(statement, voteType);
  };

  const handleSwipeChanceCard = async () => {
    setChanceCardSwiped(true);
    await markChanceCardSwiped(room.id);
  }

  const coverCardUrl = room.imageUrl || room.youtubeUrl;
  const cover: FullCoverData | null = coverCardUrl
    ? {
        type: room.imageUrl ? "image" : "youtube",
        url: coverCardUrl,
        description: room.description,
      }
    : null;

  const handleSwipeCoverCard = async () => {
    setCoverCardSwiped(true);
    await markCoverCardSwiped(room.id);
  }

  const handleDemographicsAnswered = (questionId: string) => {
    setAnsweredQuestionIds((prev) => new Set(prev).add(questionId));
  }

  const hasUnansweredQuestions = room.demographicQuestions.some(
    (question) => !answeredQuestionIds.has(question.id),
  );
  const isGeorgetownPost = room.eventId === GEORGETOWN_EVENT_ID;
  const canShowGeorgetownResultsLink =
    isGeorgetownPost &&
    Date.now() < GEORGETOWN_EVENT_RESULTS_LINK_HIDDEN_FROM;

  const eventInvite =
    isGeorgetownPost && hasUnansweredQuestions
      ? GEORGETOWN_EVENT_INVITE
      : undefined;

  const handleKeepVoting = () => setIsEventQuestionsDrawerOpen(true);

  const handleEventQuestionAnswered = (
    questionId: string,
    answers: string[],
  ) => {
    saveDemographicAnswers(questionId, answers);
    handleDemographicsAnswered(questionId);
  };

  const handleCloseEventQuestionsDrawer = () =>
    setIsEventQuestionsDrawerOpen(false);

  // Handle statement submission
  const handleSubmitStatement = async (text: string) => {
    try {
      await onSubmitStatement(room.id, text);
      if (user.isAnonymous || !user.email) {
        setIsTripwireOpen(true);
      }
      if (onRefreshStatements) {
        await onRefreshStatements();
      }
    } catch (error) {
      console.error("Error submitting statement:", error);
      throw error;
    }
  };

  const handleOpenAddResponseModal = () => {
    setShowAddResponseModal(true);
  };

  const roomCardMenu = (
    <RoomCardMenu
      room={room}
      participantCount={participantCount}
      statementCount={statements.length}
      isRealtime={isRealtime}
      hasRealtimeEnded={hasRealtimeEnded}
      isDeveloper={isDeveloper}
      isHost={isHost}
      isTrueHost={isTrueHost}
      isCompleted={!!isCompleted}
      onOpenEditRoom={() => setShowEditRoom(true)}
      onOpenDeduplication={() => setShowDeduplication(true)}
      onOpenVoteMatrix={() => setShowVoteMatrix(true)}
      onOpenDisplayMode={() => setShowDisplayMode(true)}
      onOpenVotesDrawer={() => setShowVotesDrawer(true)}
      onOpenRestartRoom={() => setShowRestartRoom(true)}
    />
  );

  return (
    <FeedCardMotion isActive={isActive}>
      <div className="space-y-4 border rounded-2xl py-4 px-2 normal-border" style={{ backgroundColor: "rgba(255, 255, 255, 0.45)" }}>
          {/* Compact header */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="space-y-2"
          >
            {shouldShowPostHeader && (
              <PostHeader
                room={room}
                isInCommunityFeed={!!currentSubHeard}
                isCompleted={!!isCompleted}
                menu={roomCardMenu}
                onOpenCommunity={handleOpenCommunity}
              />
            )}

            {/* Subheard, image, title, and description */}
            <div className={titleGridClass}>
              {!shouldShowPostHeader && !currentSubHeard && room.subHeard && (
                <>
                  <div />
                  <p className="text-left text-xs text-muted-foreground/60 font-medium tracking-wide uppercase">
                    <button
                      onClick={() => onSubHeardChange(room.subHeard!)}
                      className="underline decoration-dotted underline-offset-2 hover:text-muted-foreground"
                    >
                      {formatSubHeardDisplay(room.subHeard)}
                    </button>
                  </p>
                </>
              )}

              {room.imageUrl && (
                <button
                  onClick={() => setShowFullscreenImage(true)}
                  className="shrink-0 w-16 h-16 rounded-lg overflow-hidden"
                >
                  <img
                    src={room.imageUrl}
                    alt={room.topic}
                    className="w-full h-full object-cover"
                  />
                </button>
              )}
              <div className="min-w-0 col-start-2 text-left">
                <h2 className="font-bold text-foreground text-xl leading-tight">
                  {room.topic}
                </h2>
                {room.description && (
                  <div className="mt-1">
                    {descriptionExpanded ? (
                      <div>
                        <p className="text-sm text-muted-foreground">
                          <LinkedText text={room.description} />
                        </p>
                        <button
                          onClick={() => setDescriptionExpanded(false)}
                          className="text-sm text-foreground/60 hover:text-foreground underline underline-offset-2"
                        >
                          see less
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-baseline gap-1">
                        <span
                          ref={descriptionRef}
                          className="min-w-0 flex-1 truncate text-sm text-muted-foreground"
                        >
                          <LinkedText text={room.description} />
                        </span>
                        {canExpandDescription && (
                          <button
                            onClick={() => setDescriptionExpanded(true)}
                            className="shrink-0 text-sm text-foreground/60 hover:text-foreground underline underline-offset-2"
                          >
                            see more
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {statements.length > 0 && (() => {
                  const voterCount = getUniqueVoterCount(statements);
                  const voteCount = getRoomVoteCount(statements) + pendingVoteBump;
                  return (
                    <p className="text-left text-foreground mt-1">
                      <strong>
                        <RollingNumber value={voterCount} />
                      </strong>{" "}
                      {pluralizePerson(voterCount)} cast{" "}
                      <strong>
                        <RollingNumber value={voteCount} />
                      </strong>{" "}
                      {voteCount === 1 ? "vote" : "votes"} on{" "}
                      <strong>
                        <RollingNumber value={statements.length} />
                      </strong>{" "}
                      statements
                    </p>
                  );
                })()}
              </div>
            </div>
          </motion.div>

          {!isCompleted && statements.length > 0 && (
            <RoomProgressBar
              total={statements.length}
              completed={statements.filter((s) => s.voters?.[user.id]).length + pendingVoteBump}
            />
          )}

          {room.imageUrl && showFullscreenImage && (
            <div
              className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
              onClick={() => setShowFullscreenImage(false)}
            >
              <img
                src={room.imageUrl}
                alt={room.topic}
                className="max-w-full max-h-full object-contain rounded-lg"
              />
            </div>
          )}

          {/* Statement Stack or Results */}
          {isCompleted && statements.length > 0 ? (
            <ConcludedResults
              statements={statements}
              onDiscuss={
                onDiscussStatement
                  ? (text) => onDiscussStatement(text, room.subHeard)
                  : undefined
              }
            />
          ) : statements.length > 0 ? (
            (() => {
              // If user has voted on all statements, show InProgressResults + input
              if (hasSwipedAll) {
                return (
                  <InProgressResults
                    statements={statements}
                    debateTitle={room.topic}
                    roomId={room.id}
                    isAnonymous={!!user?.isAnonymous}
                    eventLink={
                      canShowGeorgetownResultsLink
                        ? GEORGETOWN_EVENT_RESULTS_LINK
                        : undefined
                    }
                    onFollowDiscussion={() =>
                      onShowAccountSetupModal(
                        "certify your votes",
                      )
                    }
                    onChangeVote={handleChangeVote}
                  />
                );
              } else {
                // Otherwise show the swipeable stack
                return (
                  <SwipeableStatementStack
                    room={room}
                    statements={statements}
                    currentUserId={user.id}
                    allowAnonymous={!!room.allowAnonymous}
                    isAnonymous={!!user?.isAnonymous}
                    chanceCardSwiped={effectiveChanceCardSwiped}
                    cover={cover}
                    coverCardSwiped={coverCardSwiped}
                    demographicQuestions={room.demographicQuestions}
                    answeredQuestionIds={answeredQuestionIds}
                    targetStatementId={targetStatementId}
                    onVote={handleSwipeVote}
                    onSubmitStatement={handleSubmitStatement}
                    onShowAccountSetupModal={onShowAccountSetupModal}
                    onChanceCardSwiped={handleSwipeChanceCard}
                    onCoverCardSwiped={handleSwipeCoverCard}
                    onDemographicsAnswered={handleDemographicsAnswered}
                    feedbackStatement={feedbackStatement}
                    eventInvite={eventInvite}
                    onFeedbackVoted={handleVoted}
                    onFeedbackTellMore={handleTellMore}
                    onKeepVoting={handleKeepVoting}
                  />
                );
              }
            })()
          ) : (
            <div className="space-y-4">
              {loadingStatements ? (
                <div className="text-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-purple-600" />
                  <p className="text-muted-foreground mt-2">
                    Loading statements...
                  </p>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">
                    {isCompleted
                      ? "Conversation ended with no responses"
                      : "No responses yet"}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center gap-2 relative z-10">
            {!isCompleted ? (
              <Button
                variant="secondary"
                className={ADD_RESPONSE_PILL_CLASS}
                disabled={!!room.responsesPaused}
                onClick={handleOpenAddResponseModal}
              >
                <MessageCirclePlus className={ADD_RESPONSE_ICON_CLASS} />
                {t("respond")}
                {isRespondNudging && (
                  <span
                    className="add-response-shimmer"
                    onAnimationEnd={() => setIsRespondNudging(false)}
                    aria-hidden
                  />
                )}
              </Button>
            ) : <Badge className="heard-pill bg-gray-600 text-white">{t("completed")}</Badge>}
            <Button
              onClick={handleOpenAnalysis}
              variant="secondary"
              className="heard-pill hover:bg-secondary/60"
              aria-label={t("results")}
            >
              <BarChart3 className="w-4 h-4" />
            </Button>
            {isFeatureEnabled(FeatureFlags.POST_LIKES) && shownLikeSummary && (
              <LikeButton
                {...shownLikeSummary}
                onToggle={handleToggleLike}
              />
            )}
            <ShareButton roomId={room.id} roomTopic={room.topic} />
            {!shouldShowPostHeader && roomCardMenu}
          </div>
        </div>

      {showAnalysis && (
        <DebateAnalysisView
          roomId={room.id}
          isDeveloper={isDeveloper}
          isModerator={isHost}
          onClose={handleCloseAnalysis}
        />
      )}

      {showEditRoom && (
        <EditRoomModal
          room={room}
          hasVotes={statements.some(
            (s) => s.voters && Object.keys(s.voters).length > 0,
          )}
          onClose={() => setShowEditRoom(false)}
        />
      )}

      {showRestartRoom && (
        <RestartRoomModal
          room={room}
          onClose={() => setShowRestartRoom(false)}
        />
      )}

      {showDeduplication && (
        <HideAndMergeModal
          roomId={room.id}
          onClose={() => setShowDeduplication(false)}
        />
      )}

      {showVoteMatrix && (
        <VoteMatrixModal
          roomId={room.id}
          roomTopic={room.topic}
          participantCount={participantCount}
          onClose={() => setShowVoteMatrix(false)}
        />
      )}

      {showDisplayMode && (
        <DisplayModeScreen
          room={room}
          statements={statements}
          onClose={() => setShowDisplayMode(false)}
        />
      )}

      <VotesDrawer
        statements={statements}
        debateTitle={room.topic}
        open={showVotesDrawer}
        showTrigger={false}
        onChangeVote={handleChangeVote}
        onOpenChange={setShowVotesDrawer}
      />

      <EventQuestionsDrawer
        isOpen={isEventQuestionsDrawerOpen}
        questions={room.demographicQuestions}
        answeredQuestionIds={[...answeredQuestionIds]}
        onAnswer={handleEventQuestionAnswered}
        onClose={handleCloseEventQuestionsDrawer}
      />

      <AddResponseModal
        room={room}
        open={showAddResponseModal}
        allowAnonymous={!!room.allowAnonymous}
        isAnonymous={!!user?.isAnonymous}
        onOpenChange={setShowAddResponseModal}
        onSubmitStatement={handleSubmitStatement}
        onShowAccountSetupModal={onShowAccountSetupModal}
      />

      {isTripwireOpen && (
        <AnonResponseTripwire
          roomId={room.id}
          isOpen
          isAwaitingApproval={!!room.requiresStatementApproval}
          onComplete={() => setIsTripwireOpen(false)}
          onDismiss={() => setIsTripwireOpen(false)}
        />
      )}

      {feedbackSheets}

    </FeedCardMotion>
  );
}