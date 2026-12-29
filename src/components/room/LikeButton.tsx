import { Heart } from "lucide-react";
import { motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { useFirstLikeCelebration } from "../../hooks/useFirstLikeCelebration";
import { ConfettiBurst } from "../ConfettiBurst";
import { TalkBubble } from "../TalkBubble";
import { Button } from "../ui/button";
import { cn } from "../ui/utils";
import { RollingNumber } from "../widgets/RollingNumber";

interface LikeButtonProps {
  isLiked: boolean;
  likeCount: number;
  onToggle: () => void;
}

const MotionHeart = motion.create(Heart);

const RESTING_SCALE = 1;
const POP_SCALES = [RESTING_SCALE, 1.35, RESTING_SCALE];
const POP_DURATION_SECONDS = 0.25;

export function LikeButton({
  isLiked,
  likeCount,
  onToggle,
}: LikeButtonProps) {
  const { t } = useTranslation(["postControls"]);
  const { isCelebrating, celebrate } = useFirstLikeCelebration();
  const isFirstLikeShown = isCelebrating && isLiked;

  const buttonClass = cn(
    "heard-pill hover:bg-secondary/60",
    isLiked && "liked-text",
  );
  const iconClass = cn("w-4 h-4", isLiked && "fill-current");

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const isFirstLike = !isLiked && likeCount === 0;
    if (isFirstLike) celebrate();
    onToggle();
  };

  return (
    <div className="relative inline-flex shrink-0">
      <div className="pointer-events-none">
        {isFirstLikeShown && <ConfettiBurst />}
        <TalkBubble
          text={t("firstLike")}
          isVisible={isFirstLikeShown}
          color="liked-text"
          borderColor="liked-border"
        />
      </div>
      <Button
        variant="secondary"
        className={buttonClass}
        aria-label={t("like", {
          likeCount: likeCount.toLocaleString(),
        })}
        aria-pressed={isLiked}
        onClick={handleClick}
      >
        <MotionHeart
          className={iconClass}
          initial={false}
          animate={{ scale: isLiked ? POP_SCALES : RESTING_SCALE }}
          transition={{ duration: POP_DURATION_SECONDS }}
        />
        {likeCount > 0 && (
          <span>
            <RollingNumber value={likeCount} />
          </span>
        )}
      </Button>
    </div>
  );
}
