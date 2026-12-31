import _ from "lodash";
import { describe, expect, it } from "vitest";
import type { SimpleVoteType } from "../types";
import { VOTE_REVEAL_SIDES } from "./vote-reveal";
import {
  ANIMAL_WIDTH_PERCENT,
  MAX_CROWD_WIDTH_PERCENT,
  calcVoteRevealLayout,
  type VoteCountsBySide,
} from "./vote-reveal-layout";

const MAX_ANIMAL_COUNT = 20;
const ROUNDING_TOLERANCE_PERCENT = 1e-9;

interface CrowdEdges {
  leftPercent: number;
  rightPercent: number;
  widthPercent: number;
}

const calcCrowdEdges = (
  voteCounts: VoteCountsBySide,
  side: SimpleVoteType,
): CrowdEdges => {
  const { animalSpacingPercent, firstAnimalCenterPercents } =
    calcVoteRevealLayout(voteCounts);
  const leftPercent =
    firstAnimalCenterPercents[side] - ANIMAL_WIDTH_PERCENT / 2;
  const widthPercent =
    ANIMAL_WIDTH_PERCENT +
    (voteCounts[side] - 1) * animalSpacingPercent;
  return {
    leftPercent,
    rightPercent: leftPercent + widthPercent,
    widthPercent,
  };
};

const buildEverySplit = (): VoteCountsBySide[] =>
  _.range(1, MAX_ANIMAL_COUNT + 1).flatMap((animalCount) =>
    _.range(0, animalCount + 1).flatMap((disagree) =>
      _.range(0, animalCount - disagree + 1).map((pass) => ({
        disagree,
        pass,
        agree: animalCount - disagree - pass,
      })),
    ),
  );

const sidesWithAnimals = (voteCounts: VoteCountsBySide) =>
  VOTE_REVEAL_SIDES.filter((side) => voteCounts[side] > 0);

describe("calcVoteRevealLayout", () => {
  it("draws 13 vs 7 as a big crowd and a small one", () => {
    const voteCounts = { disagree: 7, pass: 0, agree: 13 };
    const disagree = calcCrowdEdges(voteCounts, "disagree");
    const agree = calcCrowdEdges(voteCounts, "agree");

    expect(agree.widthPercent).toBeCloseTo(45);
    expect(agree.rightPercent).toBeCloseTo(100);
    expect(disagree.widthPercent).toBeCloseTo(28.5);
    expect(disagree.leftPercent).toBeCloseTo(0);
    expect(
      agree.leftPercent - disagree.rightPercent,
    ).toBeCloseTo(26.5);
  });

  it("gives equal sides equal widths", () => {
    const voteCounts = { disagree: 10, pass: 0, agree: 10 };
    const disagree = calcCrowdEdges(voteCounts, "disagree");
    const agree = calcCrowdEdges(voteCounts, "agree");

    expect(disagree.leftPercent).toBeCloseTo(0);
    expect(disagree.rightPercent).toBeCloseTo(45);
    expect(agree.leftPercent).toBeCloseTo(55);
    expect(agree.rightPercent).toBeCloseTo(100);
  });

  it("keeps small crowds huddled at the edges", () => {
    const voteCounts = { disagree: 1, pass: 0, agree: 2 };
    const disagree = calcCrowdEdges(voteCounts, "disagree");
    const agree = calcCrowdEdges(voteCounts, "agree");

    expect(disagree.leftPercent).toBeCloseTo(0);
    expect(disagree.widthPercent).toBeCloseTo(12);
    expect(agree.rightPercent).toBeCloseTo(100);
    expect(agree.widthPercent).toBeCloseTo(16);
  });

  it("stands a lone animal from each side in its own spot", () => {
    const voteCounts = { disagree: 1, pass: 1, agree: 1 };

    expect(
      calcVoteRevealLayout(voteCounts).firstAnimalCenterPercents,
    ).toEqual({ disagree: 6, pass: 50, agree: 94 });
  });

  it("centers pass when there is room", () => {
    const pass = calcCrowdEdges(
      { disagree: 6, pass: 3, agree: 0 },
      "pass",
    );

    expect((pass.leftPercent + pass.rightPercent) / 2).toBeCloseTo(
      50,
    );
  });

  it("pushes pass only as far as a wide neighbor needs", () => {
    const passBesideDisagree = { disagree: 10, pass: 10, agree: 0 };
    const passBesideAgree = { disagree: 0, pass: 10, agree: 10 };

    expect(
      calcCrowdEdges(passBesideDisagree, "pass").leftPercent,
    ).toBeCloseTo(
      calcCrowdEdges(passBesideDisagree, "disagree").rightPercent,
    );
    expect(
      calcCrowdEdges(passBesideAgree, "pass").rightPercent,
    ).toBeCloseTo(
      calcCrowdEdges(passBesideAgree, "agree").leftPercent,
    );
  });

  it("squeezes three nearly even crowds to fit the card", () => {
    const voteCounts = { disagree: 7, pass: 5, agree: 8 };
    const pass = calcCrowdEdges(voteCounts, "pass");

    expect(pass.leftPercent).toBeCloseTo(
      calcCrowdEdges(voteCounts, "disagree").rightPercent,
    );
    expect(pass.rightPercent).toBeCloseTo(
      calcCrowdEdges(voteCounts, "agree").leftPercent,
    );
  });

  describe("every split of 1 to 20 animals", () => {
    const everySplit = buildEverySplit();

    it("never overlaps crowds or leaves the card", () => {
      for (const voteCounts of everySplit) {
        let previousRightPercent = 0;
        for (const side of sidesWithAnimals(voteCounts)) {
          const crowd = calcCrowdEdges(voteCounts, side);
          expect(
            crowd.leftPercent,
            JSON.stringify(voteCounts),
          ).toBeGreaterThanOrEqual(
            previousRightPercent - ROUNDING_TOLERANCE_PERCENT,
          );
          previousRightPercent = crowd.rightPercent;
        }
        expect(
          previousRightPercent,
          JSON.stringify(voteCounts),
        ).toBeLessThanOrEqual(100 + ROUNDING_TOLERANCE_PERCENT);
      }
    });

    it("never draws a crowd wider than the maximum", () => {
      for (const voteCounts of everySplit) {
        for (const side of sidesWithAnimals(voteCounts)) {
          expect(
            calcCrowdEdges(voteCounts, side).widthPercent,
            JSON.stringify(voteCounts),
          ).toBeLessThanOrEqual(
            MAX_CROWD_WIDTH_PERCENT + ROUNDING_TOLERANCE_PERCENT,
          );
        }
      }
    });

    it("always draws a bigger crowd wider than a smaller one", () => {
      for (const voteCounts of everySplit) {
        const sides = sidesWithAnimals(voteCounts);
        for (const biggerSide of sides) {
          const smallerSides = sides.filter(
            (side) => voteCounts[side] < voteCounts[biggerSide],
          );
          for (const smallerSide of smallerSides) {
            expect(
              calcCrowdEdges(voteCounts, biggerSide).widthPercent,
              JSON.stringify(voteCounts),
            ).toBeGreaterThan(
              calcCrowdEdges(voteCounts, smallerSide).widthPercent,
            );
          }
        }
      }
    });
  });
});
