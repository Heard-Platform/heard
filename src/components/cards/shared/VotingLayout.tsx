import type { ReactNode } from "react";
import { CardFace } from "./CardFace";
import type { EventCard } from "../../../types";

interface VotingLayoutProps {
  card: EventCard;
  cardsBehindCount: number;
  actions: ReactNode;
  children?: ReactNode;
}

export function VotingLayout({
  card,
  cardsBehindCount,
  actions,
  children,
}: VotingLayoutProps) {
  return (
    <div className="flex h-full flex-col gap-3.5">
      <div className="relative min-h-0 flex-1">
        {cardsBehindCount >= 2 && (
          <div className="card-stack-far-bg absolute inset-x-4 top-3.5 -bottom-2 rounded-3xl" />
        )}
        {cardsBehindCount >= 1 && (
          <div className="card-stack-near-bg absolute inset-x-2 top-[7px] -bottom-1 rounded-3xl" />
        )}
        <div className="absolute inset-0">
          <CardFace card={card} mode="voting">
            {children}
          </CardFace>
        </div>
      </div>
      <div className="min-h-14">{actions}</div>
    </div>
  );
}

interface LockInButtonProps {
  label: string;
  isDisabled: boolean;
  onLockIn: () => void;
}

export function LockInButton({
  label,
  isDisabled,
  onLockIn,
}: LockInButtonProps) {
  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={onLockIn}
      className="card-primary-bg normal-text h-14 w-full cursor-pointer rounded-2xl text-base font-bold disabled:cursor-default disabled:opacity-40"
    >
      {label}
    </button>
  );
}

interface ActionHintProps {
  children: ReactNode;
}

export function ActionHint({ children }: ActionHintProps) {
  return (
    <p className="secondary-text-strong flex h-14 items-center justify-center text-sm font-semibold">
      {children}
    </p>
  );
}
