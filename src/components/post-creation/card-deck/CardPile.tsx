import type { ReactNode } from "react";
import "../../cards/shared/cards.css";

const PILE_EDGE_CLASS_NAME =
  "card-option-border absolute h-6 rounded-t-[18px] border";
const TOP_CARD_CLASS_NAME =
  "normal-bg card-option-border relative flex flex-col gap-1 rounded-[18px] border px-4 pt-3 pb-2.5";

interface CardPileProps {
  cardsBehindCount: number;
  children: ReactNode;
}

export function CardPile({
  cardsBehindCount,
  children,
}: CardPileProps) {
  return (
    <div className="relative shrink-0 pt-2">
      {cardsBehindCount > 1 && (
        <div
          aria-hidden="true"
          className={`${PILE_EDGE_CLASS_NAME} card-stack-far-bg inset-x-4 top-0`}
        />
      )}
      {cardsBehindCount > 0 && (
        <div
          aria-hidden="true"
          className={`${PILE_EDGE_CLASS_NAME} card-stack-near-bg inset-x-2 top-1`}
        />
      )}
      <div className={TOP_CARD_CLASS_NAME}>{children}</div>
    </div>
  );
}
