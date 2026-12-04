import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type {
  EventReport,
  EventReportAudience,
} from "../../../types";
import { api } from "../../../utils/api";
import { Loader } from "../../widgets/Loader";
import { ReportPage } from "./ReportPage";

const REPORT_LOAD_ERROR = "Couldn't load this report";
const REPORT_OPENED_EVENT = "report_opened";

interface ReportPageContainerProps {
  eventId: string;
}

export function ReportPageContainer({
  eventId,
}: ReportPageContainerProps) {
  const [audience, setAudience] =
    useState<EventReportAudience>("attendees");
  const { loadedReport, error } = useEventReport(eventId, audience);
  const handleAudienceChange = (
    selectedAudience: EventReportAudience,
  ) => {
    setAudience(selectedAudience);
  };

  useEffect(() => {
    if (!error || !loadedReport) return;
    toast.error(error);
    setAudience(loadedReport.audience);
  }, [error, loadedReport]);

  if (loadedReport) {
    return (
      <ReportPage
        report={loadedReport.report}
        audience={audience}
        onAudienceChange={handleAudienceChange}
      />
    );
  }

  if (error) {
    return (
      <p className="p-6 text-center text-muted-foreground">{error}</p>
    );
  }

  return (
    <div className="flex h-dvh items-center justify-center">
      <Loader />
    </div>
  );
}

interface LoadedReport {
  report: EventReport;
  audience: EventReportAudience;
}

function useEventReport(
  eventId: string,
  audience: EventReportAudience,
) {
  const [loadedReport, setLoadedReport] =
    useState<LoadedReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const hasTrackedOpenRef = useRef(false);

  useEffect(() => {
    let isCancelled = false;
    setError(null);
    const trackFirstOpen = () => {
      if (hasTrackedOpenRef.current) return;
      hasTrackedOpenRef.current = true;
      api.trackEvent(REPORT_OPENED_EVENT);
    };
    const loadReport = async () => {
      const response = await api.getEventReport(eventId, audience);
      if (isCancelled) return;
      if (response.success && response.data) {
        setLoadedReport({ report: response.data.report, audience });
        trackFirstOpen();
      } else {
        setError(response.error || REPORT_LOAD_ERROR);
      }
    };
    loadReport();
    return () => {
      isCancelled = true;
    };
  }, [eventId, audience]);

  return { loadedReport, error };
}
