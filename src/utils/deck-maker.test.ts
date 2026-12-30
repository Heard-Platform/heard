import { describe, expect, it } from "vitest";
import {
  getPositionAfterCard,
  getPositionAt,
  getPreviousPosition,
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
});

describe("getPositionAfterCard", () => {
  it("goes to the next prompt", () => {
    expect(getPositionAfterCard(0)).toEqual({
      step: "add-cards",
      cardIndex: 1,
    });
  });

  it("has nowhere to go after the last prompt", () => {
    expect(getPositionAfterCard(2)).toBeNull();
  });
});
