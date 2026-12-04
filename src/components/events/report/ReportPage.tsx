import type {
  EventReport,
  EventReportAudience,
} from "../../../types";
import { isRoomOnly } from "../../../utils/event-report";
import { BridgesSection } from "./BridgesSection";
import { CampsSection } from "./CampsSection";
import { CommonGroundSection } from "./CommonGroundSection";
import { FloorSection } from "./FloorSection";
import { Footer } from "./Footer";
import { Navigation } from "./Navigation";
import { OpeningSection } from "./OpeningSection";
import { PromptsSection } from "./PromptsSection";
import { SummarySection } from "./SummarySection";
import { TimelineSection } from "./TimelineSection";
import { TimeSection } from "./TimeSection";

interface ReportPageProps {
  report: EventReport;
  audience: EventReportAudience;
  onAudienceChange: (audience: EventReportAudience) => void;
}

export function ReportPage({
  report,
  audience,
  onAudienceChange,
}: ReportPageProps) {
  const { opening, posts, floor, campAnalysis, timeline } = report;
  const isRoomOnlyBool = isRoomOnly(audience);

  return (
    <div className="normal-bg dark-text">
      <Navigation
        eventName={opening.eventName}
        audience={audience}
        onAudienceChange={onAudienceChange}
      />
      <OpeningSection
        opening={opening}
        isRoomOnly={isRoomOnlyBool}
      />
      {isRoomOnlyBool && (
        <TimeSection posts={posts} peopleCount={opening.peopleCount} />
      )}
      <PromptsSection
        posts={posts}
        isRoomOnly={isRoomOnlyBool}
      />
      <FloorSection
        floor={floor}
        posts={posts}
        attendeeStatementCount={opening.attendeeStatementCount}
        peopleCount={opening.peopleCount}
      />
      <CampsSection camps={campAnalysis.camps} posts={posts} />
      <BridgesSection campAnalysis={campAnalysis} posts={posts} />
      <CommonGroundSection
        camps={campAnalysis.camps}
        commonGroundStatement={campAnalysis.commonGroundStatement}
        posts={posts}
      />
      {isRoomOnlyBool && (
        <TimelineSection
          timeline={timeline}
          posts={posts}
          sessionStartedAt={opening.sessionStartedAt}
        />
      )}
      <SummarySection
        report={report}
        isRoomOnly={isRoomOnlyBool}
      />
      <Footer />
    </div>
  );
}