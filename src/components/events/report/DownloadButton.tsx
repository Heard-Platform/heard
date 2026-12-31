import { Download } from "lucide-react";
import { useTranslation } from "react-i18next";
import type {
  EventReportAudience,
  EventReportStatementResult,
} from "../../../types";
import { api } from "../../../utils/api";
import { downloadCsv } from "../../../utils/csv";
import {
  AUDIENCE_LABEL_KEYS,
  buildEventResultsCsv,
  buildEventResultsFilename,
  EVENT_RESULTS_COLUMN_LABEL_KEYS,
  STATEMENT_ORIGIN_LABEL_KEYS,
} from "../../../utils/event-results-csv";
import { Button } from "../../ui/button";

const REPORT_DOWNLOADED_EVENT = "report_downloaded";

interface DownloadButtonProps {
  eventName: string;
  audience: EventReportAudience;
  statementResults: EventReportStatementResult[];
}

export function DownloadButton({
  eventName,
  audience,
  statementResults,
}: DownloadButtonProps) {
  const { t } = useTranslation(["eventReport"]);

  const handleDownload = () => {
    const csv = buildEventResultsCsv(statementResults, {
      columnLabels: EVENT_RESULTS_COLUMN_LABEL_KEYS.map(
        (columnLabelKey) => t(columnLabelKey),
      ),
      originLabels: {
        prepared: t(STATEMENT_ORIGIN_LABEL_KEYS.prepared),
        room: t(STATEMENT_ORIGIN_LABEL_KEYS.room),
        feed: t(STATEMENT_ORIGIN_LABEL_KEYS.feed),
      },
    });
    const filename = buildEventResultsFilename(
      eventName,
      t(AUDIENCE_LABEL_KEYS[audience]),
    );
    downloadCsv(csv, filename);
    api.trackEvent(REPORT_DOWNLOADED_EVENT);
  };

  return (
    <Button
      type="button"
      variant="outline"
      disabled={statementResults.length === 0}
      onClick={handleDownload}
      className="h-10 rounded-full px-5 font-semibold"
    >
      <Download />
      {t("downloadLabel")}
    </Button>
  );
}
