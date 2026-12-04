import { describe, expect, it } from "vitest";
import {
  listNavigationLinks,
  REPORT_NAVIGATION_LINKS,
  REPORT_SECTION_IDS,
} from "./report-sections";

describe("listNavigationLinks", () => {
  it("keeps every link when there is a timeline", () => {
    expect(listNavigationLinks(true)).toEqual(REPORT_NAVIGATION_LINKS);
  });

  it("drops the minute by minute link without a timeline", () => {
    const sectionIds = listNavigationLinks(false).map(
      (navigationLink) => navigationLink.sectionId,
    );
    expect(sectionIds).not.toContain(REPORT_SECTION_IDS.timeline);
    expect(sectionIds).toHaveLength(REPORT_NAVIGATION_LINKS.length - 1);
  });
});
