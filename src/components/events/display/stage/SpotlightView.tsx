import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { EventCard } from "../../../../types";
import { PostCard } from "../../../cards/PostCard";

const VIEW_CLASS_NAME = "relative min-h-0 flex-1 overflow-y-auto";
const CORNER_CLASS_NAME =
  "absolute top-[1cqw] right-[7cqw] z-10 flex items-center";

interface SpotlightViewProps {
  card: EventCard;
  corner: ReactNode;
}

export function SpotlightView({ card, corner }: SpotlightViewProps) {
  return (
    <div className={VIEW_CLASS_NAME}>
      <motion.div
        key={card.id}
        className="h-full"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <PostCard mode="display-spotlight" card={card} />
      </motion.div>
      <div className={CORNER_CLASS_NAME}>{corner}</div>
    </div>
  );
}
