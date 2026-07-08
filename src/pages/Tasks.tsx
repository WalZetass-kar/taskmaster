import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Circle,
  Copy,
  Flag,
  MoreHorizontal,
  Pencil,
  Pin,
  PinOff,
  Plus,
  Search,
  Trash2,
  Calendar,
  ArrowUpDown,
  Filter,
  ListChecks,
} from "lucide-react";
import { toast } from "sonner";
import TaskDialog from "@/components/TaskDialog";
import { Doc } from "@/convex/_generated/dataModel";

const priorityConfig: Record<string, { label: string; color: string; dot: string }> = {
  urgent: { label: "Urgent", color: "text-red-500 bg-red-50 dark:bg-red-500/10", dot: "bg-red-500" },
  high: { label: "High", color: "text-orange-500 bg-orange-50 dark:bg-orange-500/10", dot: "bg-orange-500" },
  medium: { label: "Medium", color: "text-yellow-500 bg-yellow-50 dark:bg-yellow-500/10", dot: "bg-yellow-500" },
  low: { label: "Low", color: "text-green-500 bg-green-50 dark:bg-green-500/10", dot: "bg-green-500" },
};

const categoryConfig: Record<string, { label: string; color: string }> = {
  personal: { label: "Personal", color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300" },
  work: { label: "Work", color: "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300" },
  study: { label: "Study", color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300" },
  organization: { label: "Organization", color: "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300" },
  finance: { label: "Finance", color: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300" },
  health: { label: "Health", color: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300" },
  other: { label: "Other", color: "bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300" },
};

const taskCardVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, x: -20 },
  hover: { y: -2, transition: { duration: 0.2 } },
};

export default function Tasks() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Doc<"tasks"> | null>(null);

  const tasks = useQuery(api.tasks.getTasks, {
    search: search || undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
    priority: priorityFilter !== "all" ? priorityFilter : undefined,
    category: categoryFilter !== "all" ? categoryFilter : undefined,
    sortBy: sortBy as any,
    isArchived: false,
  });

  const toggleComplete = useMutation(api.tasks.toggleTaskCompletion);
  const togglePin = useMutation(api.tasks.updateTask);
  const deleteTask = useMutation(api.tasks.deleteTask);
  const duplicateTask = useMutation(api.tasks.duplicateTask);

  const handleToggleComplete = async (taskId: any) => {
    try {
      await toggleComplete({ taskId });
      toast.success("Task updated");
    } catch {
      toast.error("Failed to update task");
    }
  };

  const handleTogglePin = async (taskId: any, currentPinned: boolean) => {
    try {
      await togglePin({ taskId, isPinned: !currentPinned });
      toast.success(currentPinned ? "Task unpinned" : "Task pinned");
    } catch {
      toast.error("Failed to update task");
    }
  };

  const handleDelete = async (taskId: any) => {
    try {
      await deleteTask({ taskId });
      toast.success("Task deleted");
    } catch {
      toast.error("Failed to delete task");
    }
  };

  const handleDuplicate = async (taskId: any) => {
    try {
      await duplicateTask({ taskId });
      toast.success("Task duplicated");
    } catch {
      toast.error("Failed to duplicate task");
    }
  };

  const pinnedTasks = tasks?.filter((t) => t.isPinned) ?? [];
  const unpinnedTasks = tasks?.filter((t) => !t.isPinned) ?? [];

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setCategoryFilter("all");
    setSortBy("newest");
  };

  const hasActiveFilters = statusFilter !== "all" || priorityFilter !== "all" || categoryFilter !== "all" || search;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold">My Tasks</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {tasks?.length ?? 0} task{(tasks?.length ?? 0) !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingTask(null);
            setTaskDialogOpen(true);
          }}
          className="gap-2 rounded-xl w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" />
          New Task
        </Button>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks by title or description..."
            className="pl-9 h-10 rounded-xl bg-muted/50 focus:bg-background transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <span className="text-sm">&times;</span>
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[130px] h-8 text-xs rounded-lg">
              <Filter className="w-3 h-3 mr-1 shrink-0" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="not_started">Not Started</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="waiting">Waiting</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>

          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-[130px] h-8 text-xs rounded-lg">
              <Flag className="w-3 h-3 mr-1 shrink-0" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>

          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[130px] h-8 text-xs rounded-lg">
              <ListChecks className="w-3 h-3 mr-1 shrink-0" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="personal">Personal</SelectItem>
              <SelectItem value="work">Work</SelectItem>
              <SelectItem value="study">Study</SelectItem>
              <SelectItem value="organization">Organization</SelectItem>
              <SelectItem value="finance">Finance</SelectItem>
              <SelectItem value="health">Health</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[130px] h-8 text-xs rounded-lg">
              <ArrowUpDown className="w-3 h-3 mr-1 shrink-0" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="deadline">Deadline</SelectItem>
              <SelectItem value="title">Name</SelectItem>
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-8 text-xs rounded-lg text-muted-foreground hover:text-foreground"
            >
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {/* Pinned Tasks */}
      {pinnedTasks.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Pin className="w-4 h-4 text-primary fill-primary" />
            <span className="text-sm font-medium text-muted-foreground">
              Pinned ({pinnedTasks.length})
            </span>
          </div>
          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {pinnedTasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onToggleComplete={handleToggleComplete}
                  onTogglePin={handleTogglePin}
                  onDelete={handleDelete}
                  onDuplicate={handleDuplicate}
                  onEdit={() => setEditingTask(task)}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* All Tasks */}
      <div className="space-y-2">
        {pinnedTasks.length > 0 && unpinnedTasks.length > 0 && (
          <div className="flex items-center gap-2 mb-3 mt-6">
            <ListChecks className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">
              All Tasks ({unpinnedTasks.length})
            </span>
          </div>
        )}
        <AnimatePresence mode="popLayout">
          {unpinnedTasks.length === 0 && pinnedTasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16 sm:py-20"
            >
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-heading font-semibold mb-1 text-lg">
                {hasActiveFilters ? "No matching tasks" : "No tasks yet"}
              </h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-xs mx-auto">
                {hasActiveFilters
                  ? "Try adjusting your search or filters"
                  : "Create your first task to get started"}
              </p>
              {hasActiveFilters ? (
                <Button onClick={clearFilters} variant="outline" className="gap-2 rounded-xl">
                  <Filter className="w-4 h-4" />
                  Clear Filters
                </Button>
              ) : (
                <Button
                  onClick={() => setTaskDialogOpen(true)}
                  variant="outline"
                  className="gap-2 rounded-xl"
                >
                  <Plus className="w-4 h-4" />
                  Create Task
                </Button>
              )}
            </motion.div>
          ) : (
            unpinnedTasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onToggleComplete={handleToggleComplete}
                onTogglePin={handleTogglePin}
                onDelete={handleDelete}
                onDuplicate={handleDuplicate}
                onEdit={() => setEditingTask(task)}
              />
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Task Dialog (Create/Edit) */}
      <Dialog open={taskDialogOpen} onOpenChange={(open) => {
        if (!open) { setEditingTask(null); setTaskDialogOpen(false); }
      }}>
        <DialogContent className="sm:max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {editingTask ? "Edit Task" : "Create New Task"}
            </DialogTitle>
          </DialogHeader>
          <TaskDialog
            onClose={() => { setEditingTask(null); setTaskDialogOpen(false); }}
            initialData={editingTask ? {
              taskId: editingTask._id,
              title: editingTask.title,
              description: editingTask.description,
              priority: editingTask.priority,
              category: editingTask.category,
              status: editingTask.status,
              deadline: editingTask.deadline,
              color: editingTask.color,
              note: editingTask.note,
            } : undefined}
          />
        </DialogContent>
      </Dialog>

      {/* Floating Add Button (mobile) */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={() => setTaskDialogOpen(true)}
        className="fixed bottom-20 right-6 z-40 w-14 h-14 rounded-2xl task-gradient shadow-xl shadow-primary/30 flex items-center justify-center text-white hover:shadow-primary/40 transition-all duration-300 lg:hidden"
        aria-label="Create new task"
      >
        <Plus className="w-6 h-6" />
      </motion.button>
    </div>
  );
}

function TaskCard({
  task,
  onToggleComplete,
  onTogglePin,
  onDelete,
  onDuplicate,
  onEdit,
}: {
  task: Doc<"tasks">;
  onToggleComplete: (id: any) => void;
  onTogglePin: (id: any, pinned: boolean) => void;
  onDelete: (id: any) => void;
  onDuplicate: (id: any) => void;
  onEdit: () => void;
}) {
  const priority = priorityConfig[task.priority] || priorityConfig.medium;
  const category = categoryConfig[task.category] || categoryConfig.other;

  return (
    <motion.div
      layout
      variants={taskCardVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      whileHover="hover"
      className={cn(
        "flex items-start gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl border border-border bg-card hover:shadow-lg hover:border-primary/20 transition-all duration-200 group relative overflow-hidden",
        task.isCompleted && "opacity-60"
      )}
    >
      {/* Left accent bar */}
      <div
        className={cn(
          "absolute left-0 top-2 bottom-2 w-1 rounded-full",
          task.isCompleted ? "bg-green-500" : priority.dot
        )}
      />

      {/* Checkbox */}
      <button
        onClick={() => onToggleComplete(task._id)}
        className="mt-0.5 shrink-0 ml-2"
        aria-label={task.isCompleted ? "Mark as incomplete" : "Mark as complete"}
      >
        {task.isCompleted ? (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <CheckCircle2 className="w-5 h-5 text-green-500" />
          </motion.div>
        ) : (
          <Circle className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors" />
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span
            className={cn(
              "text-sm sm:text-base font-medium leading-snug",
              task.isCompleted && "line-through text-muted-foreground"
            )}
          >
            {task.title}
          </span>
          {task.isPinned && (
            <Pin className="w-3 h-3 text-primary fill-primary shrink-0" />
          )}
        </div>

        {task.description && (
          <p className="text-sm text-muted-foreground line-clamp-1 mb-2">
            {task.description}
          </p>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <span className={cn("text-[10px] sm:text-xs px-2 py-0.5 rounded-full font-medium", priority.color)}>
            {priority.label}
          </span>
          <span className={cn("text-[10px] sm:text-xs px-2 py-0.5 rounded-full", category.color)}>
            {category.label}
          </span>
          {task.deadline && (
            <span className="flex items-center gap-1 text-[10px] sm:text-xs text-muted-foreground">
              <Calendar className="w-3 h-3" />
              {new Date(task.deadline).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 sm:opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 rounded-lg hover:bg-accent/50"
            >
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44 rounded-xl">
            <DropdownMenuItem onClick={onEdit} className="cursor-pointer py-2.5 rounded-lg mx-1">
              <Pencil className="mr-3 w-4 h-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onTogglePin(task._id, task.isPinned)}
              className="cursor-pointer py-2.5 rounded-lg mx-1"
            >
              {task.isPinned ? (
                <><PinOff className="mr-3 w-4 h-4" /> Unpin</>
              ) : (
                <><Pin className="mr-3 w-4 h-4" /> Pin</>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDuplicate(task._id)}
              className="cursor-pointer py-2.5 rounded-lg mx-1"
            >
              <Copy className="mr-3 w-4 h-4" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(task._id)}
              className="cursor-pointer py-2.5 rounded-lg mx-1 text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-3 w-4 h-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.div>
  );
}
