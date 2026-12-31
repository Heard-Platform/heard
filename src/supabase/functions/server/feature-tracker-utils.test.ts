import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  buildCreateRoomFunnel,
  buildDailyCounts,
  buildEventReportOpens,
  countRealUserEvents,
  buildFlyerLandingFunnel,
  buildFlyerScreenFunnel,
  buildFlyerSwipeFunnel,
  buildSwipeSixDailyCompletions,
  buildSwipeSixFunnel,
  countByWeek,
  FLYER_SCREEN_EVENTS,
  PERSONAL_FLYER_SCREEN_EVENTS,
  summarizeLoadTimes,
} from "./feature-tracker-utils.ts";

Deno.test("countByWeek - empty input returns no weeks", () => {
  assertEquals(countByWeek([]), []);
});

Deno.test("countByWeek - buckets by Monday-start UTC week", () => {
  const monday = Date.UTC(2026, 8, 21, 9);
  const sunday = Date.UTC(2026, 8, 27, 23);
  const nextMonday = Date.UTC(2026, 8, 28, 0);

  assertEquals(countByWeek([monday, sunday, nextMonday]), [
    { weekStart: "2026-09-21", count: 2 },
    { weekStart: "2026-09-28", count: 1 },
  ]);
});

Deno.test("countByWeek - fills weeks with no events as zero", () => {
  const first = Date.UTC(2026, 8, 7);
  const third = Date.UTC(2026, 8, 21);

  assertEquals(countByWeek([third, first]), [
    { weekStart: "2026-09-07", count: 1 },
    { weekStart: "2026-09-14", count: 0 },
    { weekStart: "2026-09-21", count: 1 },
  ]);
});

Deno.test("buildFlyerSwipeFunnel - counts unique users reaching each swipe, saving, and exiting", () => {
  const events = [
    { type: "flyer_swipe_opened", userId: "u1" },
    { type: "flyer_swipe_card_1_agree", userId: "u1" },
    { type: "flyer_swipe_card_2_pass", userId: "u1" },
    { type: "flyer_results_get_results_clicked", userId: "u1" },
    { type: "flyer_swipe_opened", userId: "u2" },
    { type: "flyer_swipe_opened", userId: "u2" },
    { type: "flyer_swipe_card_1_disagree", userId: "u2" },
    { type: "flyer_swipe_card_1_agree", userId: "u2" },
    { type: "flyer_swipe_closed_2", userId: "u2" },
    { type: "flyer_swipe_opened", userId: "u3" },
    { type: "flyer_swipe_card_1_agree", userId: "u3" },
    { type: "flyer_swipe_card_2_agree", userId: "u3" },
    { type: "flyer_swipe_just_looking_clicked", userId: "u3" },
  ];

  assertEquals(buildFlyerSwipeFunnel(events), { opened: 3, swipes: [3, 2], saved: 1, exited: 1 });
});

Deno.test("buildFlyerSwipeFunnel - ignores users who never opened the swipe flow", () => {
  const events = [
    { type: "flyer_results_get_results_clicked", userId: "legacy" },
    { type: "flyer_swipe_card_1_agree", userId: null },
  ];

  assertEquals(buildFlyerSwipeFunnel(events), { opened: 0, swipes: [], saved: 0, exited: 0 });
});

Deno.test("buildFlyerSwipeFunnel - counts a user who saved and then exited only as saved", () => {
  const events = [
    { type: "flyer_swipe_opened", userId: "u1" },
    { type: "flyer_results_get_results_clicked", userId: "u1" },
    { type: "flyer_swipe_just_looking_clicked", userId: "u1" },
  ];

  assertEquals(buildFlyerSwipeFunnel(events), { opened: 1, swipes: [], saved: 1, exited: 0 });
});

Deno.test("buildFlyerLandingFunnel - counts unique users at each step", () => {
  const events = [
    { type: "flyer_landing_opened", userId: "u1" },
    { type: "flyer_landing_opened", userId: "u1" },
    { type: "flyer_landing_email_submitted", userId: "u1" },
    { type: "flyer_landing_looked_around", userId: "u1" },
    { type: "flyer_landing_opened", userId: "u2" },
    { type: "flyer_landing_email_submitted", userId: "u2" },
    { type: "flyer_landing_opened", userId: "u3" },
  ];

  assertEquals(buildFlyerLandingFunnel(events), { opened: 3, submitted: 2, lookedAround: 1 });
});

Deno.test("buildFlyerLandingFunnel - counts users whose id changed after logging in with a code", () => {
  const events = [
    { type: "flyer_landing_opened", userId: "anon-1" },
    { type: "flyer_landing_email_submitted", userId: "existing-account" },
    { type: "flyer_landing_looked_around", userId: "existing-account" },
  ];

  assertEquals(buildFlyerLandingFunnel(events), { opened: 1, submitted: 1, lookedAround: 1 });
});

Deno.test("buildFlyerLandingFunnel - ignores events without a user", () => {
  const events = [{ type: "flyer_landing_opened", userId: null }];

  assertEquals(buildFlyerLandingFunnel(events), { opened: 0, submitted: 0, lookedAround: 0 });
});

const OCT_3_NOON_ET = Date.parse("2026-10-03T16:00:00Z");
const OCT_4_NOON_ET = Date.parse("2026-10-04T16:00:00Z");
const OCT_4_LATE_ET = Date.parse("2026-10-05T02:00:00Z");
const OCT_5_NOON_ET = Date.parse("2026-10-05T16:00:00Z");
const OCT_6_NOON_ET = Date.parse("2026-10-06T16:00:00Z");

Deno.test("buildFlyerScreenFunnel - counts unique users at each step", () => {
  const events = [
    { type: "flyer_screen_opened", userId: "u1", createdAt: 0 },
    { type: "flyer_screen_opened", userId: "u2", createdAt: 0 },
    { type: "flyer_screen_opened", userId: "u3", createdAt: 0 },
    { type: "flyer_screen_email_added", userId: "u1", createdAt: 0 },
    { type: "flyer_screen_email_added", userId: "u2", createdAt: 0 },
    { type: "referred_by_flyer_welcome_email", userId: "u1", createdAt: OCT_4_NOON_ET },
    { type: "referred_by_flyer_results_email", userId: "u1", createdAt: OCT_6_NOON_ET },
    { type: "referred_by_flyer_results_email", userId: "u2", createdAt: OCT_6_NOON_ET },
  ];

  assertEquals(buildFlyerScreenFunnel(events, [], FLYER_SCREEN_EVENTS), {
    opened: 3,
    emailAdded: 2,
    returnedViaEmail: 2,
    returnedOnMultipleDays: 0,
  });
});

Deno.test("buildFlyerScreenFunnel - counts people who came back on 2+ Eastern days after adding their email, by any route", () => {
  const events = [
    { type: "flyer_screen_email_added", userId: "multi", createdAt: OCT_3_NOON_ET },
    { type: "flyer_screen_email_added", userId: "same-day", createdAt: OCT_3_NOON_ET },
    { type: "flyer_screen_email_added", userId: "before", createdAt: OCT_5_NOON_ET },
  ];
  const appLoads = [
    { userId: "multi", createdAt: OCT_4_NOON_ET },
    { userId: "multi", createdAt: OCT_6_NOON_ET },
    // 10 PM Eastern is the next day in UTC, but the same day in DC.
    { userId: "same-day", createdAt: OCT_4_NOON_ET },
    { userId: "same-day", createdAt: OCT_4_LATE_ET },
    // Loads before adding their email don't count.
    { userId: "before", createdAt: OCT_4_NOON_ET },
    { userId: "before", createdAt: OCT_6_NOON_ET },
  ];

  assertEquals(buildFlyerScreenFunnel(events, appLoads, FLYER_SCREEN_EVENTS).returnedOnMultipleDays, 1);
});

Deno.test("buildFlyerScreenFunnel - ignores email returns from people who didn't add their email on the screen", () => {
  const events = [
    { type: "flyer_screen_email_added", userId: "screen-user", createdAt: 0 },
    { type: "referred_by_flyer_results_email", userId: "screen-user", createdAt: OCT_4_NOON_ET },
    { type: "referred_by_flyer_results_email", userId: "older-flyer-voter", createdAt: OCT_4_NOON_ET },
  ];
  const appLoads = [
    { userId: "older-flyer-voter", createdAt: OCT_4_NOON_ET },
    { userId: "older-flyer-voter", createdAt: OCT_6_NOON_ET },
  ];

  const funnel = buildFlyerScreenFunnel(events, appLoads, FLYER_SCREEN_EVENTS);
  assertEquals(funnel.returnedViaEmail, 1);
  assertEquals(funnel.returnedOnMultipleDays, 0);
});

Deno.test("buildFlyerScreenFunnel - counts only the given screen's events", () => {
  const events = [
    { type: "flyer_screen_opened", userId: "old-screen", createdAt: 0 },
    { type: "flyer_screen_email_added", userId: "old-screen", createdAt: 0 },
    { type: "personal_flyer_screen_opened", userId: "new-screen-1", createdAt: 0 },
    { type: "personal_flyer_screen_opened", userId: "new-screen-2", createdAt: 0 },
    { type: "personal_flyer_screen_email_added", userId: "new-screen-1", createdAt: 0 },
  ];

  const funnel = buildFlyerScreenFunnel(events, [], PERSONAL_FLYER_SCREEN_EVENTS);
  assertEquals(funnel.opened, 2);
  assertEquals(funnel.emailAdded, 1);
});

Deno.test("buildSwipeSixFunnel - counts unique users at each step", () => {
  const events = [
    { type: "swipe_six_banner_shown", userId: "u1" },
    { type: "swipe_six_banner_shown", userId: "u1" },
    { type: "swipe_six_banner_shown", userId: "u2" },
    { type: "swipe_six_started", userId: "u1" },
    { type: "swipe_six_card_1_agree", userId: "u1" },
    { type: "swipe_six_card_1_disagree", userId: "u1" },
    { type: "swipe_six_card_2_pass", userId: "u1" },
    { type: "swipe_six_completed", userId: "u1" },
    { type: "swipe_six_all_done_clicked", userId: "u1" },
    { type: "swipe_six_started", userId: null },
  ];

  assertEquals(buildSwipeSixFunnel(events), {
    bannerShown: 2,
    started: 1,
    swipes: [1, 1, 0, 0, 0, 0],
    completed: 1,
    allDoneClicked: 1,
  });
});

Deno.test("buildCreateRoomFunnel - counts unique users at each step", () => {
  const events = [
    { type: "create_room_sheet_opened", userId: "u1" },
    { type: "create_room_sheet_opened", userId: "u1" },
    { type: "create_room_sheet_opened", userId: "u2" },
    { type: "create_room_sheet_opened", userId: "u3" },
    { type: "create_room_review_shown", userId: "u1" },
    { type: "create_room_review_shown", userId: "u2" },
    { type: "create_room_created", userId: "u1" },
    { type: "create_room_link_copied", userId: "u1" },
    { type: "create_room_link_shared", userId: "u1" },
    { type: "create_room_created", userId: null },
    { type: "create_room_sheet_opened", userId: "dev" },
    { type: "create_room_created", userId: "dev" },
  ];

  assertEquals(buildCreateRoomFunnel(events, new Set(["u1", "u2", "u3"])), {
    opened: 3,
    reviewed: 2,
    created: 1,
    shared: 1,
  });
});

Deno.test("buildSwipeSixDailyCompletions - fills each day in the window, oldest first", () => {
  const dates = ["2026-10-17", "2026-10-19", "2026-10-19", "2026-10-01"];
  const noonEasternOct19 = Date.parse("2026-10-19T16:00:00Z");
  assertEquals(buildSwipeSixDailyCompletions(dates, noonEasternOct19, 3), [
    { date: "2026-10-17", count: 1 },
    { date: "2026-10-18", count: 0 },
    { date: "2026-10-19", count: 2 },
  ]);
});

Deno.test("buildDailyCounts - counts the last 7 Eastern days, oldest first", () => {
  const noonEasternDec29 = Date.parse("2026-12-29T17:00:00Z");
  const createdAts = [
    "2026-12-29T15:00:00+00:00",
    "2026-12-29T04:30:00+00:00",
    "2026-12-23T15:00:00+00:00",
    "2026-12-22T15:00:00+00:00",
  ];
  assertEquals(buildDailyCounts(createdAts, noonEasternDec29), [
    { date: "2026-12-23", count: 1 },
    { date: "2026-12-24", count: 0 },
    { date: "2026-12-25", count: 0 },
    { date: "2026-12-26", count: 0 },
    { date: "2026-12-27", count: 0 },
    { date: "2026-12-28", count: 1 },
    { date: "2026-12-29", count: 1 },
  ]);
});

Deno.test("summarizeLoadTimes - no loads gives zeros", () => {
  assertEquals(summarizeLoadTimes([]), { loadCount: 0, medianMs: 0, slowestTenthStartsAtMs: 0 });
});

Deno.test("summarizeLoadTimes - odd count takes the middle load", () => {
  assertEquals(summarizeLoadTimes([3000, 1000, 2000]), {
    loadCount: 3,
    medianMs: 2000,
    slowestTenthStartsAtMs: 3000,
  });
});

Deno.test("summarizeLoadTimes - even count averages the two middle loads", () => {
  assertEquals(summarizeLoadTimes([1000, 4000, 2000, 3000]).medianMs, 2500);
});

Deno.test("summarizeLoadTimes - slowest tenth starts at the 90th percentile load", () => {
  const durationsMs = Array.from({ length: 20 }, (_, index) => (index + 1) * 100);
  assertEquals(summarizeLoadTimes(durationsMs).slowestTenthStartsAtMs, 1800);
});

Deno.test(
  "buildEventReportOpens - counts real opens per event by URL",
  () => {
    const reportUrl = (eventId: number) =>
      `https://heard.vote/event/${eventId}/report`;
    const reportOpenedEvents = [
      { userId: "attendee", url: reportUrl(4) },
      { userId: "organizer", url: reportUrl(4) },
      { userId: "organizer", url: reportUrl(7) },
      { userId: "developer", url: reportUrl(4) },
      { userId: null, url: reportUrl(4) },
      { userId: "attendee", url: "https://heard.vote/" },
    ];
    const realNonDevUserIds = new Set(["attendee", "organizer"]);
    const events = [{ id: 4, name: "How has AI changed pricing?" }];

    assertEquals(
      buildEventReportOpens(
        reportOpenedEvents,
        realNonDevUserIds,
        events,
      ),
      {
        openCount: 3,
        openCountsByEvent: [
          {
            eventId: 4,
            eventName: "How has AI changed pricing?",
            openCount: 2,
          },
          { eventId: 7, eventName: "Event 7", openCount: 1 },
        ],
      },
    );
  },
);

Deno.test("countRealUserEvents - skips developers and nobody", () => {
  const downloadedEvents = [
    { userId: "organizer" },
    { userId: "organizer" },
    { userId: "developer" },
    { userId: null },
  ];
  assertEquals(
    countRealUserEvents(downloadedEvents, new Set(["organizer"])),
    2,
  );
});
