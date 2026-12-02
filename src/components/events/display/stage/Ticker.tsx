import { useTranslation } from "react-i18next";
import type { Statement } from "../../../../types";
import { pickAuthorAnimal } from "../../../../utils/display-stage";
import { ProfilePic } from "../../../widgets/ProfilePic";
import { DisplayBrand } from "../DisplayParts";

const TICKER_CLASS_NAME =
  "stage-ticker-bg relative flex h-[4cqw] shrink-0 items-center gap-[2.2cqw] overflow-hidden whitespace-nowrap pl-[3.75cqw] text-[1.33cqw]";
const TICKER_LABEL_CLASS_NAME =
  "stage-muted-text text-[1cqw] font-extrabold uppercase tracking-[0.1em]";
const TICKER_ITEM_CLASS_NAME = "flex items-center gap-[0.8cqw]";
const TICKER_SEPARATOR_CLASS_NAME = "stage-dim-text pl-[1.4cqw]";
const BRAND_CLASS_NAME =
  "stage-brand-bg absolute inset-y-0 right-0 flex items-center pr-[3.75cqw] pl-[7cqw]";

interface TickerProps {
  statements: Statement[];
}

export function Ticker({ statements }: TickerProps) {
  const { t } = useTranslation(["display"]);

  return (
    <div className={TICKER_CLASS_NAME}>
      <span className={TICKER_LABEL_CLASS_NAME}>{t("justNow")}</span>
      {statements.map((statement) => (
        <span key={statement.id} className={TICKER_ITEM_CLASS_NAME}>
          <span className="size-[2.2cqw] shrink-0">
            <ProfilePic animal={pickAuthorAnimal(statement.author)} />
          </span>
          <span>
            <span className="font-bold">{t("fromTheRoom")}:</span>{" "}
            “{statement.text}”
          </span>
          <span className={TICKER_SEPARATOR_CLASS_NAME}>•</span>
        </span>
      ))}
      <div className={BRAND_CLASS_NAME}>
        <DisplayBrand />
      </div>
    </div>
  );
}
