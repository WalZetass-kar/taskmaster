import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import {
  Bell,
  CheckCircle2,
  Clock,
  Plus,
  AlertCircle,
  Trash2,
  Copy,
} from "lucide-react";
import { useNavigate } from "react-router";

const actionIcons: Record<string, { icon: any; color: string; bg: string }> = {
  task_created: { icon: Plus, color: "text-primary", bg: "bg-primary/10" },
  task_completed: { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50 dark:bg-green-500/10" },
  task_uncompleted: { icon: Clock, color: "text-yellow-500", bg: "bg-yellow-50 dark:bg-yellow-500/10" },
  task_updated: { icon: AlertCircle, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-500/10" },
  task_deleted: { icon: Trash2, color: "text-red-500", bg: "bg-red-50 dark:bg-red-500/10" },
  task_duplicated: { icon: Copy, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-500/10" },
};

export default function Notifications() {
  const navigate = useNavigate();
  const recentActivity = useQuery(api.tasks.getRecentActivity, { limit: 20 });

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold">Notifications</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Your recent activity and updates
        </p>
      </div>

      {/* Activity List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
      >
        {recentActivity && recentActivity.length > 0 ? (
          <div className="space-y-1">
            {recentActivity.map((log, i) => {
              const config = actionIcons[log.action] || {
                icon: Bell,
                color: "text-muted-foreground",
                bg: "bg-muted",
              };
              const Icon = config.icon;
              return (
                <motion.div
                  key={log._id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-start gap-4 p-4 rounded-xl hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => navigate("/tasks")}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${config.bg}`}>
                    <Icon className={`w-5 h-5 ${config.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{log.details || log.action}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(log._creationTime).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
              <Bell className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-heading font-semibold mb-1">No notifications</h3>
            <p className="text-sm text-muted-foreground">
              Your activity will appear here
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
