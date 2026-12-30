import { describe, expect, it } from "vitest";
import {
  getPositionAfterCard,
  getPositionAfterTopic,
  getPositionAt,
  getPreviousPosition,
  getProgressStepNumber,
} from "./deck-maker";

describe("getPreviousPosition", () => {
  it("has nowhere to go from the topic", () => {
    expect(
      getPreviousPosition(getPositionAt("topic")),
    ).toBeNull();
  });

  it("steps back one prompt at a time, then to the topic", () => {
    expect(
      getPreviousPosition({ step: "add-cards", cardIndex: 1 }),
    ).toEqual(getPositionAt("add-cards"));
    expect(
      getPreviousPosition(getPositionAt("add-cards")),
    ).toEqual(getPositionAt("topic"));
  });

  it("goes from the review to the topic, not the prompts", () => {
    expect(
      getPreviousPosition(getPositionAt("review-cards")),
    ).toEqual(getPositionAt("topic"));
  });

  it("goes from the preview to the review", () => {
    expect(getPreviousPosition(getPositionAt("preview"))).toEqual(
      getPositionAt("review-cards"),
    );
  });
});

describe("getPositionAfterTopic", () => {
  it("starts the prompts the first time", () => {
    expect(getPositionAfterTopic(false)).toEqual(
      getPositionAt("add-cards"),
    );
  });

  it("skips the prompts once the review has been reached", () => {
    expect(getPositionAfterTopic(true)).toEqual(
      getPositionAt("review-cards"),
    );
  });
});

describe("getPositionAfterCard", () => {
  it("goes to the next prompt", () => {
    expect(getPositionAfterCard(0)).toEqual({
      step: "add-cards",
      cardIndex: 1,
    });
  });

  it("goes to the review after the last prompt", () => {
    expect(getPositionAfterCard(2)).toEqual(
      getPositionAt("review-cards"),
    );
  });
});

describe("getProgressStepNumber", () => {
  it("counts adding and reviewing cards as one progress step", () => {
    expect(getProgressStepNumber("topic")).toBe(1);
    expect(getProgressStepNumber("add-cards")).toBe(2);
    expect(getProgressStepNumber("review-cards")).toBe(2);
    expect(getProgressStepNumber("preview")).toBe(3);
  });
});
