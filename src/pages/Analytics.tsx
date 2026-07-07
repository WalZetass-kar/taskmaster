import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  Calendar,
  Target,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = ["#4F46E5", "#7C3AED", "#06B6D4", "#22C55E", "#F59E0B", "#EF4444", "#64748B"];

export default function Analytics() {
  const stats = useQuery(api.tasks.getTasksStats);
  const dailyActivity = useQuery(api.tasks.getDailyActivity, { days: 14 });

  // Prepare category data for pie chart
  const categoryData = stats?.byCategory
    ? Object.entries(stats.byCategory).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
      }))
    : [];

  // Prepare priority data for bar chart
  const priorityData = stats?.byPriority
    ? [
        { name: "Urgent", count: stats.byPriority.urgent, fill: "#EF4444" },
        { name: "High", count: stats.byPriority.high, fill: "#F59E0B" },
        { name: "Medium", count: stats.byPriority.medium, fill: "#4F46E5" },
        { name: "Low", count: stats.byPriority.low, fill: "#22C55E" },
      ]
    : [];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Track your productivity trends
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Completion Rate",
            value: `${stats?.progress ?? 0}%`,
            icon: Target,
            color: "text-green-500 bg-green-50 dark:bg-green-500/10",
          },
          {
            label: "Tasks Completed",
            value: stats?.completedTasks ?? 0,
            icon: TrendingUp,
            color: "text-primary bg-primary/10",
          },
          {
            label: "Weekly Completed",
            value: stats?.thisWeekCompleted ?? 0,
            icon: Calendar,
            color: "text-cyan-500 bg-cyan-50 dark:bg-cyan-500/10",
          },
          {
            label: "Total Tasks",
            value: stats?.totalTasks ?? 0,
            icon: BarChart3,
            color: "text-purple-500 bg-purple-50 dark:bg-purple-500/10",
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
            <div className="text-2xl font-bold font-heading">{stat.value}</div>
            <div className="text-sm text-muted-foreground">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Daily Activity Line Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <h2 className="font-heading font-semibold mb-4">Daily Activity</h2>
          {dailyActivity && dailyActivity.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={dailyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(val) => {
                    const d = new Date(val);
                    return `${d.getMonth() + 1}/${d.getDate()}`;
                  }}
                />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  labelFormatter={(val) => new Date(val).toLocaleDateString()}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#4F46E5"
                  strokeWidth={2}
                  dot={{ fill: "#4F46E5", r: 3 }}
                  activeDot={{ r: 5, fill: "#4F46E5" }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-sm text-muted-foreground">
              No activity data yet
            </div>
          )}
        </motion.div>

        {/* Priority Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h2 className="font-heading font-semibold mb-4">Priority Distribution</h2>
          {priorityData.some((d) => d.count > 0) ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {priorityData.map((entry, index) => (
                    <Cell key={index} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-sm text-muted-foreground">
              No tasks yet
            </div>
          )}
        </motion.div>

        {/* Category Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <h2 className="font-heading font-semibold mb-4">Category Distribution</h2>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: "11px" }}
                  formatter={(value) => (
                    <span className="text-foreground">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-sm text-muted-foreground">
              No categories yet
            </div>
          )}
        </motion.div>

        {/* Completion Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6"
        >
          <h2 className="font-heading font-semibold mb-4">Task Completion</h2>
          {stats && stats.totalTasks > 0 ? (
            <div className="space-y-6">
              <div className="text-center">
                <div className="text-5xl font-bold font-heading text-gradient">
                  {stats.progress}%
                </div>
                <p className="text-sm text-muted-foreground mt-1">Overall completion rate</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-green-50 dark:bg-green-500/10 text-center">
                  <div className="text-2xl font-bold font-heading text-green-600 dark:text-green-400">
                    {stats.completedTasks}
                  </div>
                  <div className="text-xs text-green-600/70 dark:text-green-400/70">Completed</div>
                </div>
                <div className="p-4 rounded-xl bg-yellow-50 dark:bg-yellow-500/10 text-center">
                  <div className="text-2xl font-bold font-heading text-yellow-600 dark:text-yellow-400">
                    {stats.pendingTasks}
                  </div>
                  <div className="text-xs text-yellow-600/70 dark:text-yellow-400/70">Pending</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-sm text-muted-foreground">
              No data available
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
