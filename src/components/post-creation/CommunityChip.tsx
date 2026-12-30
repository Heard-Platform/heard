import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../ui/button";
import { cn } from "../ui/utils";
import { formatSubHeardDisplay } from "../../utils/subheard";
import "../cards/shared/cards.css";

const CHIP_CLASS_NAME =
  "h-11 min-w-0 shrink rounded-full text-sm has-[>svg]:px-3.5 font-semibold";
const PICKED_CLASS_NAME = "normal-bg card-option-border dark-text";
const NONE_PICKED_CLASS_NAME =
  "attention-bg attention-border attention-text border-[1.5px] border-dashed";

interface CommunityChipProps {
  communityName: string;
  onClick: () => void;
}

export function CommunityChip({
  communityName,
  onClick,
}: CommunityChipProps) {
  const { t } = useTranslation(["communityPicker"]);
  const isPicked = communityName !== "";

  return (
    <Button
      type="button"
      variant="outline"
      aria-haspopup="dialog"
      onClick={onClick}
      className={cn(
        CHIP_CLASS_NAME,
        isPicked ? PICKED_CLASS_NAME : NONE_PICKED_CLASS_NAME,
      )}
    >
      <span className="truncate">
        {isPicked
          ? formatSubHeardDisplay(communityName)
          : t("pickCommunity")}
      </span>
      <ChevronDown aria-hidden="true" className="size-4" />
    </Button>
  );
}
