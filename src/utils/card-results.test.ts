import { describe, expect, it } from "vitest";
import type {
  EventPickerCard,
  EventPickerOption,
  EventRankerCard,
  EventRankerOption,
  EventSliderCard,
} from "../types";
import {
  countOpinionatedCardVotes,
  getPickerOptionResults,
  getRankerStandings,
  getSliderSummary,
  getStatementVoteShares,
} from "./card-results";

const pickerCard = (
  options: EventPickerOption[],
  responderCount: number,
): EventPickerCard => ({
  type: "picker",
  id: "picker",
  text: "Pick",
  author: { kind: "host" },
  selection: "any",
  layout: "list",
  options,
  responderCount,
});

const rankerCard = (
  options: EventRankerOption[],
  responderCount: number,
): EventRankerCard => ({
  type: "ranker",
  id: "ranker",
  text: "Rank",
  author: { kind: "host" },
  options,
  responderCount,
});

const sliderCard = (
  answerCountsByValue: number[],
): EventSliderCard => ({
  type: "slider",
  id: "slider",
  text: "Slide",
  author: { kind: "host" },
  lowLabel: "Low",
  highLabel: "High",
  answerCountsByValue,
});

describe("getStatementVoteShares", () => {
  it("turns vote counts into rounded percents of all votes", () => {
    expect(
      getStatementVoteShares({
        agree: 31,
        disagree: 6,
        pass: 10,
        superAgree: 0,
      }),
    ).toEqual({
      agreePercent: 66,
      disagreePercent: 13,
      passPercent: 21,
      voteCount: 47,
    });
  });

  it("returns zero percents when nobody has voted", () => {
    expect(
      getStatementVoteShares({
        agree: 0,
        disagree: 0,
        pass: 0,
        superAgree: 0,
      }),
    ).toEqual({
      agreePercent: 0,
      disagreePercent: 0,
      passPercent: 0,
      voteCount: 0,
    });
  });
});

describe("getPickerOptionResults", () => {
  it("measures each option against responders, not total picks", () => {
    const card = pickerCard(
      [
        { id: "a", label: "A", pickCount: 3 },
        { id: "b", label: "B", pickCount: 2 },
      ],
      4,
    );
    expect(
      getPickerOptionResults(card).map(
        (optionResult) => optionResult.pickPercent,
      ),
    ).toEqual([75, 50]);
  });

  it("marks every option tied for the most picks as leading", () => {
    const card = pickerCard(
      [
        { id: "a", label: "A", pickCount: 2 },
        { id: "b", label: "B", pickCount: 2 },
        { id: "c", label: "C", pickCount: 1 },
      ],
      5,
    );
    expect(
      getPickerOptionResults(card).map(
        (optionResult) => optionResult.isLeading,
      ),
    ).toEqual([true, true, false]);
  });

  it("leads with nothing when no option has been picked", () => {
    const card = pickerCard(
      [
        { id: "a", label: "A", pickCount: 0 },
        { id: "b", label: "B", pickCount: 0 },
      ],
      0,
    );
    expect(
      getPickerOptionResults(card).some(
        (optionResult) => optionResult.isLeading,
      ),
    ).toBe(false);
  });
});

describe("getRankerStandings", () => {
  it("orders options by average place, best first", () => {
    const card = rankerCard(
      [
        { id: "a", label: "A", rankCounts: [0, 1, 3] },
        { id: "b", label: "B", rankCounts: [4, 0, 0] },
        { id: "c", label: "C", rankCounts: [0, 3, 1] },
      ],
      4,
    );
    const standings = getRankerStandings(card);
    expect(standings.map((standing) => standing.id)).toEqual([
      "b",
      "c",
      "a",
    ]);
    expect(
      standings.map((standing) => standing.averagePosition),
    ).toEqual([1, 2.25, 2.75]);
  });

  it("puts options nobody has ranked yet last", () => {
    const card = rankerCard(
      [
        { id: "unranked", label: "Unranked", rankCounts: [0, 0, 0] },
        { id: "a", label: "A", rankCounts: [0, 2, 0] },
        { id: "b", label: "B", rankCounts: [2, 0, 0] },
      ],
      2,
    );
    expect(
      getRankerStandings(card).map((standing) => standing.id),
    ).toEqual(["b", "a", "unranked"]);
  });

  it("scores an option everyone put first at 100 percent", () => {
    const card = rankerCard(
      [
        { id: "a", label: "A", rankCounts: [2, 0] },
        { id: "b", label: "B", rankCounts: [0, 2] },
      ],
      2,
    );
    expect(
      getRankerStandings(card).map(
        (standing) => standing.scorePercent,
      ),
    ).toEqual([100, 0]);
  });
});

describe("getSliderSummary", () => {
  it("averages answers weighted by how many gave each value", () => {
    const summary = getSliderSummary(
      sliderCard([0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2]),
    );
    expect(summary).toEqual({
      answerCount: 4,
      averageValue: 6,
      highestCount: 2,
    });
  });

  it("averages to zero when nobody has answered", () => {
    const summary = getSliderSummary(
      sliderCard([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
    );
    expect(summary.averageValue).toBe(0);
    expect(summary.answerCount).toBe(0);
  });
});

describe("countOpinionatedCardVotes", () => {
  it("counts agrees and disagrees on a statement, not passes", () => {
    expect(
      countOpinionatedCardVotes({
        type: "statement",
        id: "statement",
        text: "Say",
        author: { kind: "host" },
        voteCounts: { agree: 3, disagree: 2, pass: 7, superAgree: 0 },
      }),
    ).toBe(5);
  });

  it("counts everyone who answered a picker or ranker", () => {
    expect(countOpinionatedCardVotes(pickerCard([], 4))).toBe(4);
    expect(countOpinionatedCardVotes(rankerCard([], 6))).toBe(6);
  });

  it("counts every slider answer", () => {
    expect(countOpinionatedCardVotes(sliderCard([1, 0, 2, 3]))).toBe(6);
  });
});
