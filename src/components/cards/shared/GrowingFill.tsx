import { motion } from "motion/react";

const GROW_DURATION_SECONDS = 0.6;
const MINIMUM_VISIBLE_PERCENT = 2;

type GrowingFillEdge = "left" | "right";

const EDGE_CLASS_NAMES: Record<GrowingFillEdge, string> = {
  left: "left-0",
  right: "right-0",
};

interface GrowingFillProps {
  sharePercent: number;
  edge: GrowingFillEdge;
  className: string;
}

export function GrowingFill({
  sharePercent,
  edge,
  className,
}: GrowingFillProps) {
  const visiblePercent =
    sharePercent === 0
      ? 0
      : Math.max(sharePercent, MINIMUM_VISIBLE_PERCENT);
  return (
    <motion.span
      aria-hidden
      className={`absolute inset-y-0 ${EDGE_CLASS_NAMES[edge]} ${className}`}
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
