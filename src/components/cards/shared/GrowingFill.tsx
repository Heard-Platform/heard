import { motion } from "motion/react";

const GROW_DURATION_SECONDS = 0.6;
const MINIMUM_VISIBLE_PERCENT = 2;

interface GrowingFillProps {
  sharePercent: number;
  className: string;
}

export function GrowingFill({
  sharePercent,
  className,
}: GrowingFillProps) {
  const visiblePercent = Math.max(
    sharePercent,
    MINIMUM_VISIBLE_PERCENT,
  );
  return (
    <motion.span
      aria-hidden
      className={`absolute inset-y-0 left-0 ${className}`}
      initial={{ width: 0 }}
      animate={{ width: `${visiblePercent}%` }}
      transition={{
        duration: GROW_DURATION_SECONDS,
        ease: "easeOut",
      }}
    />
  );
}

export const GROW_TRANSITION = {
  duration: GROW_DURATION_SECONDS,
  ease: "easeOut",
} as const;
