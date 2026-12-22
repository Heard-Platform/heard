import moment from "moment-timezone";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyUserCount } from "../../../types";

interface RealUsersChartProps {
  dailyUserCounts: DailyUserCount[];
}

export function RealUsersChart({
  dailyUserCounts,
}: RealUsersChartProps) {
  const days = dailyUserCounts.map(({ date, users, realUsers }) => ({
    day: moment.utc(date).format("M/D"),
    realUsers,
    suspectedBots: users - realUsers,
  }));

  return (
    <ResponsiveContainer width={320} height={200}>
      <BarChart
        data={days}
        maxBarSize={36}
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
        <Tooltip itemStyle={{ color: "var(--color-slate-700)" }} />
        <Legend
          wrapperStyle={{ fontSize: 11 }}
          formatter={(name: string) => (
            <span className="secondary-text">{name}</span>
          )}
        />
        <Bar
          dataKey="realUsers"
          name="Real users"
          stackId="users"
          fill="var(--color-emerald-500)"
        />
        <Bar
          dataKey="suspectedBots"
          name="Suspected bots"
          stackId="users"
          fill="var(--color-slate-300)"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
