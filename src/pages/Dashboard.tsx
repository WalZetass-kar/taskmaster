import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { api } from "@/convex/_generated/api";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Archive,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Flag,
  ListTodo,
  Plus,
  Target,
  TrendingUp,
} from "lucide-react";
import { useQuery } from "convex/react";
import { useNavigate } from "react-router";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import TaskDialog from "@/components/TaskDialog";
import { PRIORITIES } from "@/convex/schema";

const priorityColors: Record<string, string> = {
  urgent: "text-red-500 bg-red-50 dark:bg-red-500/10",
  high: "text-orange-500 bg-orange-50 dark:bg-orange-500/10",
  medium: "text-yellow-500 bg-yellow-50 dark:bg-yellow-500/10",
  low: "text-green-500 bg-green-50 dark:bg-green-500/10",
};

const priorityLabels: Record<string, string> = {
  urgent: "Urgent",
  high: "High",
  medium: "Medium",
  low: "Low",
};

const statusConfig: Record<string, { label: string; color: string }> = {
  not_started: { label: "Not Started", color: "bg-slate-400" },
  in_progress: { label: "In Progress", color: "bg-blue-500" },
  waiting: { label: "Waiting", color: "bg-yellow-500" },
  completed: { label: "Completed", color: "bg-green-500" },
};

function FloatingAddButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-2xl task-gradient shadow-xl shadow-primary/30 flex items-center justify-center text-white hover:shadow-primary/40 transition-shadow"
    >
      <Plus className="w-6 h-6" />
    </motion.button>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const stats = useQuery(api.tasks.getTasksStats);
  const recentActivity = useQuery(api.tasks.getRecentActivity, { limit: 5 });
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const statCards = [
    {
      label: "Total Tasks",
      value: stats?.totalTasks ?? 0,
      icon: ListTodo,
      color: "text-primary bg-primary/10",
    },
    {
      label: "Completed",
      value: stats?.completedTasks ?? 0,
      icon: CheckCircle2,
      color: "text-green-500 bg-green-50 dark:bg-green-500/10",
    },
    {
      label: "Pending",
      value: stats?.pendingTasks ?? 0,
      icon: Clock,
      color: "text-yellow-500 bg-yellow-50 dark:bg-yellow-500/10",
    },
    {
      label: "Pinned",
      value: stats?.pinnedTasks ?? 0,
      icon: Flag,
      color: "text-purple-500 bg-purple-50 dark:bg-purple-500/10",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">
            {greeting()}, {user?.name || "there"}!
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Here's your productivity overview
          </p>
        </div>
        <Button onClick={() => navigate("/tasks")} variant="outline" className="gap-2 rounded-xl">
          <ListTodo className="w-4 h-4" />
          View All Tasks
        </Button>
      </div>

      {/* Progress Ring */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-heading font-semibold">Daily Progress</h2>
            <p className="text-sm text-muted-foreground">Your overall completion rate</p>
          </div>
          <div className="relative w-20 h-20">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 72 72">
              <circle cx="36" cy="36" r="30" fill="none" stroke="currentColor" strokeWidth="5" className="text-muted" />
              <motion.circle
                cx="36" cy="36" r="30" fill="none" stroke="currentColor" strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 30}
                initial={{ strokeDashoffset: 2 * Math.PI * 30 }}
                animate={{
                  strokeDashoffset: 2 * Math.PI * 30 * (1 - (stats?.progress ?? 0) / 100),
                }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="text-primary"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-bold font-heading">{stats?.progress ?? 0}%</span>
            </div>
          </div>
        </div>
        <Progress value={stats?.progress ?? 0} className="h-2 rounded-full" />
      </motion.div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -2 }}
            className="glass-card p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", stat.color)}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
            <div className="text-2xl font-bold font-heading">{stat.value}</div>
            <div className="text-sm text-muted-foreground">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Priority Breakdown & Upcoming Deadlines */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Priority Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <h2 className="font-heading font-semibold mb-4">Priority Breakdown</h2>
          <div className="space-y-3">
            {(["urgent", "high", "medium", "low"] as const).map((p) => {
              const count = stats?.byPriority[p] ?? 0;
              const total = (stats?.byPriority.urgent ?? 0) + (stats?.byPriority.high ?? 0) +
                (stats?.byPriority.medium ?? 0) + (stats?.byPriority.low ?? 0);
              const percentage = total > 0 ? (count / total) * 100 : 0;
              return (
                <div key={p}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className={cn("font-medium capitalize", priorityColors[p].split(" ")[0])}>
                      {priorityLabels[p]}
                    </span>
                    <span className="text-muted-foreground">{count} tasks</span>
                  </div>
                  <Progress
                    value={percentage}
                    className={cn("h-1.5 rounded-full", {
                      "bg-red-100 dark:bg-red-500/20": p === "urgent",
                      "bg-orange-100 dark:bg-orange-500/20": p === "high",
                      "bg-yellow-100 dark:bg-yellow-500/20": p === "medium",
                      "bg-green-100 dark:bg-green-500/20": p === "low",
                    })}
                  />
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Upcoming Deadlines */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold">Upcoming Deadlines</h2>
            <Calendar className="w-4 h-4 text-muted-foreground" />
          </div>
          {stats?.upcomingDeadlines && stats.upcomingDeadlines.length > 0 ? (
            <div className="space-y-3">
              {stats.upcomingDeadlines.map((task) => (
                <motion.div
                  key={task._id}
                  whileHover={{ x: 4 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 cursor-pointer"
                  onClick={() => navigate("/tasks")}
                >
                  <div className={cn("w-2 h-2 rounded-full", task.color ? `bg-[${task.color}]` : "bg-primary")} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{task.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Due {task.deadline ? new Date(task.deadline).toLocaleDateString("en-US", {
                        month: "short", day: "numeric"
                      }) : "No deadline"}
                    </p>
                  </div>
                  <span className={cn("text-xs px-2 py-1 rounded-full font-medium", priorityColors[task.priority])}>
                    {priorityLabels[task.priority]}
                  </span>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CalendarCheck className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No upcoming deadlines</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-6"
      >
        <h2 className="font-heading font-semibold mb-4">Recent Activity</h2>
        {recentActivity && recentActivity.length > 0 ? (
          <div className="space-y-2">
            {recentActivity.map((log) => (
              <motion.div
                key={log._id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3 p-2 rounded-lg text-sm"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  {log.action.includes("created") ? (
                    <Plus className="w-4 h-4 text-primary" />
                  ) : log.action.includes("completed") ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-blue-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{log.details || log.action}</p>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">
                  {new Date(log._creationTime).toLocaleDateString("en-US", {
                    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
                  })}
                </span>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <TrendingUp className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No activity yet. Start by creating a task!</p>
          </div>
        )}
      </motion.div>

      {/* Floating Add Button */}
      <FloatingAddButton onClick={() => setTaskDialogOpen(true)} />

      {/* Task Dialog */}
      <Dialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
          </DialogHeader>
          <TaskDialog onClose={() => setTaskDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
