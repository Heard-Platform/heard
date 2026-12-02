import { useTranslation } from "react-i18next";
import { cn } from "../../ui/utils";
import "../../cards/shared/cards.css";

const TIMER_BUTTON_CLASS_NAME =
  "flex h-14 w-full cursor-pointer flex-col justify-center gap-2";
const TIMER_LABELS_CLASS_NAME =
  "secondary-text-strong flex w-full justify-between text-xs font-semibold";
const TIMER_TRACK_CLASS_NAME =
  "reveal-timer-track-bg block h-1.5 w-full overflow-hidden rounded-full";
const TIMER_FILL_CLASS_NAME = "reveal-timer-fill block h-full w-full";
const HELD_TIMER_FILL_CLASS_NAME = "reveal-timer-fill-held";

interface RevealTimerBarProps {
  nextLabel: string;
  isHeld: boolean;
  onToggleHold: () => void;
  onFinish: () => void;
}

export function RevealTimerBar({
  nextLabel,
  isHeld,
  onToggleHold,
  onFinish,
}: RevealTimerBarProps) {
  const { t } = useTranslation(["deck"]);

  return (
    <button
      type="button"
      aria-pressed={isHeld}
      onClick={onToggleHold}
      className={TIMER_BUTTON_CLASS_NAME}
    >
      <span className={TIMER_LABELS_CLASS_NAME}>
        <span>{nextLabel}</span>
        <span>{isHeld ? t("held") : t("hold")}</span>
      </span>
      <span className={TIMER_TRACK_CLASS_NAME}>
        <span
          onAnimationEnd={onFinish}
          className={cn(
            TIMER_FILL_CLASS_NAME,
            isHeld && HELD_TIMER_FILL_CLASS_NAME,
          )}
        />
      </span>
    </button>
  );
}
