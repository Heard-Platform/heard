import { describe, expect, it } from "vitest";
import {
  listNavigationLinks,
  REPORT_NAVIGATION_LINKS,
  REPORT_SECTION_IDS,
} from "./report-sections";

const listSectionIds = (
  navigationLinks: typeof REPORT_NAVIGATION_LINKS,
) => navigationLinks.map((navigationLink) => navigationLink.sectionId);

describe("listNavigationLinks", () => {
  it("keeps every link for the room", () => {
    expect(listNavigationLinks("attendees")).toEqual(
      REPORT_NAVIGATION_LINKS,
    );
  });

  it("drops the minute by minute link for feed and everyone", () => {
    const feedSectionIds = listSectionIds(listNavigationLinks("feed"));
    const everyoneSectionIds = listSectionIds(
      listNavigationLinks("both"),
    );
    expect(feedSectionIds).not.toContain(REPORT_SECTION_IDS.timeline);
    expect(everyoneSectionIds).not.toContain(
      REPORT_SECTION_IDS.timeline,
    );
    expect(feedSectionIds).toHaveLength(
      REPORT_NAVIGATION_LINKS.length - 1,
    );
  });
});
