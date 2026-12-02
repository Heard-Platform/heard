import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { Star } from "lucide-react";
import { Button } from "../../ui/button";
import { cn } from "../../ui/utils";
import {
  useSuperAgreeButton,
} from "../../../hooks/useSuperAgreeButton";

const VOTE_BUTTON_CLASS_NAME = "h-14 rounded-2xl text-base font-bold";
const DISAGREE_BUTTON_CLASS_NAME = "card-disagree-solid-bg";
const PASS_BUTTON_CLASS_NAME =
  "normal-bg card-pass-border border-[1.5px]";
const AGREE_BUTTON_CLASS_NAME = "card-agree-solid-bg";
const CHARGEABLE_BUTTON_CLASS_NAME =
  "relative w-full touch-none select-none overflow-hidden";
const SUPER_CHIP_CLASS_NAME =
  "super-agree-chip absolute inset-0 flex items-center justify-center gap-1";
const HOLD_HINT_CLASS_NAME =
  "secondary-text absolute inset-x-0 top-full mt-1 text-center text-xs";

interface StatementVoteButtonsProps {
  onAgree: () => void;
  onDisagree: () => void;
  onPass: () => void;
  onSuperAgree: () => void;
}

export function StatementVoteButtons({
  onAgree,
  onDisagree,
  onPass,
  onSuperAgree,
}: StatementVoteButtonsProps) {
  const { t } = useTranslation(["statementCard"]);

  return (
    <div className="grid grid-cols-3 items-start gap-2.5">
      <Button
        type="button"
        onClick={onDisagree}
        className={cn(
          DISAGREE_BUTTON_CLASS_NAME,
          VOTE_BUTTON_CLASS_NAME,
        )}
      >
        {t("disagreeLabel")}
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={onPass}
        className={cn(PASS_BUTTON_CLASS_NAME, VOTE_BUTTON_CLASS_NAME)}
      >
        <span className="secondary-text-strong">{t("passLabel")}</span>
      </Button>
      <ChargeableAgreeButton
        onAgree={onAgree}
        onSuperAgree={onSuperAgree}
      />
    </div>
  );
}

interface ChargeableAgreeButtonProps {
  onAgree: () => void;
  onSuperAgree: () => void;
}

function ChargeableAgreeButton({
  onAgree,
  onSuperAgree,
}: ChargeableAgreeButtonProps) {
  const { t } = useTranslation(["statementCard"]);
  const { superAgreeClipPath, handlers } = useSuperAgreeButton({
    onAgree,
    onSuperAgree,
  });

  return (
    <div className="relative">
      <Button
        type="button"
        className={cn(
          AGREE_BUTTON_CLASS_NAME,
          VOTE_BUTTON_CLASS_NAME,
          CHARGEABLE_BUTTON_CLASS_NAME,
        )}
        {...handlers}
      >
        {t("agreeLabel")}
        <motion.span
          aria-hidden
          className={SUPER_CHIP_CLASS_NAME}
          style={{ clipPath: superAgreeClipPath }}
        >
          <Star className="fill-current" />
          {t("superLabel")}
        </motion.span>
      </Button>
      <span className={HOLD_HINT_CLASS_NAME}>
        {t("holdForSuperText")}
      </span>
    </div>
  );
}
