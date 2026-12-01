import { useTranslation } from "react-i18next";
import { ToggleGroup, ToggleGroupItem } from "../../ui/toggle-group";
import { cn } from "../../ui/utils";
import type { EventCardType } from "../../../types";

const TAB_TRACK_CLASS_NAME =
  "card-segmented-track-bg grid w-full shrink-0 grid-cols-4 gap-1 rounded-2xl p-1";

const TAB_CLASS_NAME =
  "h-9 cursor-pointer rounded-xl text-[13px] font-bold first:rounded-xl last:rounded-xl";
const SELECTED_TAB_CLASS_NAME = "card-segment-selected";
const UNSELECTED_TAB_CLASS_NAME =
  "card-segment-unselected secondary-text-strong";

const TYPE_TABS = [
  { type: "statement", labelKey: "typeStatement" },
  { type: "picker", labelKey: "typePicker" },
  { type: "slider", labelKey: "typeSlider" },
  { type: "ranker", labelKey: "typeRanker" },
] as const;

interface MakerTypeTabsProps {
  selectedType: EventCardType;
  onSelectType: (type: EventCardType) => void;
}

export function MakerTypeTabs({
  selectedType,
  onSelectType,
}: MakerTypeTabsProps) {
  const { t } = useTranslation(["cardMaker"]);
  const handleValueChange = (value: string) => {
    const tab = TYPE_TABS.find((candidate) => candidate.type === value);
    if (tab) onSelectType(tab.type);
  };

  return (
    <ToggleGroup
      type="single"
      aria-label={t("cardType")}
      value={selectedType}
      onValueChange={handleValueChange}
      className={TAB_TRACK_CLASS_NAME}
    >
      {TYPE_TABS.map((tab) => (
        <ToggleGroupItem
          key={tab.type}
          value={tab.type}
          className={cn(
            TAB_CLASS_NAME,
            tab.type === selectedType
              ? SELECTED_TAB_CLASS_NAME
              : UNSELECTED_TAB_CLASS_NAME,
          )}
        >
          {t(tab.labelKey)}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
