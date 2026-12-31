import _ from "lodash";
import type { SimpleVoteType } from "../types";
import { VOTE_REVEAL_SIDES } from "./vote-reveal";

export const ANIMAL_WIDTH_PERCENT = 12;
export const MAX_CROWD_WIDTH_PERCENT = 45;
const CARD_WIDTH_PERCENT = 100;
const MAX_ANIMAL_SPACING_PERCENT = 4;

export type VoteCountsBySide = Record<SimpleVoteType, number>;

export interface VoteRevealLayout {
  animalSpacingPercent: number;
  firstAnimalCenterPercents: Record<SimpleVoteType, number>;
}

const countAnimalGaps = (animalCount: number): number =>
  Math.max(0, animalCount - 1);

const calcAnimalSpacingPercent = (
  voteCounts: VoteCountsBySide,
): number => {
  const crowdSizes = VOTE_REVEAL_SIDES.map(
    (side) => voteCounts[side],
  ).filter((crowdSize) => crowdSize > 0);
  const gapCounts = crowdSizes.map(countAnimalGaps);
  const largestGapCount = Math.max(0, ...gapCounts);

  if (largestGapCount === 0) {
    return MAX_ANIMAL_SPACING_PERCENT;
  } else {
    const spacingToFitLargestCrowdPercent =
      (MAX_CROWD_WIDTH_PERCENT - ANIMAL_WIDTH_PERCENT) /
      largestGapCount;
    const spacingToFitAllCrowdsPercent =
      (CARD_WIDTH_PERCENT -
        crowdSizes.length * ANIMAL_WIDTH_PERCENT) /
      _.sum(gapCounts);
    return Math.min(
      MAX_ANIMAL_SPACING_PERCENT,
      spacingToFitLargestCrowdPercent,
      spacingToFitAllCrowdsPercent,
    );
  }
};

const calcCrowdWidthPercent = (
  animalCount: number,
  animalSpacingPercent: number,
): number =>
  animalCount === 0
    ? 0
    : ANIMAL_WIDTH_PERCENT +
      countAnimalGaps(animalCount) * animalSpacingPercent;

export const calcVoteRevealLayout = (
  voteCounts: VoteCountsBySide,
): VoteRevealLayout => {
  const animalSpacingPercent = calcAnimalSpacingPercent(voteCounts);
  const disagreeWidthPercent = calcCrowdWidthPercent(
    voteCounts.disagree,
    animalSpacingPercent,
  );
  const passWidthPercent = calcCrowdWidthPercent(
    voteCounts.pass,
    animalSpacingPercent,
  );
  const agreeWidthPercent = calcCrowdWidthPercent(
    voteCounts.agree,
    animalSpacingPercent,
  );

  const agreeLeftEdgePercent = CARD_WIDTH_PERCENT - agreeWidthPercent;
  const centeredPassLeftEdgePercent =
    (CARD_WIDTH_PERCENT - passWidthPercent) / 2;
  const passLeftEdgePercent = _.clamp(
    centeredPassLeftEdgePercent,
    disagreeWidthPercent,
    agreeLeftEdgePercent - passWidthPercent,
  );

  const animalHalfWidthPercent = ANIMAL_WIDTH_PERCENT / 2;
  return {
    animalSpacingPercent,
    firstAnimalCenterPercents: {
      disagree: animalHalfWidthPercent,
      pass: passLeftEdgePercent + animalHalfWidthPercent,
      agree: agreeLeftEdgePercent + animalHalfWidthPercent,
    },
  };
};
