const TURN_AROUND_CHANCE = 0.5;
const LOOK_BACK_CHANCE = 0.3;
const SETTLE_STEP_PX = 3;

export type FacingDirection = 1 | -1;

export type SettleMove = "turn_around" | "look_back" | "stay_still";

export interface SettleKeyframes {
  stepsPx: number[];
  facingDirections: FacingDirection[];
}

export const SETTLE_KEYFRAME_TIMES = [0, 0.1, 0.45, 0.55, 1];

export const pickSettleMove = (randomShare: number): SettleMove => {
  if (randomShare < TURN_AROUND_CHANCE) {
    return "turn_around";
  } else if (randomShare < TURN_AROUND_CHANCE + LOOK_BACK_CHANCE) {
    return "look_back";
  } else {
    return "stay_still";
  }
};

export const calcSettleKeyframes = (
  settleMove: SettleMove,
  runDirection: FacingDirection,
): SettleKeyframes => {
  const oppositeDirection: FacingDirection =
    runDirection === 1 ? -1 : 1;
  const stepPx = oppositeDirection * SETTLE_STEP_PX;

  const keyframesByMove: Record<SettleMove, SettleKeyframes> = {
    turn_around: {
      stepsPx: [0, 0, 0, 0, 0],
      facingDirections: [
        runDirection,
        oppositeDirection,
        oppositeDirection,
        oppositeDirection,
        oppositeDirection,
      ],
    },
    look_back: {
      stepsPx: [0, 0, stepPx, stepPx, 0],
      facingDirections: [
        runDirection,
        oppositeDirection,
        oppositeDirection,
        runDirection,
        runDirection,
      ],
    },
    stay_still: {
      stepsPx: [0, 0, 0, 0, 0],
      facingDirections: [
        runDirection,
        runDirection,
        runDirection,
        runDirection,
        runDirection,
      ],
    },
  };
  return keyframesByMove[settleMove];
};
