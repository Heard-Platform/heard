import { describe, expect, it } from "vitest";
import {
  describeSessionStatus,
  formatElapsed,
  getFinishedPercent,
  getCardVisibilityEventName,
  getStatementVisibilityEventName,
  getTotalVotes,
  getVoteMixPercents,
  getVotesPerPerson,
  listPhoneStates,
  orderNewestFirst,
  orderOldestFirst,
  orderSectionNumbersWithPinnedFirst,
  splitAwaitingApprovalIntoSections,
} from "./event-support";

const SECOND_MS = 1000;
const MINUTE_MS = 60 * SECOND_MS;

describe("formatElapsed", () => {
  it("shows seconds under a minute", () => {
    expect(formatElapsed(45 * SECOND_MS)).toBe("45s");
  });

  it("shows minutes and padded seconds under an hour", () => {
    expect(formatElapsed(MINUTE_MS + 5 * SECOND_MS)).toBe("1m 05s");
  });

  it("shows hours and padded minutes past an hour", () => {
    expect(formatElapsed(64 * MINUTE_MS)).toBe("1h 04m");
  });

  it("never goes below zero", () => {
    expect(formatElapsed(-SECOND_MS)).toBe("0s");
  });
});

describe("getVotesPerPerson", () => {
  it("rounds to one decimal", () => {
    expect(getVotesPerPerson(842, 57)).toBe(14.8);
  });

  it("is zero with nobody here", () => {
    expect(getVotesPerPerson(12, 0)).toBe(0);
  });
});

describe("listPhoneStates", () => {
  it("lists one entry per phone, grouped in a fixed order", () => {
    const phoneCountsByState = {
      idle: 1,
      waiting: 2,
      onboarding: 1,
      swiping: 1,
      lobby: 0,
      end: 0,
    };
    expect(listPhoneStates(phoneCountsByState)).toEqual([
      "swiping",
      "waiting",
      "waiting",
      "onboarding",
      "idle",
    ]);
  });
});

describe("getVoteMixPercents", () => {
  it("splits the post's votes into whole percents", () => {
    expect(getVoteMixPercents({ agreeVotes: 52, disagreeVotes: 34, passVotes: 14 })).toEqual({
      agree: 52,
      disagree: 34,
      pass: 14,
    });
  });

  it("is all zero before any votes", () => {
    expect(getVoteMixPercents({ agreeVotes: 0, disagreeVotes: 0, passVotes: 0 })).toEqual({
      agree: 0,
      disagree: 0,
      pass: 0,
    });
  });
});

describe("getFinishedPercent", () => {
  it("is the share of phones on the post that finished it", () => {
    expect(getFinishedPercent({ finishedCount: 19, swipingCount: 34 })).toBe(36);
  });

  it("is zero with no phones on the post", () => {
    expect(getFinishedPercent({ finishedCount: 0, swipingCount: 0 })).toBe(0);
  });
});

describe("describeSessionStatus", () => {
  const currentPost = {
    postNumber: 4,
    topic: "AI and price",
    finishedCount: 0,
    swipingCount: 0,
    agreeVotes: 0,
    disagreeVotes: 0,
    passVotes: 0,
    medianSecondsToFinish: null,
    startedAt: 0,
  };

  const liveStats = {
    status: "live" as const,
    isIntroducingPost: false,
    votingPaused: false,
    postCount: 10,
    currentPost,
  };
  const beforeOrAfterStats = { ...liveStats, currentPost: null };

  it("names the post while live", () => {
    expect(describeSessionStatus(liveStats)).toBe(
      "Live · Post 4 of 10",
    );
  });

  it("says paused while voting is paused", () => {
    expect(
      describeSessionStatus({ ...liveStats, votingPaused: true }),
    ).toBe("Paused · Post 4 of 10");
  });

  it("says introducing while the post is introduced", () => {
    expect(
      describeSessionStatus({
        ...liveStats,
        isIntroducingPost: true,
      }),
    ).toBe("Introducing · Post 4 of 10");
  });

  it("covers before Start and after End", () => {
    expect(
      describeSessionStatus({
        ...beforeOrAfterStats,
        status: "setup",
      }),
    ).toBe("Doors closed");
    expect(
      describeSessionStatus({
        ...beforeOrAfterStats,
        status: "open",
      }),
    ).toBe("Doors open");
    expect(
      describeSessionStatus({
        ...beforeOrAfterStats,
        status: "ended",
      }),
    ).toBe("Ended");
  });
});

describe("getTotalVotes", () => {
  it("adds agrees, disagrees and passes", () => {
    expect(getTotalVotes({ agreeVotes: 12, disagreeVotes: 5, passVotes: 3 })).toBe(20);
  });
});

describe("ordering attendee statements", () => {
  const attendeeStatement = (id: string, createdAt: number) => ({
    id,
    roomId: "post",
    postNumber: 1,
    text: id,
    agreeVotes: 0,
    disagreeVotes: 0,
    passVotes: 0,
    isAwaitingApproval: false,
    isHidden: false,
    createdAt,
  });

  it("puts the most recently written statement first without changing the input", () => {
    const attendeeStatements = [attendeeStatement("old", 1), attendeeStatement("new", 3), attendeeStatement("middle", 2)];
    expect(orderNewestFirst(attendeeStatements).map((statement) => statement.id)).toEqual(["new", "middle", "old"]);
    expect(attendeeStatements.map((statement) => statement.id)).toEqual(["old", "new", "middle"]);
  });

  it("puts the earliest written statement first without changing the input", () => {
    const attendeeStatements = [
      attendeeStatement("middle", 2),
      attendeeStatement("old", 1),
      attendeeStatement("new", 3),
    ];
    expect(
      orderOldestFirst(attendeeStatements).map(
        (statement) => statement.id,
      ),
    ).toEqual(["old", "middle", "new"]);
    expect(
      attendeeStatements.map((statement) => statement.id),
    ).toEqual(["middle", "old", "new"]);
  });

  it("breaks a tie in time by id", () => {
    const attendeeStatements = [
      attendeeStatement("b", 1),
      attendeeStatement("a", 1),
    ];
    expect(
      orderOldestFirst(attendeeStatements).map(
        (statement) => statement.id,
      ),
    ).toEqual(["a", "b"]);
  });
});

describe("splitAwaitingApprovalIntoSections", () => {
  const attendeeStatement = (
    id: string,
    createdAt: number,
    isAwaitingApproval: boolean,
  ) => ({
    id,
    roomId: "post",
    postNumber: 1,
    text: id,
    agreeVotes: 0,
    disagreeVotes: 0,
    passVotes: 0,
    isAwaitingApproval,
    isHidden: isAwaitingApproval,
    createdAt,
  });

  const toSectionIds = (
    sections: ReturnType<typeof splitAwaitingApprovalIntoSections>,
  ) =>
    sections.map((section) =>
      section.map((statement) => statement.id),
    );

  it("deals statements round robin in arrival order", () => {
    const attendeeStatements = [
      attendeeStatement("fourth", 4, true),
      attendeeStatement("first", 1, true),
      attendeeStatement("third", 3, true),
      attendeeStatement("second", 2, true),
    ];
    expect(
      toSectionIds(
        splitAwaitingApprovalIntoSections(attendeeStatements, 3),
      ),
    ).toEqual([["first", "fourth"], ["second"], ["third"]]);
  });

  it("keeps statements in their section after others are decided", () => {
    const attendeeStatements = [
      attendeeStatement("first", 1, false),
      attendeeStatement("second", 2, true),
      attendeeStatement("third", 3, false),
      attendeeStatement("fourth", 4, true),
    ];
    expect(
      toSectionIds(
        splitAwaitingApprovalIntoSections(attendeeStatements, 2),
      ),
    ).toEqual([[], ["second", "fourth"]]);
  });

  it("returns an empty section for each one with nothing waiting", () => {
    expect(
      toSectionIds(
        splitAwaitingApprovalIntoSections(
          [attendeeStatement("only", 1, true)],
          3,
        ),
      ),
    ).toEqual([["only"], [], []]);
  });

  it("puts everything in one section when there is one", () => {
    const attendeeStatements = [
      attendeeStatement("second", 2, true),
      attendeeStatement("first", 1, true),
    ];
    expect(
      toSectionIds(
        splitAwaitingApprovalIntoSections(attendeeStatements, 1),
      ),
    ).toEqual([["first", "second"]]);
  });
});

describe("getCardVisibilityEventName", () => {
  it("names hiding and unhiding a card", () => {
    expect(getCardVisibilityEventName(true)).toBe("live_card_hidden");
    expect(getCardVisibilityEventName(false)).toBe("live_card_unhidden");
  });
});

describe("getStatementVisibilityEventName", () => {
  it("names a decision on a statement waiting for approval", () => {
    const waitingStatement = { isAwaitingApproval: true };
    expect(
      getStatementVisibilityEventName(waitingStatement, false),
    ).toBe("live_statement_approved");
    expect(
      getStatementVisibilityEventName(waitingStatement, true),
    ).toBe("live_statement_rejected");
  });

  it("names a plain hide or unhide otherwise", () => {
    const decidedStatement = { isAwaitingApproval: false };
    expect(
      getStatementVisibilityEventName(decidedStatement, true),
    ).toBe("live_statement_hidden");
    expect(
      getStatementVisibilityEventName(decidedStatement, false),
    ).toBe("live_statement_unhidden");
  });
});

describe("orderSectionNumbersWithPinnedFirst", () => {
  it("keeps the natural order with nothing pinned", () => {
    expect(orderSectionNumbersWithPinnedFirst(3, null)).toEqual([1, 2, 3]);
  });

  it("moves the pinned section to the top", () => {
    expect(orderSectionNumbersWithPinnedFirst(4, 3)).toEqual([3, 1, 2, 4]);
  });

  it("ignores a pin past the section count", () => {
    expect(orderSectionNumbersWithPinnedFirst(2, 4)).toEqual([1, 2]);
  });
});
