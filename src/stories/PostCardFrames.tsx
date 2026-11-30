import { useState, type ReactNode } from "react";
import type { EventCard, EventCardAnswer } from "../types";
import { PostCard } from "../components/cards/PostCard";
import { Button } from "../components/ui/button";
import { PhoneFrame } from "./PhoneFrame";
import { ProjectorFrame } from "./ProjectorFrame";

const CARDS_BEHIND = 2;

export interface PostCardStoryCase {
  label: string;
  card: EventCard;
  yourAnswer?: EventCardAnswer;
}

interface StoryCaseProps {
  label: string;
  children: ReactNode;
}

function StoryCase({ label, children }: StoryCaseProps) {
  return (
    <div className="flex flex-col items-start gap-2">
      <p className="text-sm font-semibold">{label}</p>
      {children}
    </div>
  );
}

interface PostCardCasesProps {
  storyCases: PostCardStoryCase[];
}

export function VotingCases({ storyCases }: PostCardCasesProps) {
  return (
    <div className="flex flex-wrap gap-6">
      {storyCases.map((storyCase) => (
        <StoryCase key={storyCase.label} label={storyCase.label}>
          <AnswerablePostCard startingCard={storyCase.card} />
        </StoryCase>
      ))}
    </div>
  );
}

export function ResultsCases({ storyCases }: PostCardCasesProps) {
  return (
    <div className="flex flex-wrap gap-6">
      {storyCases.map((storyCase) => (
        <StoryCase key={storyCase.label} label={storyCase.label}>
          <PhoneFrame>
            <div className="p-4">
              <PostCard
                mode="results"
                card={storyCase.card}
                yourAnswer={storyCase.yourAnswer}
              />
            </div>
          </PhoneFrame>
        </StoryCase>
      ))}
    </div>
  );
}

export function SpotlightCases({ storyCases }: PostCardCasesProps) {
  return (
    <div className="flex flex-col gap-6">
      {storyCases.map((storyCase) => (
        <StoryCase key={storyCase.label} label={storyCase.label}>
          <ProjectorFrame>
            <PostCard
              mode="display-spotlight"
              card={storyCase.card}
            />
          </ProjectorFrame>
        </StoryCase>
      ))}
    </div>
  );
}

export function FeedTileCases({ storyCases }: PostCardCasesProps) {
  return (
    <ProjectorFrame>
      <div className="columns-3 gap-[1.6cqw] p-[2cqw]">
        {storyCases.map((storyCase) => (
          <div
            key={storyCase.label}
            className="mb-[1.6cqw] break-inside-avoid"
          >
            <PostCard mode="display-feed" card={storyCase.card} />
          </div>
        ))}
      </div>
    </ProjectorFrame>
  );
}

interface AnswerablePostCardProps {
  startingCard: EventCard;
}

function AnswerablePostCard({
  startingCard,
}: AnswerablePostCardProps) {
  const [card, setCard] = useState(startingCard);
  const [yourAnswer, setYourAnswer] = useState<EventCardAnswer>();

  const handleAnswer = (answer: EventCardAnswer) => {
    setYourAnswer(answer);
  };

  const handleAddOption = (label: string) => {
    if (card.type !== "picker") return;
    const addedOption = {
      id: `added-${card.options.length}`,
      label,
      pickCount: 0,
    };
    setCard({ ...card, options: [...card.options, addedOption] });
  };

  const handleVoteAgain = () => {
    setYourAnswer(undefined);
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <PhoneFrame>
        <div className="h-full p-4">
          {yourAnswer ? (
            <PostCard
              mode="results"
              card={card}
              yourAnswer={yourAnswer}
            />
          ) : (
            <PostCard
              mode="voting"
              card={card}
              cardsBehindCount={CARDS_BEHIND}
              onAnswer={handleAnswer}
              onAddOption={handleAddOption}
            />
          )}
        </div>
      </PhoneFrame>
      {yourAnswer && (
        <Button variant="outline" size="sm" onClick={handleVoteAgain}>
          Vote again
        </Button>
      )}
    </div>
  );
}
