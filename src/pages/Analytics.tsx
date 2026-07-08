import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  Calendar,
  Target,
  Activity,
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

const containerVariants = {
  initial: { opacity: 0 },
  animate: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function Analytics() {
  const stats = useQuery(api.tasks.getTasksStats);
  const dailyActivity = useQuery(api.tasks.getDailyActivity, { days: 14 });

  const categoryData = stats?.byCategory
    ? Object.entries(stats.byCategory).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
      }))
    : [];

  const priorityData = stats?.byPriority
    ? [
        { name: "Urgent", count: stats.byPriority.urgent, fill: "#EF4444" },
        { name: "High", count: stats.byPriority.high, fill: "#F59E0B" },
        { name: "Medium", count: stats.byPriority.medium, fill: "#4F46E5" },
        { name: "Low", count: stats.byPriority.low, fill: "#22C55E" },
      ]
    : [];

  return (
    <motion.div
      variants={containerVariants}
      initial="initial"
      animate="animate"
      className="max-w-6xl mx-auto space-y-6 pb-20"
    >
      {/* Header */}
      <motion.div variants={cardVariants}>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold">Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Track your productivity trends
        </p>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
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
            variants={cardVariants}
            whileHover={{ y: -2 }}
            className="glass-card p-4 sm:p-5"
          >
            <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>
              <stat.icon className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="text-lg sm:text-2xl font-bold font-heading">{stat.value}</div>
            <div className="text-xs sm:text-sm text-muted-foreground">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Daily Activity Line Chart */}
        <motion.div
          variants={cardVariants}
          className="glass-card p-5 sm:p-6"
        >
          <h2 className="font-heading font-semibold mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" />
            Daily Activity
          </h2>
          {dailyActivity && dailyActivity.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={dailyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.5} />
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
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                  }}
                  labelFormatter={(val) => new Date(val).toLocaleDateString()}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  dot={{ fill: "#4F46E5", r: 3, strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: "#4F46E5", stroke: "var(--card)", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-sm text-muted-foreground">
              <div className="text-center">
                <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No activity data yet</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Priority Distribution */}
        <motion.div
          variants={cardVariants}
          className="glass-card p-5 sm:p-6"
        >
          <h2 className="font-heading font-semibold mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-orange-500" />
            Priority Distribution
          </h2>
          {priorityData.some((d) => d.count > 0) ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.5} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={40}>
                  {priorityData.map((entry, index) => (
                    <Cell key={index} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-sm text-muted-foreground">
              <div className="text-center">
                <BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No tasks yet</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Category Distribution */}
        <motion.div
          variants={cardVariants}
          className="glass-card p-5 sm:p-6"
        >
          <h2 className="font-heading font-semibold mb-4 flex items-center gap-2">
            <PieChart className="w-4 h-4 text-cyan-500" />
            Category Distribution
          </h2>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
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
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }}
                  formatter={(value) => (
                    <span className="text-foreground">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-sm text-muted-foreground">
              <div className="text-center">
                <PieChart className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No categories yet</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Completion Stats */}
        <motion.div
          variants={cardVariants}
          className="glass-card p-5 sm:p-6"
        >
          <h2 className="font-heading font-semibold mb-4 flex items-center gap-2">
            <Target className="w-4 h-4 text-green-500" />
            Task Completion
          </h2>
          {stats && stats.totalTasks > 0 ? (
            <div className="space-y-6 sm:space-y-8">
              <div className="text-center">
                <motion.div
                  className="text-5xl sm:text-6xl font-bold font-heading text-gradient"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                >
                  {stats.progress}%
                </motion.div>
                <p className="text-sm text-muted-foreground mt-2">Overall completion rate</p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="p-4 sm:p-5 rounded-xl bg-green-50 dark:bg-green-500/10 text-center">
                  <div className="text-2xl sm:text-3xl font-bold font-heading text-green-600 dark:text-green-400">
                    {stats.completedTasks}
                  </div>
                  <div className="text-xs sm:text-sm text-green-600/70 dark:text-green-400/70 mt-1">Completed</div>
                </div>
                <div className="p-4 sm:p-5 rounded-xl bg-yellow-50 dark:bg-yellow-500/10 text-center">
                  <div className="text-2xl sm:text-3xl font-bold font-heading text-yellow-600 dark:text-yellow-400">
                    {stats.pendingTasks}
                  </div>
                  <div className="text-xs sm:text-sm text-yellow-600/70 dark:text-yellow-400/70 mt-1">Pending</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-sm text-muted-foreground">
              <div className="text-center">
                <Target className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No data available</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
