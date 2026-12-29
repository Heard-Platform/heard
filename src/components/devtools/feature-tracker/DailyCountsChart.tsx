import moment from "moment-timezone";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyCount } from "../../../types";

interface DailyCountsChartProps {
  countLabel: string;
  dailyCounts: DailyCount[];
}

export function DailyCountsChart({
  countLabel,
  dailyCounts,
}: DailyCountsChartProps) {
  const days = dailyCounts.map(({ date, count }) => ({
    day: moment.utc(date).format("M/D"),
    count,
  }));

  return (
    <div>
      <p className="text-xs secondary-text">
        {countLabel} per day
      </p>
      <ResponsiveContainer width={320} height={160}>
        <BarChart
          data={days}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
        >
          <CartesianGrid
            vertical={false}
            stroke="var(--color-gray-200)"
          />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={32}
            allowDecimals={false}
          />
          <Tooltip
            formatter={(value: number) => [value, countLabel]}
          />
          <Bar
            dataKey="count"
            fill="var(--color-emerald-500)"
            radius={[3, 3, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
