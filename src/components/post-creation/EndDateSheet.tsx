import { useState, type ChangeEvent } from "react";
import moment from "moment";
import { useTranslation } from "react-i18next";
import {
  DEFAULT_END_DATE,
  LENGTH_PRESETS_IN_MINUTES,
  getLengthLabelKey,
  type EndDate,
} from "../../utils/end-date";
import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetTitle } from "../ui/sheet";
import { cn } from "../ui/utils";
import {
  HEADING_CLASS_NAME,
  PRIMARY_BUTTON_CLASS_NAME,
} from "./class-names";
import "../cards/shared/cards.css";

const SHEET_CLASS_NAME =
  "card-option-bg max-h-[85dvh] gap-3.5 rounded-t-3xl border-0 px-5 pt-5 pb-4";
const PRESET_CLASS_NAME =
  "card-option-border h-12 rounded-2xl px-1 text-[15px] font-semibold";
const DATE_LABEL_CLASS_NAME =
  "secondary-text-strong text-sm font-semibold";
const DATE_FIELD_CLASS_NAME =
  "normal-bg card-option-border dark-text h-12 w-full min-w-0 appearance-none rounded-2xl border px-3.5 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";
const DATE_FIELD_ID = "end-date";
const DATE_ERROR_ID = "end-date-error";
const DATE_FIELD_FORMAT = "YYYY-MM-DDTHH:mm";
const LATEST_DATE = "9999-12-31T23:59";

interface EndDateOptionsProps {
  endDate: EndDate;
  onEndDateChange: (endDate: EndDate) => void;
}

function EndDateOptions({
  endDate,
  onEndDateChange,
}: EndDateOptionsProps) {
  const { t } = useTranslation(["postEndDate"]);
  const [dateText, setDateText] = useState(
    endDate.type === "date"
      ? moment(endDate.endTime).format(DATE_FIELD_FORMAT)
      : "",
  );
  const isDateInPast =
    dateText !== "" && moment(dateText).valueOf() <= Date.now();

  const handleSelectLength = (lengthInMinutes: number) => {
    setDateText("");
    onEndDateChange({ type: "length", lengthInMinutes });
  };

  const handleDateChange = (event: ChangeEvent<HTMLInputElement>) => {
    const newDateText = event.target.value;
    const endTime = moment(newDateText).valueOf();

    setDateText(newDateText);
    if (newDateText === "") onEndDateChange(DEFAULT_END_DATE);
    if (endTime > Date.now())
      onEndDateChange({ type: "date", endTime });
  };

  return (
    <div className="flex min-h-0 flex-col gap-3.5 overflow-y-auto">
      <div className="grid shrink-0 grid-cols-3 gap-2">
        {LENGTH_PRESETS_IN_MINUTES.map((lengthInMinutes) => {
          const { key, count } = getLengthLabelKey(lengthInMinutes);
          const isSelected =
            endDate.type === "length" &&
            endDate.lengthInMinutes === lengthInMinutes;

          return (
            <Button
              key={lengthInMinutes}
              type="button"
              variant="outline"
              aria-pressed={isSelected}
              onClick={() => handleSelectLength(lengthInMinutes)}
              className={cn(
                PRESET_CLASS_NAME,
                isSelected
                  ? "dark-bg normal-text"
                  : "normal-bg dark-text",
              )}
            >
              {t(key, { count })}
            </Button>
          );
        })}
      </div>
      <div className="flex shrink-0 flex-col gap-1.5 p-[3px]">
        <label
          htmlFor={DATE_FIELD_ID}
          className={DATE_LABEL_CLASS_NAME}
        >
          {t("dateLabel")}
        </label>
        <input
          id={DATE_FIELD_ID}
          type="datetime-local"
          min={moment().format(DATE_FIELD_FORMAT)}
          max={LATEST_DATE}
          aria-invalid={isDateInPast}
          aria-describedby={isDateInPast ? DATE_ERROR_ID : undefined}
          value={dateText}
          onChange={handleDateChange}
          className={DATE_FIELD_CLASS_NAME}
        />
        {isDateInPast && (
          <p
            id={DATE_ERROR_ID}
            role="alert"
            className="attention-text text-sm"
          >
            {t("dateInPast")}
          </p>
        )}
      </div>
    </div>
  );
}

interface EndDateSheetProps extends EndDateOptionsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EndDateSheet({
  open,
  onOpenChange,
  ...optionsProps
}: EndDateSheetProps) {
  const { t } = useTranslation(["postEndDate"]);

  const handleDone = () => {
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        aria-describedby={undefined}
        className={SHEET_CLASS_NAME}
      >
        <SheetTitle className={HEADING_CLASS_NAME}>
          {t("title")}
        </SheetTitle>
        <EndDateOptions {...optionsProps} />
        <Button
          type="button"
          onClick={handleDone}
          className={cn(PRIMARY_BUTTON_CLASS_NAME, "shrink-0")}
        >
          {t("done")}
        </Button>
      </SheetContent>
    </Sheet>
  );
}
