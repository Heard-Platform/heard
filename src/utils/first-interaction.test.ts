import { describe, expect, it } from "vitest";
import { isPhysicalInteraction } from "./first-interaction";

const makeEvent = (properties: Partial<MouseEvent>) =>
  ({ isTrusted: true, ...properties }) as Event;

describe("isPhysicalInteraction", () => {
  it.each(["pointerdown", "click", "wheel", "keydown"])(
    "counts a %s",
    (type) => {
      expect(isPhysicalInteraction(makeEvent({ type }))).toBe(true);
    },
  );

  it("ignores events made by a script", () => {
    const event = makeEvent({ type: "click", isTrusted: false });
    expect(isPhysicalInteraction(event)).toBe(false);
  });

  it("counts a mouse that moved", () => {
    const event = makeEvent({
      type: "mousemove",
      movementX: 1,
      movementY: 0,
    });
    expect(isPhysicalInteraction(event)).toBe(true);
  });

  it("ignores a mouse event with no movement", () => {
    const event = makeEvent({
      type: "mousemove",
      movementX: 0,
      movementY: 0,
    });
    expect(isPhysicalInteraction(event)).toBe(false);
  });
});
