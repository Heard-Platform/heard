import type {
  EventPickerCard,
  EventRankerCard,
  EventRankerOption,
  EventSliderCard,
  EventStatementVoteCounts,
} from "../types";

export interface StatementVoteShares {
  agreePercent: number;
  disagreePercent: number;
  passPercent: number;
  voteCount: number;
}

export const getStatementVoteShares = (
  voteCounts: EventStatementVoteCounts,
): StatementVoteShares => {
  const voteCount =
    voteCounts.agree + voteCounts.disagree + voteCounts.pass;
  return {
    agreePercent: toPercent(voteCounts.agree, voteCount),
    disagreePercent: toPercent(voteCounts.disagree, voteCount),
    passPercent: toPercent(voteCounts.pass, voteCount),
    voteCount,
  };
};

export interface PickerOptionShare {
  id: string;
  label: string;
  pickPercent: number;
  isLeading: boolean;
}

export const getPickerOptionShares = (
  card: EventPickerCard,
): PickerOptionShare[] => {
  const highestPickCount = Math.max(
    ...card.options.map((option) => option.pickCount),
  );
  return card.options.map((option) => ({
    id: option.id,
    label: option.label,
    pickPercent: toPercent(option.pickCount, card.responderCount),
    isLeading:
      option.pickCount > 0 && option.pickCount === highestPickCount,
  }));
};

export interface RankerStanding {
  id: string;
  label: string;
  averagePosition: number;
  scorePercent: number;
}

export const getRankerStandings = (
  card: EventRankerCard,
): RankerStanding[] => {
  const optionCount = card.options.length;
  const highestPossibleScore =
    card.responderCount * (optionCount - 1);
  const standings = card.options.map((option) => ({
    id: option.id,
    label: option.label,
    averagePosition: getAveragePosition(option),
    scorePercent: toPercent(
      getPositionScore(option, optionCount),
      highestPossibleScore,
    ),
  }));
  return standings.sort(compareAveragePositions);
};

const compareAveragePositions = (
  first: RankerStanding,
  second: RankerStanding,
): number => {
  if (first.averagePosition === second.averagePosition) return 0;
  return first.averagePosition - second.averagePosition;
};

const getAveragePosition = (option: EventRankerOption): number => {
  const rankingCount = sum(option.rankCounts);
  if (rankingCount === 0) return Number.POSITIVE_INFINITY;
  const positionTotal = option.rankCounts.reduce(
    (total, count, positionIndex) =>
      total + count * (positionIndex + 1),
    0,
  );
  return positionTotal / rankingCount;
};

const getPositionScore = (
  option: EventRankerOption,
  optionCount: number,
): number =>
  option.rankCounts.reduce(
    (total, count, positionIndex) =>
      total + count * (optionCount - 1 - positionIndex),
    0,
  );

export interface SliderSummary {
  answerCount: number;
  averageValue: number;
  highestCount: number;
}

export const getSliderSummary = (
  card: EventSliderCard,
): SliderSummary => {
  const answerCount = sum(card.answerCountsByValue);
  const valueTotal = card.answerCountsByValue.reduce(
    (total, count, value) => total + count * value,
    0,
  );
  return {
    answerCount,
    averageValue: answerCount === 0 ? 0 : valueTotal / answerCount,
    highestCount: Math.max(...card.answerCountsByValue),
  };
};

export const SLIDER_VALUES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const formatAnsweredCount = (answerCount: number): string =>
  `${answerCount} answered`;

export const describePickerResponders = (
  card: EventPickerCard,
): string => {
  const answeredCount = formatAnsweredCount(card.responderCount);
  if (card.selection === "one") return answeredCount;
  if (card.maximumPicks === undefined) {
    return `${answeredCount} · pick any`;
  }
  return `${answeredCount} · up to ${card.maximumPicks} each`;
};

export const describeRankerResponders = (
  card: EventRankerCard,
): string =>
  `${formatAnsweredCount(card.responderCount)} · by average place`;

export const describeSliderRoomAnswers = (
  summary: SliderSummary,
): string => {
  const roundedAverage = formatSliderAverage(summary);
  const answeredCount = formatAnsweredCount(summary.answerCount);
  return `room average ${roundedAverage} · ${answeredCount}`;
};

export const formatSliderAverage = (summary: SliderSummary): string =>
  summary.averageValue.toFixed(1);

export const describeStatementResponders = (
  voteCounts: EventStatementVoteCounts,
): string =>
  formatAnsweredCount(getStatementVoteShares(voteCounts).voteCount);

export const describePickerYourPicks = (
  card: EventPickerCard,
  yourPickedOptionIds?: string[],
): string | undefined => {
  if (!yourPickedOptionIds) return undefined;
  const pickedOptions = card.options.filter((option) =>
    yourPickedOptionIds.includes(option.id),
  );
  if (pickedOptions.length === 0) return undefined;
  if (pickedOptions.length === 1) {
    return `You picked ${pickedOptions[0].label}`;
  }
  return `You picked ${pickedOptions.length}`;
};

const toPercent = (part: number, whole: number): number =>
  whole === 0 ? 0 : Math.round((part / whole) * 100);

const sum = (numbers: number[]): number =>
  numbers.reduce((total, value) => total + value, 0);
