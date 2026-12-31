import { describe, expect, it } from "vitest";
import { buildCsv, buildCsvFilename, preventFormula } from "./csv";

describe("buildCsv", () => {
  it("puts each row on its own line", () => {
    const csv = buildCsv([
      ["Statement", "Agree"],
      ["More discussion", 12],
    ]);
    expect(csv).toBe("\uFEFFStatement,Agree\nMore discussion,12");
  });

  it("starts with a byte order mark so Excel reads accents", () => {
    expect(buildCsv([["Afirmación"]]).startsWith("\uFEFF")).toBe(true);
  });

  it("quotes text with commas, quotes and line breaks", () => {
    const csv = buildCsv([['Talk, "listen"\nand repeat']]);
    expect(csv).toContain('"Talk, ""listen""\nand repeat"');
  });
});

describe("preventFormula", () => {
  it.each(["=1+1", "+1", "-1", "@SUM(A1)", " =1+1"])(
    "keeps %s from running as a formula",
    (text) => {
      expect(preventFormula(text)).toBe(`'${text}`);
    },
  );

  it("leaves ordinary text alone", () => {
    expect(preventFormula("1 + 1 = 2")).toBe("1 + 1 = 2");
  });
});

describe("buildCsvFilename", () => {
  it("drops characters files can't have", () => {
    expect(buildCsvFilename("Israel/Palestine: now what?")).toBe(
      "Israel Palestine now what.csv",
    );
  });
});
