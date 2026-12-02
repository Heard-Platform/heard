import type { MouseEvent as ReactMouseEvent } from "react";
import { useTransform, type MotionValue } from "motion/react";
import { useSuperAgreeCharge } from "./useSuperAgreeCharge";

interface SuperAgreeButtonOptions {
  sharedChargeProgress?: MotionValue<number>;
  onAgree: () => void;
  onSuperAgree: () => void;
}

export interface SuperAgreeButtonHandlers {
  onPointerDown: () => void;
  onPointerUp: () => void;
  onPointerLeave: () => void;
  onPointerCancel: () => void;
  onClick: (event: ReactMouseEvent) => void;
  onContextMenu: (event: ReactMouseEvent) => void;
}

const isKeyboardClick = (event: ReactMouseEvent) =>
  event.detail === 0;

export function useSuperAgreeButton({
  sharedChargeProgress,
  onAgree,
  onSuperAgree,
}: SuperAgreeButtonOptions) {
  const {
    chargeProgress,
    startCharging,
    stopCharging,
    isFullyCharged,
    isPartlyCharged,
  } = useSuperAgreeCharge(sharedChargeProgress);
  const superAgreeClipPath = useTransform(
    chargeProgress,
    (progress) => `inset(0 ${100 - progress * 100}% 0 0)`,
  );

  const handlePointerDown = () => {
    startCharging(onSuperAgree);
  };

  const handlePointerUp = () => {
    const wasTap = !isFullyCharged() && !isPartlyCharged();
    stopCharging();
    if (wasTap) onAgree();
  };

  const handleClick = (event: ReactMouseEvent) => {
    if (isKeyboardClick(event)) onAgree();
  };

  const handleContextMenu = (event: ReactMouseEvent) => {
    event.preventDefault();
  };

  const handlers: SuperAgreeButtonHandlers = {
    onPointerDown: handlePointerDown,
    onPointerUp: handlePointerUp,
    onPointerLeave: stopCharging,
    onPointerCancel: stopCharging,
    onClick: handleClick,
    onContextMenu: handleContextMenu,
  };

  return { superAgreeClipPath, handlers };
}
