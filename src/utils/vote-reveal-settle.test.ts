import _ from "lodash";
import { describe, expect, it } from "vitest";
import {
  SETTLE_KEYFRAME_TIMES,
  calcSettleKeyframes,
  pickSettleMove,
  type FacingDirection,
  type SettleMove,
} from "./vote-reveal-settle";

const RUN_DIRECTIONS: FacingDirection[] = [1, -1];
const SETTLE_MOVES: SettleMove[] = [
  "turn_around",
  "look_back",
  "stay_still",
];

describe("pickSettleMove", () => {
  it("turns half around and leaves some standing still", () => {
    const moveCounts = _.countBy(
      _.range(0, 100).map((step) =>
        pickSettleMove((step + 0.5) / 100),
      ),
    );

    expect(moveCounts).toEqual({
      turn_around: 50,
      look_back: 30,
      stay_still: 20,
    });
  });
});

describe("calcSettleKeyframes", () => {
  it.each(RUN_DIRECTIONS)(
    "ends each move facing the right way after running %i",
    (runDirection) => {
      const finalDirection = (settleMove: SettleMove) =>
        _.last(
          calcSettleKeyframes(settleMove, runDirection)
            .facingDirections,
        );

      expect(finalDirection("turn_around")).toBe(-runDirection);
      expect(finalDirection("look_back")).toBe(runDirection);
      expect(finalDirection("stay_still")).toBe(runDirection);
    },
  );

  it("only looks away for a look back", () => {
    expect(
      calcSettleKeyframes("look_back", 1).facingDirections,
    ).toContain(-1);
    expect(
      calcSettleKeyframes("stay_still", 1).facingDirections,
    ).not.toContain(-1);
  });

  it("only steps out of place for a look back", () => {
    const movesThatStep = SETTLE_MOVES.filter((settleMove) =>
      _.some(calcSettleKeyframes(settleMove, 1).stepsPx),
    );

    expect(movesThatStep).toEqual(["look_back"]);
  });

  it.each(SETTLE_MOVES)(
    "starts %s facing the run and ends it back in place",
    (settleMove) => {
      for (const runDirection of RUN_DIRECTIONS) {
        const { stepsPx, facingDirections } = calcSettleKeyframes(
          settleMove,
          runDirection,
        );

        expect(facingDirections[0]).toBe(runDirection);
        expect(_.last(stepsPx)).toBe(0);
        expect(stepsPx).toHaveLength(SETTLE_KEYFRAME_TIMES.length);
        expect(facingDirections).toHaveLength(
          SETTLE_KEYFRAME_TIMES.length,
        );
      }
    },
  );
});
