import { useState } from "react";
import type { EventReportAudience } from "../types";
import { AudienceSwitch } from "../components/events/report/AudienceSwitch";
import { StoryContainer } from "./StoryContainer";

const AUDIENCE_SWITCH_DESCRIPTION =
  "The switch in the event report's top bar that picks whose votes the report shows: people in the room, people who voted from the feed, or everyone. Hidden behind a feature flag until the report can filter by audience.";

interface AudienceSwitchDemoProps {
  startingAudience: EventReportAudience;
}

function AudienceSwitchDemo({
  startingAudience,
}: AudienceSwitchDemoProps) {
  const [audience, setAudience] = useState(startingAudience);
  const handleAudienceChange = (
    selectedAudience: EventReportAudience,
  ) => {
    setAudience(selectedAudience);
  };

  return (
    <div className="normal-bg dark-text rounded-2xl border p-6">
      <AudienceSwitch
        audience={audience}
        onAudienceChange={handleAudienceChange}
      />
    </div>
  );
}

export function AudienceSwitchStory() {
  return (
    <StoryContainer
      title="Audience Switch"
      description={AUDIENCE_SWITCH_DESCRIPTION}
      variants={[
        {
          id: "attendees",
          label: "In the room",
          children: (
            <AudienceSwitchDemo startingAudience="attendees" />
          ),
        },
        {
          id: "feed",
          label: "Feed",
          children: <AudienceSwitchDemo startingAudience="feed" />,
        },
        {
          id: "both",
          label: "Everyone",
          children: <AudienceSwitchDemo startingAudience="both" />,
        },
      ]}
    />
  );
}
