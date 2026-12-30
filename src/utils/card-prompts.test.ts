import _ from "lodash";
import { describe, expect, it } from "vitest";
import enCardDeckCreation from "../i18n/locales/en/cardDeckCreation.json";
import esCardDeckCreation from "../i18n/locales/es/cardDeckCreation.json";
import {
  HELPER_PROMPTS,
  OPENER_KEYS,
  getHelperPrompt,
  getOpenerChipLabel,
  pickOpenerKeysByPrompt,
  setCardTextAt,
  startCardWithOpener,
} from "./card-prompts";

describe("getHelperPrompt", () => {
  it("gives the first three cards a prompt each, in order", () => {
    expect(getHelperPrompt(0)).toBe("answer");
    expect(getHelperPrompt(1)).toBe("disagree");
    expect(getHelperPrompt(2)).toBe("unsaid");
  });

  it("has no prompt after the third card", () => {
    expect(getHelperPrompt(3)).toBeNull();
  });
});

describe("pickOpenerKeysByPrompt", () => {
  it("picks three different openers for every prompt", () => {
    const openerKeysByPrompt = pickOpenerKeysByPrompt();
    HELPER_PROMPTS.forEach((prompt) => {
      const openerKeys = openerKeysByPrompt[prompt];
      expect(_.uniq(openerKeys)).toHaveLength(3);
      expect(_.difference(openerKeys, OPENER_KEYS)).toEqual([]);
    });
  });
});

describe("opener banks", () => {
  it.each([
    ["English", enCardDeckCreation],
    ["Spanish", esCardDeckCreation],
  ])("has ten different openers per prompt in %s", (_name, strings) => {
    HELPER_PROMPTS.forEach((prompt) => {
      const openers = OPENER_KEYS.map(
        (openerKey) => strings.openers[prompt][openerKey],
      );
      expect(_.uniq(_.compact(openers))).toHaveLength(10);
      expect(openers.filter((opener) => /[…\s]$/.test(opener))).toEqual(
        [],
      );
    });
  });
});

describe("getOpenerChipLabel", () => {
  it("adds an ellipsis", () => {
    expect(getOpenerChipLabel("We should")).toBe("We should…");
  });

  it("swaps an ending comma for the ellipsis", () => {
    expect(getOpenerChipLabel("Honestly,")).toBe("Honestly…");
  });

  it("keeps a comma in the middle", () => {
    expect(getOpenerChipLabel("Unpopular, but")).toBe(
      "Unpopular, but…",
    );
  });
});

describe("startCardWithOpener", () => {
  it("keeps the comma and leaves a space to type after", () => {
    expect(startCardWithOpener("Honestly,")).toBe("Honestly, ");
  });
});

describe("setCardTextAt", () => {
  it("adds a new card at the end", () => {
    expect(setCardTextAt(["One"], 1, "Two")).toEqual(["One", "Two"]);
  });

  it("replaces a card without touching the original list", () => {
    const cardTexts = ["One", "Two"];
    expect(setCardTextAt(cardTexts, 0, "New")).toEqual([
      "New",
      "Two",
    ]);
    expect(cardTexts).toEqual(["One", "Two"]);
  });
});
