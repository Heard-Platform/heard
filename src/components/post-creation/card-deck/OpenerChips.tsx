import { useTranslation } from "react-i18next";
import { Button } from "../../ui/button";
import { getOpenerChipLabel } from "../../../utils/card-prompts";

const CHIP_ROW_CLASS_NAME =
  "scrollbar-hide -mx-4 flex shrink-0 gap-1.5 overflow-x-auto px-4";
const CHIP_CLASS_NAME =
  "normal-bg card-option-border dark-text h-11 shrink-0 rounded-full px-3 text-sm font-semibold";

interface OpenerChipsProps {
  openers: string[];
  onSelectOpener: (opener: string) => void;
}

export function OpenerChips({
  openers,
  onSelectOpener,
}: OpenerChipsProps) {
  const { t } = useTranslation(["cardDeckCreation"]);

  return (
    <div
      role="group"
      aria-label={t("openersLabel")}
      className={CHIP_ROW_CLASS_NAME}
    >
      {openers.map((opener) => (
        <Button
          key={opener}
          type="button"
          variant="outline"
          onClick={() => onSelectOpener(opener)}
          className={CHIP_CLASS_NAME}
        >
          {getOpenerChipLabel(opener)}
        </Button>
      ))}
    </div>
  );
}
