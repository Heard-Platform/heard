import { useTranslation } from "react-i18next";
import { useNewlyAddedIds } from "../../../../hooks/useNewlyAddedIds";
import type { TickerEntry } from "../../../../utils/display-stage";
import { DisplayBrand } from "../DisplayParts";
import { TickerItem } from "./TickerItem";

const TICKER_CLASS_NAME =
  "stage-ticker-bg relative flex h-[3.2cqw] shrink-0 items-center gap-[2.2cqw] overflow-hidden whitespace-nowrap pl-[3.75cqw] text-[1.33cqw]";
const TICKER_LABEL_CLASS_NAME =
  "stage-muted-text text-[1cqw] font-extrabold uppercase tracking-[0.1em]";
const BRAND_CLASS_NAME =
  "stage-brand-bg absolute inset-y-0 right-0 flex items-center pr-[3.75cqw] pl-[7cqw]";

interface TickerProps {
  entries: TickerEntry[];
}

export function Ticker({ entries }: TickerProps) {
  const { t } = useTranslation(["display"]);
  const newEntryIds = useNewlyAddedIds(entries.map((entry) => entry.id));

  return (
    <div className={TICKER_CLASS_NAME}>
      <span className={TICKER_LABEL_CLASS_NAME}>{t("justNow")}</span>
      {entries.map((entry) => (
        <TickerItem
          key={entry.id}
          entry={entry}
          isNew={newEntryIds.has(entry.id)}
        />
      ))}
      <div className={BRAND_CLASS_NAME}>
        <div className="flex origin-right scale-80">
          <DisplayBrand />
        </div>
      </div>
    </div>
  );
}
