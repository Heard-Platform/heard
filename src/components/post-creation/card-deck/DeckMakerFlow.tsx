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
  Cover,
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
import {
  DEFAULT_END_DATE,
  getLengthInMinutes,
} from "../../../utils/end-date";
import { DEFAULT_MORE_OPTIONS } from "../../../utils/more-options";
import { uploadCoverImage } from "../../../utils/upload-cover-image";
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
  onUploadImage?: (imageFile: File) => Promise<string>;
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
  onUploadImage = uploadCoverImage,
  onViewPost,
}: DeckMakerFlowProps) {
  const { t } = useTranslation(["cardDeckCreation", "coverPicker"]);
  const [position, setPosition] = useState(getPositionAt("topic"));
  const [topic, setTopic] = useState(defaultTopic);
  const [description, setDescription] = useState("");
  const [communityName, setCommunityName] =
    useState(defaultSubHeard);
  const [cover, setCover] = useState<Cover | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [cardTexts, setCardTexts] = useState<string[]>([]);
  const [endDate, setEndDate] = useState(DEFAULT_END_DATE);
  const [moreOptions, setMoreOptions] = useState(
    DEFAULT_MORE_OPTIONS,
  );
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

  const handleImageUpload = async (imageFile: File) => {
    setIsUploadingImage(true);
    try {
      const url = await onUploadImage(imageFile);
      setCover({ type: "image", url });
    } catch (error) {
      console.error("Failed to upload image:", error);
      toast.error(t("coverPicker:uploadFailed"));
    } finally {
      setIsUploadingImage(false);
    }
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
        cover: cover ?? undefined,
        allowAnonymous: !moreOptions.requiresAccount,
        requiresStatementApproval: moreOptions.requiresCardApproval,
        debateLength: getLengthInMinutes(endDate, Date.now()),
        demographicQuestions: moreOptions.demographicQuestions,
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
          cover={cover}
          isUploadingImage={isUploadingImage}
          cardTexts={cardTexts}
          communityName={communityName}
          onImageUpload={handleImageUpload}
          onCoverChange={setCover}
          onCardTextsChange={setCardTexts}
          onPreview={handlePreview}
        />
      )}
      {position.step === "preview" && (
        <PreviewStep
          topic={topic}
          description={description.trim()}
          cover={cover}
          cardTexts={writtenCardTexts}
          communityName={isInEvent ? "" : communityName}
          endDate={endDate}
          moreOptions={moreOptions}
          canCreate={canCreate}
          isCreating={isCreating}
          onEndDateChange={setEndDate}
          onMoreOptionsChange={setMoreOptions}
          onCreate={handleCreate}
        />
      )}
    </CreatePostFrame>
  );
}
