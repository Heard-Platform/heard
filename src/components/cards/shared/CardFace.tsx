import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { AuthorLine } from "./AuthorLine";
import type { EventCard, EventCardMode } from "../../../types";
import "./cards.css";

interface CardFaceSizes {
  face: string;
  prompt: string;
}

const SIZES_BY_MODE: Record<EventCardMode, CardFaceSizes> = {
  voting: {
    face: "normal-bg card-shadow flex h-full flex-col gap-3 overflow-hidden rounded-3xl px-[18px] py-4",
    prompt: "text-[22px] font-bold leading-tight",
  },
  results: {
    face: "normal-bg card-shadow flex flex-col gap-2.5 rounded-[20px] px-4 py-3.5",
    prompt: "text-[17px] font-bold leading-snug",
  },
  "display-spotlight": {
    face: "grid h-full content-start gap-[2.2cqw] px-[7cqw] pt-[1cqw] pb-[8cqw]",
    prompt:
      "text-[4.2cqw] font-extrabold leading-[1.1] tracking-tight text-balance",
  },
  "display-feed": {
    face: "normal-bg card-shadow flex flex-col gap-[0.9cqw] rounded-[1.2cqw] px-[1.5cqw] py-[1.3cqw]",
    prompt: "text-[1.55cqw] font-bold leading-snug",
  },
};

interface CardFaceProps {
  card: EventCard;
  mode: EventCardMode;
  children: ReactNode;
}

export function CardFace({ card, mode, children }: CardFaceProps) {
  const sizes = SIZES_BY_MODE[mode];
  return (
    <MotionConfig reducedMotion="user">
      <article className={`dark-text ${sizes.face}`}>
        <AuthorLine author={card.author} mode={mode} />
        <p className={sizes.prompt}>{card.text}</p>
        {children}
      </article>
    </MotionConfig>
  );
}
