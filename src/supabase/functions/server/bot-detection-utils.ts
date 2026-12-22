import type { User } from "./types.tsx";

export const FIRST_INTERACTION_TRACKING_START = Date.parse(
  "2026-12-23T09:00:00-05:00",
);

const BOT_USER_AGENT_PATTERN =
  /(?<!cu)bot|crawler|spider|headless/i;

type BotSignals = Pick<User, "userAgent" | "webdriver">;

interface UserActivity {
  user: BotSignals & Pick<User, "flyerId">;
  hasPhysicallyInteracted: boolean;
  activeAt: number;
}

export const isObviousBot = ({
  userAgent,
  webdriver,
}: BotSignals): boolean =>
  !!webdriver || BOT_USER_AGENT_PATTERN.test(userAgent ?? "");

export const isLikelyHuman = ({
  user,
  activeAt,
  hasPhysicallyInteracted,
}: UserActivity): boolean => {
  if (isObviousBot(user)) return false;
  if (activeAt < FIRST_INTERACTION_TRACKING_START) return true;
  if (user.flyerId) return true;
  return hasPhysicallyInteracted;
};
