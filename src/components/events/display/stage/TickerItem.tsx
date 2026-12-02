import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { TickerEntry } from "../../../../utils/display-stage";
import { cn } from "../../../ui/utils";
import { ProfilePic } from "../../../widgets/ProfilePic";

const ITEM_CLASS_NAME = "flex items-center gap-[0.8cqw]";
const TEXT_CLASS_NAME = "rounded-[0.4cqw] px-[0.4cqw]";
const SEPARATOR_CLASS_NAME = "stage-dim-text pl-[1.4cqw]";

interface TickerItemProps {
  entry: TickerEntry;
  isNew: boolean;
}

export function TickerItem({ entry, isNew }: TickerItemProps) {
  const { t } = useTranslation(["display"]);
  const [flashesOnFirstRender] = useState(isNew);

  return (
    <span className={ITEM_CLASS_NAME}>
      <span className="size-[2.2cqw] shrink-0">
        <ProfilePic animal={entry.animal} />
      </span>
      <span
        className={cn(
          TEXT_CLASS_NAME,
          flashesOnFirstRender && "stage-ticker-arrive",
        )}
      >
        <span className="font-bold">{t("fromTheRoom")}:</span> “
        {entry.text}”
      </span>
      <span className={SEPARATOR_CLASS_NAME}>•</span>
    </span>
  );
}
