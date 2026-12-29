import { DailyCountsChart } from "../components/devtools/feature-tracker/DailyCountsChart";
import type { DailyCount } from "../types";
import { StoryContainer } from "./StoryContainer";

export default {
  title: "DevTools/DailyCountsChart",
};

const NORMAL_WEEK: DailyCount[] = [
  { date: "2026-12-23", count: 4 },
  { date: "2026-12-24", count: 7 },
  { date: "2026-12-25", count: 0 },
  { date: "2026-12-26", count: 3 },
  { date: "2026-12-27", count: 11 },
  { date: "2026-12-28", count: 9 },
  { date: "2026-12-29", count: 6 },
];

const EMPTY_WEEK = NORMAL_WEEK.map(({ date }) => ({
  date,
  count: 0,
}));

export function DailyCountsChartStory() {
  return (
    <StoryContainer
      title="Daily Counts Chart"
      description="Reusable Feature Results Tracker chart of how many times something happened each day. The label sets the heading and hover text."
      variants={[
        {
          id: "normal-week",
          label: "Normal week",
          children: (
            <DailyCountsChart
              countLabel="Likes"
              dailyCounts={NORMAL_WEEK}
            />
          ),
        },
        {
          id: "empty-week",
          label: "Empty week",
          children: (
            <DailyCountsChart
              countLabel="Likes"
              dailyCounts={EMPTY_WEEK}
            />
          ),
        },
      ]}
    />
  );
}
