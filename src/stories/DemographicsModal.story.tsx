import { useState } from "react";
import type { AudienceBreakdownQuestion } from "../types";
import { DemographicsModal } from "../components/events/report/DemographicsModal";
import { Button } from "../components/ui/button";
import { StoryContainer } from "./StoryContainer";
import {
  FULL_ROOM_BREAKDOWN,
  toNotEnoughAnswers,
} from "./audience-breakdown-fixtures";

const DEMOGRAPHICS_MODAL_DESCRIPTION =
  "Opens from the event report's top bar for moderators: the same who's in the room screen the display shows, full screen, for whichever audience the report is showing.";

interface DemographicsModalDemoProps {
  questions: AudienceBreakdownQuestion[] | null;
}

function DemographicsModalDemo({ questions }: DemographicsModalDemoProps) {
  const [isOpen, setIsOpen] = useState(true);
  const handleOpen = () => setIsOpen(true);
  const handleClose = () => setIsOpen(false);

  return (
    <div className="normal-bg rounded-2xl border p-6">
      <Button onClick={handleOpen}>Open demographics</Button>
      <DemographicsModal
        questions={questions}
        isOpen={isOpen}
        onClose={handleClose}
      />
    </div>
  );
}

export function DemographicsModalStory() {
  return (
    <StoryContainer
      title="Demographics Modal"
      description={DEMOGRAPHICS_MODAL_DESCRIPTION}
      variants={[
        {
          id: "loading",
          label: "Loading",
          children: <DemographicsModalDemo questions={null} />,
        },
        {
          id: "full",
          label: "Full breakdown",
          children: (
            <DemographicsModalDemo questions={FULL_ROOM_BREAKDOWN} />
          ),
        },
        {
          id: "no-questions",
          label: "No questions",
          children: <DemographicsModalDemo questions={[]} />,
        },
        {
          id: "not-enough-answers",
          label: "Not enough answers",
          children: (
            <DemographicsModalDemo
              questions={FULL_ROOM_BREAKDOWN.map(toNotEnoughAnswers)}
            />
          ),
        },
      ]}
    />
  );
}
