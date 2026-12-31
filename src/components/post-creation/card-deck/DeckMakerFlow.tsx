import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
// @ts-ignore
import { toast } from "sonner@2.0.3";
import { CreatePostFrame } from "../../create-room/CreatePostFrame";
import {
  canCreatePost,
  cleanHotTakes,
} from "../../create-room/create-post-utils";
import type {
  DebateRoom,
  NewDebateRoom,
  SubHeard,
} from "../../../types";
import { api } from "../../../utils/api";
import { loadCommunities } from "../../../utils/communities";
import {
  PROGRESS_STEP_COUNT,
  getPositionAfterCard,
  getPositionAfterTopic,
  getPositionAt,
  getPreviousPosition,
  getProgressStepNumber,
  type DeckMakerPosition,
} from "../../../utils/deck-maker";
import { ONE_WEEK_MIN } from "../../../utils/time";
import { AddCardsStep } from "./AddCardsStep";
import { PreviewStep } from "./PreviewStep";
import { ReviewCardsStep } from "./ReviewCardsStep";
import { ShareDeckStep } from "./ShareDeckStep";
import { StepDots } from "./StepDots";
import { TopicStep } from "./TopicStep";

const DOUBLE_TAP_GUARD_MS = 500;

export interface DeckMakerFlowProps {
  defaultTopic?: string;
  defaultSubHeard?: string;
  userId: string;
  eventId?: number;
  onClose: () => void;
  onCreateRoom: (newRoom: NewDebateRoom) => Promise<DebateRoom>;
  onLoadCommunities?: () => Promise<SubHeard[]>;
  onViewPost: (room: DebateRoom) => void;
}

export function DeckMakerFlow({
  defaultTopic = "",
  defaultSubHeard = "",
  userId,
  eventId,
  onClose,
  onCreateRoom,
  onLoadCommunities = loadCommunities,
  onViewPost,
}: DeckMakerFlowProps) {
  const { t } = useTranslation(["cardDeckCreation"]);
  const [position, setPosition] = useState(getPositionAt("topic"));
  const [topic, setTopic] = useState(defaultTopic);
  const [description, setDescription] = useState("");
  const [communityName, setCommunityName] =
    useState(defaultSubHeard);
  const [cardTexts, setCardTexts] = useState<string[]>([]);
  const [hasReachedReview, setHasReachedReview] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createdRoom, setCreatedRoom] = useState<DebateRoom | null>(
    null,
  );

  const stepShownAtRef = useRef(0);

  const isInEvent = eventId !== undefined;
  const writtenCardTexts = cleanHotTakes(cardTexts);
  const previousPosition = getPreviousPosition(position);
  const canGoBack = previousPosition !== null && !isCreating;
  const canCreate = canCreatePost({
    topic,
    hotTakes: cardTexts,
    subHeard: communityName,
    needsCommunity: !isInEvent,
  });

  useEffect(() => {
    api.trackEvent("create_room_sheet_opened");
  }, []);

  const goTo = (nextPosition: DeckMakerPosition) => {
    stepShownAtRef.current = Date.now();
    if (nextPosition.step === "review-cards") {
      setHasReachedReview(true);
      setCardTexts(writtenCardTexts);
    }
    setPosition(nextPosition);
  };

  const isDoubleTap = () =>
    Date.now() - stepShownAtRef.current < DOUBLE_TAP_GUARD_MS;

  const handleAddCard = () => {
    if (isDoubleTap()) return;

    goTo(getPositionAfterCard(position.cardIndex));
  };

  const handlePreview = () => {
    if (isDoubleTap()) return;

    api.trackEvent("create_room_review_shown");
    goTo(getPositionAt("preview"));
  };

  const handleCreate = async () => {
    if (isDoubleTap()) return;

    setIsCreating(true);
    try {
      const room = await onCreateRoom({
        topic: topic.trim(),
        description: description.trim() || undefined,
        subHeard: communityName,
        seedStatements: writtenCardTexts,
        allowAnonymous: true,
        requiresStatementApproval: false,
        debateLength: ONE_WEEK_MIN,
        demographicQuestions: [],
        eventId,
      });
      api.trackEvent("create_room_created", room.id);
      setCreatedRoom(room);
    } catch (error) {
      console.error("Failed to create room:", error);
      toast.error(t("createFailed"));
    } finally {
      setIsCreating(false);
    }
  };

  const handleBack = () => {
    if (previousPosition === null || isDoubleTap()) return;

    goTo(previousPosition);
  };

  if (createdRoom)
    return (
      <ShareDeckStep
        roomId={createdRoom.id}
        topic={topic.trim()}
        cardTexts={writtenCardTexts}
        communityName={communityName}
        isInEvent={isInEvent}
        onViewPost={() => onViewPost(createdRoom)}
      />
    );

  return (
    <CreatePostFrame
      tone="paper"
      progress={
        <StepDots
          currentStepNumber={getProgressStepNumber(position.step)}
          stepCount={PROGRESS_STEP_COUNT}
        />
      }
      onBack={canGoBack ? handleBack : undefined}
      onClose={onClose}
    >
      {position.step === "topic" && (
        <TopicStep
          topic={topic}
          description={description}
          communityName={communityName}
          userId={userId}
          isInEvent={isInEvent}
          onTopicChange={setTopic}
          onDescriptionChange={setDescription}
          onCommunityNameChange={setCommunityName}
          onLoadCommunities={onLoadCommunities}
          onNext={() => goTo(getPositionAfterTopic(hasReachedReview))}
        />
      )}
      {position.step === "add-cards" && (
        <AddCardsStep
          topic={topic}
          cardTexts={cardTexts}
          cardIndex={position.cardIndex}
          communityName={communityName}
          onCardTextsChange={setCardTexts}
          onAddCard={handleAddCard}
          onSkipAhead={() => goTo(getPositionAt("review-cards"))}
        />
      )}
      {position.step === "review-cards" && (
        <ReviewCardsStep
          topic={topic}
          cardTexts={cardTexts}
          communityName={communityName}
          onCardTextsChange={setCardTexts}
          onPreview={handlePreview}
        />
      )}
      {position.step === "preview" && (
        <PreviewStep
          topic={topic}
          description={description.trim()}
          cardTexts={writtenCardTexts}
          communityName={isInEvent ? "" : communityName}
          canCreate={canCreate}
          isCreating={isCreating}
          onCreate={handleCreate}
        />
      )}
    </CreatePostFrame>
  );
}
