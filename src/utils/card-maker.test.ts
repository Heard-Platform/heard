import { describe, expect, it } from "vitest";
import {
  buildNewEventCard,
  createMakerOption,
  createEmptyCardDraft,
  getCardDraftProblemMessageKey,
  findCardDraftProblem,
  type CardDraft,
} from "./card-maker";

const DEFAULT_SLIDER_LABELS = { lowLabel: "Least", highLabel: "Most" };

const draftOf = (overrides: Partial<CardDraft>): CardDraft => ({
  ...createEmptyCardDraft(DEFAULT_SLIDER_LABELS),
  ...overrides,
});

const optionsOf = (labels: string[]) =>
  labels.map((label) => createMakerOption(label));

describe("createEmptyCardDraft", () => {
  it("starts as a statement with two empty options and the given slider labels", () => {
    const draft = createEmptyCardDraft(DEFAULT_SLIDER_LABELS);
    expect(draft.type).toBe("statement");
    expect(draft.options).toHaveLength(2);
    expect(draft.lowLabel).toBe("Least");
    expect(draft.highLabel).toBe("Most");
  });
});

describe("findCardDraftProblem", () => {
  it("needs a question before anything else", () => {
    expect(findCardDraftProblem(draftOf({ text: "   " }))).toBe(
      "missing-question",
    );
  });

  it("catches a long statement switched to a shorter card type", () => {
    const longQuestion = "a".repeat(141);
    expect(
      findCardDraftProblem(draftOf({ text: longQuestion })),
    ).toBeNull();
    expect(
      findCardDraftProblem(
        draftOf({ type: "slider", text: longQuestion }),
      ),
    ).toBe("question-too-long");
  });

  it("accepts a statement with text", () => {
    expect(
      findCardDraftProblem(draftOf({ text: "Transit should be free." })),
    ).toBeNull();
  });

  it("needs two filled options on pickers and rankers", () => {
    const options = optionsOf(["Housing", "  "]);
    expect(
      findCardDraftProblem(
        draftOf({ type: "picker", text: "Pick one", options }),
      ),
    ).toBe("too-few-options");
    expect(
      findCardDraftProblem(
        draftOf({ type: "ranker", text: "Rank these", options }),
      ),
    ).toBe("too-few-options");
  });

  it("ignores options on statements and sliders", () => {
    expect(
      findCardDraftProblem(
        draftOf({ type: "slider", text: "How hopeful?", options: [] }),
      ),
    ).toBeNull();
  });

  it("needs both slider labels", () => {
    expect(
      findCardDraftProblem(
        draftOf({ type: "slider", text: "How hopeful?", highLabel: " " }),
      ),
    ).toBe("missing-slider-label");
  });
});

describe("getCardDraftProblemMessageKey", () => {
  it("only explains problems the person can't see on their own", () => {
    expect(
      getCardDraftProblemMessageKey("missing-question"),
    ).toBeNull();
    expect(getCardDraftProblemMessageKey(null)).toBeNull();
    expect(getCardDraftProblemMessageKey("question-too-long")).toBe(
      "questionTooLong",
    );
    expect(getCardDraftProblemMessageKey("too-few-options")).toBe(
      "tooFewOptions",
    );
    expect(
      getCardDraftProblemMessageKey("missing-slider-label"),
    ).toBe("missingSliderLabel");
  });
});

describe("buildNewEventCard", () => {
  it("trims a statement", () => {
    expect(
      buildNewEventCard(draftOf({ text: "  Transit should be free. " })),
    ).toEqual({ type: "statement", text: "Transit should be free." });
  });

  it("keeps picker settings and drops empty options in their order", () => {
    const draft = draftOf({
      type: "picker",
      text: "What first?",
      selection: "any",
      layout: "cloud",
      options: optionsOf([" Housing ", "", "Transit"]),
    });
    expect(buildNewEventCard(draft)).toEqual({
      type: "picker",
      text: "What first?",
      selection: "any",
      layout: "cloud",
      optionLabels: ["Housing", "Transit"],
    });
  });

  it("builds a ranker from its options", () => {
    const draft = draftOf({
      type: "ranker",
      text: "Rank these",
      options: optionsOf(["Rent", "Groceries"]),
    });
    expect(buildNewEventCard(draft)).toEqual({
      type: "ranker",
      text: "Rank these",
      optionLabels: ["Rent", "Groceries"],
    });
  });

  it("trims slider labels", () => {
    const draft = draftOf({
      type: "slider",
      text: "How hopeful?",
      lowLabel: " Not at all ",
      highLabel: "Very ",
    });
    expect(buildNewEventCard(draft)).toEqual({
      type: "slider",
      text: "How hopeful?",
      lowLabel: "Not at all",
      highLabel: "Very",
    });
  });
});
