import { useState } from "react";
import type {
  EventReport,
  EventReportAudience,
} from "../../../types";
import { listTimedPosts } from "../../../utils/event-report";
import { BridgesSection } from "./BridgesSection";
import { CampsSection } from "./CampsSection";
import { CommonGroundSection } from "./CommonGroundSection";
import { DemographicsModal } from "./DemographicsModal";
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
  const {
    opening,
    posts,
    floor,
    campAnalysis,
    timeline,
    statementResults,
    demographics,
  } = report;
  const [isDemographicsOpen, setIsDemographicsOpen] = useState(false);
  const handleDemographicsOpen = () => setIsDemographicsOpen(true);
  const handleDemographicsClose = () => setIsDemographicsOpen(false);

  return (
    <div className="normal-bg dark-text">
      <Navigation
        eventName={opening.eventName}
        hasTimeline={timeline !== null}
        audience={audience}
        reportAudience={report.audience}
        statementResults={statementResults}
        onAudienceChange={onAudienceChange}
        onDemographicsOpen={handleDemographicsOpen}
      />
      <OpeningSection opening={opening} />
      <TimeSection
        posts={listTimedPosts(posts)}
        peopleCount={opening.peopleCount}
      />
      <PromptsSection posts={posts} />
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
      {timeline && (
        <TimelineSection
          timeline={timeline}
          posts={posts}
          sessionStartedAt={opening.sessionStartedAt}
        />
      )}
      <SummarySection report={report} />
      <Footer />
      <DemographicsModal
        questions={demographics}
        isOpen={isDemographicsOpen}
        onClose={handleDemographicsClose}
      />
    </div>
  );
}