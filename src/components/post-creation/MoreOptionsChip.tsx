import { SlidersHorizontal } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../ui/button";
import { CHIP_CLASS_NAME } from "./class-names";
import "../cards/shared/cards.css";

const COUNT_CLASS_NAME =
  "dark-bg normal-text flex size-5 items-center justify-center rounded-full text-xs";

interface MoreOptionsChipProps {
  optionsInUseCount: number;
  isDisabled: boolean;
  onClick: () => void;
}

export function MoreOptionsChip({
  optionsInUseCount,
  isDisabled,
  onClick,
}: MoreOptionsChipProps) {
  const { t } = useTranslation(["postOptions"]);
  const hasOptionsInUse = optionsInUseCount > 0;
  const accessibleLabel = hasOptionsInUse
    ? t("moreOptionsInUse", { count: optionsInUseCount })
    : t("moreOptions");

  return (
    <Button
      type="button"
      variant="outline"
      aria-haspopup="dialog"
      aria-label={accessibleLabel}
      disabled={isDisabled}
      onClick={onClick}
      className={CHIP_CLASS_NAME}
    >
      {hasOptionsInUse ? (
        <span className={COUNT_CLASS_NAME}>{optionsInUseCount}</span>
      ) : (
        <SlidersHorizontal aria-hidden="true" className="size-4" />
      )}
      {t("moreOptions")}
    </Button>
  );
}
