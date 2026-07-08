import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  ListTodo,
} from "lucide-react";
import { useNavigate } from "react-router";

const priorityConfig: Record<string, { label: string; color: string; bg: string }> = {
  urgent: { label: "Urgent", color: "text-red-500", bg: "bg-red-500" },
  high: { label: "High", color: "text-orange-500", bg: "bg-orange-500" },
  medium: { label: "Medium", color: "text-yellow-500", bg: "bg-yellow-500" },
  low: { label: "Low", color: "text-green-500", bg: "bg-green-500" },
};

const containerVariants = {
  initial: { opacity: 0 },
  animate: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function CalendarPage() {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const tasks = useQuery(api.tasks.getTasks, { isArchived: false });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDay = firstDay.getDay();
  const daysInMonth = lastDay.getDate();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const getTasksForDay = (day: number) => {
    if (!tasks) return [];
    const dateStart = new Date(year, month, day).getTime();
    const dateEnd = dateStart + 24 * 60 * 60 * 1000;
    return tasks.filter((t) => {
      if (!t.deadline) return false;
      return t.deadline >= dateStart && t.deadline < dateEnd;
    });
  };

  const today = new Date();
  const isToday = (day: number) =>
    day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const goToToday = () => setCurrentDate(new Date());

  return (
    <motion.div
      variants={containerVariants}
      initial="initial"
      animate="animate"
      className="max-w-5xl mx-auto space-y-6 pb-20"
    >
      {/* Header */}
      <motion.div variants={cardVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold">Calendar</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Visualize your schedule
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={goToToday}
            className="rounded-xl text-xs h-9"
          >
            Today
          </Button>
          <Button
            onClick={() => navigate("/tasks")}
            variant="outline"
            className="gap-2 rounded-xl"
          >
            <ListTodo className="w-4 h-4" />
            <span className="hidden sm:inline">All Tasks</span>
          </Button>
        </div>
      </motion.div>

      {/* Calendar */}
      <motion.div
        variants={cardVariants}
        className="glass-card p-4 sm:p-6"
      >
        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <Button variant="ghost" size="icon" onClick={prevMonth} className="rounded-xl">
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h2 className="font-heading text-lg sm:text-xl font-semibold">
            {monthNames[month]} {year}
          </h2>
          <Button variant="ghost" size="icon" onClick={nextMonth} className="rounded-xl">
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>

        {/* Day names */}
        <div className="grid grid-cols-7 mb-2">
          {dayNames.map((day) => (
            <div
              key={day}
              className="text-center text-[10px] sm:text-xs font-medium text-muted-foreground py-2"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-px sm:gap-1">
          {/* Previous month days */}
          {Array.from({ length: startDay }).map((_, i) => {
            const day = daysInPrevMonth - startDay + i + 1;
            return (
              <div
                key={`prev-${i}`}
                className="min-h-[60px] sm:min-h-[80px] p-1 rounded-lg bg-muted/20"
              >
                <span className="text-xs text-muted-foreground/30">{day}</span>
              </div>
            );
          })}

          {/* Current month days */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dayTasks = getTasksForDay(day);
            return (
              <motion.div
                key={day}
                whileHover={{ scale: 1.02 }}
                className={cn(
                  "min-h-[60px] sm:min-h-[80px] p-1 rounded-lg border border-transparent hover:border-primary/30 transition-all duration-200 cursor-pointer",
                  isToday(day)
                    ? "bg-primary/10 border-primary/40 shadow-sm"
                    : "hover:bg-muted/50"
                )}
              >
                <span
                  className={cn(
                    "inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 text-[11px] sm:text-xs rounded-full",
                    isToday(day) && "bg-primary text-primary-foreground font-semibold shadow-sm"
                  )}
                >
                  {day}
                </span>
                <div className="mt-0.5 sm:mt-1 space-y-0.5">
                  {dayTasks.slice(0, 2).map((task) => (
                    <div
                      key={task._id}
                      className={cn(
                        "text-[9px] sm:text-[10px] px-1 py-0.5 rounded truncate font-medium leading-tight",
                        priorityConfig[task.priority]?.color,
                        task.isCompleted ? "line-through opacity-50" : "",
                        "bg-muted/60"
                      )}
                      title={task.title}
                    >
                      {task.title}
                    </div>
                  ))}
                  {dayTasks.length > 2 && (
                    <div className="text-[9px] sm:text-[10px] text-muted-foreground px-1 font-medium">
                      +{dayTasks.length - 2} more
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}

          {/* Next month days to fill grid */}
          {Array.from({
            length: (7 - ((startDay + daysInMonth) % 7)) % 7,
          }).map((_, i) => (
            <div
              key={`next-${i}`}
              className="min-h-[60px] sm:min-h-[80px] p-1 rounded-lg bg-muted/20"
            >
              <span className="text-xs text-muted-foreground/30">{i + 1}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Upcoming Tasks */}
      <motion.div
        variants={cardVariants}
        className="glass-card p-5 sm:p-6"
      >
        <h2 className="font-heading font-semibold mb-4">Upcoming Tasks</h2>
        {tasks && tasks.filter((t) => t.deadline && !t.isCompleted).length > 0 ? (
          <div className="space-y-1 sm:space-y-2">
            {tasks
              .filter((t) => t.deadline && !t.isCompleted)
              .sort((a, b) => (a.deadline ?? Infinity) - (b.deadline ?? Infinity))
              .slice(0, 8)
              .map((task, i) => (
                <motion.div
                  key={task._id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ x: 4 }}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => navigate("/tasks")}
                >
                  <div className={cn("w-2 h-2 rounded-full shrink-0", priorityConfig[task.priority]?.bg)} />
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-sm font-medium truncate", task.isCompleted && "line-through")}>
                      {task.title}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0 whitespace-nowrap">
                    {task.deadline
                      ? new Date(task.deadline).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      : ""}
                  </span>
                </motion.div>
              ))}
          </div>
        ) : (
          <div className="text-center py-8 sm:py-12">
            <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
              <CalendarIcon className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">No upcoming tasks with deadlines</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
