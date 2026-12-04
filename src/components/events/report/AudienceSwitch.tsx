import { useTranslation } from "react-i18next";
import type { EventReportAudience } from "../../../types";
import { ToggleGroup, ToggleGroupItem } from "../../ui/toggle-group";
import { cn } from "../../ui/utils";
import "./report.css";

const SWITCH_CLASSES =
  "audience-switch-bg grid grid-cols-3 gap-1 rounded-full p-1";

const OPTION_CLASSES =
  "h-8 cursor-pointer rounded-full px-3 text-sm font-semibold first:rounded-full last:rounded-full";
const SELECTED_OPTION_CLASSES =
  "audience-switch-selected-option dark-text";
const UNSELECTED_OPTION_CLASSES =
  "audience-switch-option secondary-text-strong";

const AUDIENCE_OPTIONS = [
  { audience: "attendees", labelKey: "audienceAttendees" },
  { audience: "feed", labelKey: "audienceFeed" },
  { audience: "both", labelKey: "audienceBoth" },
] as const;

interface AudienceSwitchProps {
  audience: EventReportAudience;
  onAudienceChange: (audience: EventReportAudience) => void;
}

export function AudienceSwitch({
  audience,
  onAudienceChange,
}: AudienceSwitchProps) {
  const { t } = useTranslation(["eventReport"]);
  const handleValueChange = (value: string) => {
    const option = AUDIENCE_OPTIONS.find(
      (candidate) => candidate.audience === value,
    );
    if (option) onAudienceChange(option.audience);
  };

  return (
    <ToggleGroup
      type="single"
      aria-label={t("audience")}
      value={audience}
      onValueChange={handleValueChange}
      className={SWITCH_CLASSES}
    >
      {AUDIENCE_OPTIONS.map((option) => (
        <ToggleGroupItem
          key={option.audience}
          value={option.audience}
          className={cn(
            OPTION_CLASSES,
            option.audience === audience
              ? SELECTED_OPTION_CLASSES
              : UNSELECTED_OPTION_CLASSES,
          )}
        >
          {t(option.labelKey)}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
