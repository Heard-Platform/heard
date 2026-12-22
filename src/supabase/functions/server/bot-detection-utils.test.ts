import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  FIRST_INTERACTION_TRACKING_START,
  isLikelyHuman,
  isObviousBot,
} from "./bot-detection-utils.ts";

const BEFORE_TRACKING = FIRST_INTERACTION_TRACKING_START - 1;
const AFTER_TRACKING = FIRST_INTERACTION_TRACKING_START;

const IPHONE_USER_AGENT =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1";
const GOOGLEBOT_USER_AGENT =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.8127.107 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const HEADLESS_USER_AGENT =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36";
const CUBOT_PHONE_USER_AGENT =
  "Mozilla/5.0 (Linux; Android 13; CUBOT P80) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36";

const visitor = { userAgent: IPHONE_USER_AGENT, webdriver: false };
const flyerVisitor = { flyerId: "flyer-1" };

Deno.test("isLikelyHuman - a visitor who interacted is human", () => {
  assertEquals(
    isLikelyHuman({
      user: visitor,
      activeAt: AFTER_TRACKING,
      hasPhysicallyInteracted: true,
    }),
    true,
  );
});

Deno.test("isLikelyHuman - a visitor who did nothing is not human", () => {
  assertEquals(
    isLikelyHuman({
      user: visitor,
      activeAt: AFTER_TRACKING,
      hasPhysicallyInteracted: false,
    }),
    false,
  );
});

Deno.test("isLikelyHuman - activity before tracking doesn't need an interaction", () => {
  assertEquals(
    isLikelyHuman({
      user: visitor,
      activeAt: BEFORE_TRACKING,
      hasPhysicallyInteracted: false,
    }),
    true,
  );
});

Deno.test("isLikelyHuman - a flyer visitor doesn't need an interaction", () => {
  assertEquals(
    isLikelyHuman({
      user: flyerVisitor,
      activeAt: AFTER_TRACKING,
      hasPhysicallyInteracted: false,
    }),
    true,
  );
});

Deno.test("isLikelyHuman - a Cubot phone is not a bot", () => {
  assertEquals(
    isLikelyHuman({
      user: { ...visitor, userAgent: CUBOT_PHONE_USER_AGENT },
      activeAt: AFTER_TRACKING,
      hasPhysicallyInteracted: true,
    }),
    true,
  );
});

Deno.test("isLikelyHuman - obvious bots are never human", () => {
  const obviousBots = [
    { ...visitor, webdriver: true },
    { ...visitor, userAgent: GOOGLEBOT_USER_AGENT },
    { ...visitor, userAgent: HEADLESS_USER_AGENT },
    { ...flyerVisitor, webdriver: true },
  ];
  for (const user of obviousBots) {
    for (const activeAt of [BEFORE_TRACKING, AFTER_TRACKING]) {
      assertEquals(
        isLikelyHuman({
          user,
          activeAt,
          hasPhysicallyInteracted: true,
        }),
        false,
      );
    }
  }
});

Deno.test("isObviousBot - catches automated browsers and self-declared bots", () => {
  assertEquals(isObviousBot({ webdriver: true }), true);
  assertEquals(
    isObviousBot({ userAgent: GOOGLEBOT_USER_AGENT }),
    true,
  );
  assertEquals(isObviousBot({ userAgent: HEADLESS_USER_AGENT }), true);
});

Deno.test("isObviousBot - leaves normal users alone", () => {
  assertEquals(isObviousBot(visitor), false);
  assertEquals(
    isObviousBot({ userAgent: CUBOT_PHONE_USER_AGENT }),
    false,
  );
  assertEquals(isObviousBot({ userAgent: "unknown" }), false);
  assertEquals(isObviousBot({}), false);
});
