import { ChevronDown, Clock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getLengthLabelKey, type EndDate } from "../../utils/end-date";
import { Button } from "../ui/button";
import { CHIP_CLASS_NAME } from "./class-names";
import "../cards/shared/cards.css";

interface EndDateChipProps {
  endDate: EndDate;
  isDisabled: boolean;
  onClick: () => void;
}

export function EndDateChip({
  endDate,
  isDisabled,
  onClick,
}: EndDateChipProps) {
  const { t, i18n } = useTranslation(["postEndDate"]);

  const getLengthText = (lengthInMinutes: number) => {
    const { key, count } = getLengthLabelKey(lengthInMinutes);
    return t(key, { count });
  };

  const getEndText = () => {
    switch (endDate.type) {
      case "length":
        return t("endsIn", {
          length: getLengthText(endDate.lengthInMinutes),
        });
      case "date":
        return t("endsOn", {
          date: new Date(endDate.endTime).toLocaleString(
            i18n.language,
            { dateStyle: "medium", timeStyle: "short" },
          ),
        });
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      aria-haspopup="dialog"
      disabled={isDisabled}
      onClick={onClick}
      className={CHIP_CLASS_NAME}
    >
      <Clock aria-hidden="true" className="size-4" />
      {getEndText()}
      <ChevronDown aria-hidden="true" className="size-4" />
    </Button>
  );
}
