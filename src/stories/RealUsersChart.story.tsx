import { RealUsersChart } from "../components/devtools/feature-tracker/RealUsersChart";
import type { DailyUserCount } from "../types";
import { StoryContainer } from "./StoryContainer";

export default {
  title: "DevTools/RealUsersChart",
};

const NORMAL_WEEK: DailyUserCount[] = [
  { date: "2026-12-23", users: 14, realUsers: 9 },
  { date: "2026-12-24", users: 11, realUsers: 7 },
  { date: "2026-12-25", users: 6, realUsers: 4 },
  { date: "2026-12-26", users: 12, realUsers: 10 },
  { date: "2026-12-27", users: 18, realUsers: 13 },
  { date: "2026-12-28", users: 21, realUsers: 15 },
  { date: "2026-12-29", users: 16, realUsers: 12 },
];

const MOSTLY_BOTS: DailyUserCount[] = [
  { date: "2026-12-23", users: 12, realUsers: 2 },
  { date: "2026-12-24", users: 9, realUsers: 1 },
  { date: "2026-12-25", users: 10, realUsers: 0 },
  { date: "2026-12-26", users: 7, realUsers: 1 },
  { date: "2026-12-27", users: 15, realUsers: 3 },
  { date: "2026-12-28", users: 11, realUsers: 2 },
  { date: "2026-12-29", users: 13, realUsers: 1 },
];

const LAUNCH_DAY = NORMAL_WEEK.slice(0, 1);

const NO_USERS = NORMAL_WEEK.map(({ date }) => ({
  date,
  users: 0,
  realUsers: 0,
}));

export function RealUsersChartStory() {
  return (
    <StoryContainer
      title="Real Users Chart"
      description="Feature Results Tracker chart of users per day, split into real users and suspected bots. The full bar is all users."
      variants={[
        {
          id: "normal-week",
          label: "Normal week",
          children: <RealUsersChart dailyUserCounts={NORMAL_WEEK} />,
        },
        {
          id: "mostly-bots",
          label: "Mostly bots",
          children: <RealUsersChart dailyUserCounts={MOSTLY_BOTS} />,
        },
        {
          id: "launch-day",
          label: "Launch day",
          children: <RealUsersChart dailyUserCounts={LAUNCH_DAY} />,
        },
        {
          id: "no-users",
          label: "No users",
          children: <RealUsersChart dailyUserCounts={NO_USERS} />,
        },
      ]}
    />
  );
}
