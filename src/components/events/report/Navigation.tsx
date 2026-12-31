import { useTranslation } from "react-i18next";
import type {
  EventReportAudience,
  EventReportStatementResult,
} from "../../../types";
import {
  FeatureFlags,
  isFeatureEnabled,
} from "../../../utils/constants/feature-flags";
import { HEARD_HOME_URL } from "../../../utils/constants/links";
import { MonkeyAvatar } from "../../MonkeyAvatar";
import { Button } from "../../ui/button";
import { AudienceSwitch } from "./AudienceSwitch";
import { DownloadButton } from "./DownloadButton";
import { listNavigationLinks } from "./report-sections";
import { ShareButton } from "./ShareButton";
import "./report.css";

interface NavigationProps {
  eventName: string;
  hasTimeline: boolean;
  audience: EventReportAudience;
  reportAudience: EventReportAudience;
  statementResults: EventReportStatementResult[];
  onAudienceChange: (audience: EventReportAudience) => void;
  onDemographicsOpen: () => void;
}

export function Navigation({
  eventName,
  hasTimeline,
  audience,
  reportAudience,
  statementResults,
  onAudienceChange,
  onDemographicsOpen,
}: NavigationProps) {
  const { t } = useTranslation(["eventReport"]);
  return (
    <nav className="normal-bg sticky top-0 z-10 border-b">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-2 px-6 py-2.5">
        <a
          href={HEARD_HOME_URL}
          className="flex items-center gap-2 text-lg font-extrabold tracking-tight"
        >
          <MonkeyAvatar className="h-7 w-7" />
          heard
        </a>
        <span className="min-w-0 flex-1 truncate text-sm secondary-text">
          {eventName}
        </span>
        <div className="flex flex-wrap gap-1">
          {listNavigationLinks(hasTimeline).map((navigationLink) => (
            <a
              key={navigationLink.sectionId}
              href={`#${navigationLink.sectionId}`}
              className="rounded-full px-3 py-2 text-sm hover:underline"
            >
              {navigationLink.label}
            </a>
          ))}
        </div>
        {isFeatureEnabled(FeatureFlags.REPORT_DEMOGRAPHICS) && (
          <Button
            type="button"
            variant="outline"
            onClick={onDemographicsOpen}
            className="h-10 rounded-full px-5 font-semibold"
          >
            {t("demographicsLabel")}
          </Button>
        )}
        {isFeatureEnabled(FeatureFlags.REPORT_DOWNLOAD) && (
          <DownloadButton
            eventName={eventName}
            audience={reportAudience}
            statementResults={statementResults}
          />
        )}
        <ShareButton variant="default" className="h-10" />
      </div>
      {isFeatureEnabled(FeatureFlags.REPORT_AUDIENCE_SWITCH) && (
        <div className="mx-auto max-w-5xl px-6 pb-2.5">
          <AudienceSwitch
            audience={audience}
            onAudienceChange={onAudienceChange}
          />
        </div>
      )}
    </nav>
  );
}