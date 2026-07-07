import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser } from "./users";
import { Doc, Id } from "./_generated/dataModel";

// ─── Queries ─────────────────────────────────────────────────────────────────

export const getTasks = query({
  args: {
    status: v.optional(v.string()),
    priority: v.optional(v.string()),
    category: v.optional(v.string()),
    search: v.optional(v.string()),
    isCompleted: v.optional(v.boolean()),
    isArchived: v.optional(v.boolean()),
    isPinned: v.optional(v.boolean()),
    deadlineBefore: v.optional(v.number()),
    deadlineAfter: v.optional(v.number()),
    sortBy: v.optional(v.union(v.literal("newest"), v.literal("deadline"), v.literal("title"))),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];

    let tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    // Filter by archived status (default to not archived)
    const showArchived = args.isArchived ?? false;
    tasks = tasks.filter((t) => t.isArchived === showArchived);

    // Filter by completion
    if (args.isCompleted !== undefined) {
      tasks = tasks.filter((t) => t.isCompleted === args.isCompleted);
    }

    // Filter by pinned
    if (args.isPinned !== undefined) {
      tasks = tasks.filter((t) => t.isPinned === args.isPinned);
    }

    // Filter by status
    if (args.status) {
      tasks = tasks.filter((t) => t.status === args.status);
    }

    // Filter by priority
    if (args.priority) {
      tasks = tasks.filter((t) => t.priority === args.priority);
    }

    // Filter by category
    if (args.category) {
      tasks = tasks.filter((t) => t.category === args.category);
    }

    // Search by title
    if (args.search) {
      const searchLower = args.search.toLowerCase();
      tasks = tasks.filter((t) =>
        t.title.toLowerCase().includes(searchLower) ||
        (t.description && t.description.toLowerCase().includes(searchLower))
      );
    }

    // Filter by deadline range
    if (args.deadlineBefore !== undefined) {
      tasks = tasks.filter((t) => t.deadline !== undefined && t.deadline <= args.deadlineBefore!);
    }
    if (args.deadlineAfter !== undefined) {
      tasks = tasks.filter((t) => t.deadline !== undefined && t.deadline >= args.deadlineAfter!);
    }

    // Sort
    switch (args.sortBy) {
      case "deadline":
        tasks.sort((a, b) => (a.deadline ?? Infinity) - (b.deadline ?? Infinity));
        break;
      case "title":
        tasks.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "newest":
      default:
        tasks.sort((a, b) => b._creationTime - a._creationTime);
        break;
    }

    if (args.limit && args.limit > 0) {
      tasks = tasks.slice(0, args.limit);
    }

    return tasks;
  },
});

export const getTask = query({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) return null;

    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== user._id) return null;

    return task;
  },
});

export const getTaskWithDetails = query({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) return null;

    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== user._id) return null;

    const checklists = await ctx.db
      .query("checklists")
      .withIndex("by_task", (q) => q.eq("taskId", task._id))
      .collect();

    const attachments = await ctx.db
      .query("attachments")
      .withIndex("by_task", (q) => q.eq("taskId", task._id))
      .collect();

    return { ...task, checklists, attachments };
  },
});

export const getTasksStats = query({
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) return null;

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    const activeTasks = tasks.filter((t) => !t.isArchived);
    const totalTasks = activeTasks.length;
    const completedTasks = activeTasks.filter((t) => t.isCompleted).length;
    const pendingTasks = totalTasks - completedTasks;
    const pinnedTasks = activeTasks.filter((t) => t.isPinned).length;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Upcoming deadlines
    const now = Date.now();
    const upcomingDeadlines = activeTasks
      .filter((t) => !t.isCompleted && t.deadline && t.deadline > now)
      .sort((a, b) => (a.deadline ?? Infinity) - (b.deadline ?? Infinity))
      .slice(0, 5);

    // Tasks by priority
    const byPriority = {
      urgent: activeTasks.filter((t) => t.priority === "urgent" && !t.isCompleted).length,
      high: activeTasks.filter((t) => t.priority === "high" && !t.isCompleted).length,
      medium: activeTasks.filter((t) => t.priority === "medium" && !t.isCompleted).length,
      low: activeTasks.filter((t) => t.priority === "low" && !t.isCompleted).length,
    };

    // Tasks by category
    const byCategory: Record<string, number> = {};
    activeTasks.forEach((t) => {
      byCategory[t.category] = (byCategory[t.category] || 0) + 1;
    });

    // This week's completion
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const thisWeekCompleted = activeTasks.filter(
      (t) => t.isCompleted && t._creationTime >= weekAgo
    ).length;

    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      pinnedTasks,
      progress,
      upcomingDeadlines,
      byPriority,
      byCategory,
      thisWeekCompleted,
    };
  },
});

export const getDailyActivity = query({
  args: { days: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];

    const days = args.days ?? 30;
    const since = Date.now() - days * 24 * 60 * 60 * 1000;

    const logs = await ctx.db
      .query("activityLogs")
      .withIndex("by_user_created", (q) =>
        q.eq("userId", user._id)
      )
      .filter((q) => q.gte(q.field("_creationTime"), since))
      .collect();

    // Group by day
    const daily: Record<string, number> = {};
    logs.forEach((log) => {
      const day = new Date(log._creationTime).toISOString().split("T")[0];
      daily[day] = (daily[day] || 0) + 1;
    });

    // Fill in missing days
    const result = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = date.toISOString().split("T")[0];
      result.push({
        date: key,
        count: daily[key] || 0,
      });
    }

    return result;
  },
});

export const getRecentActivity = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];

    const limit = args.limit ?? 10;

    const logs = await ctx.db
      .query("activityLogs")
      .withIndex("by_user_created", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(limit);

    return logs;
  },
});

// ─── Mutations ───────────────────────────────────────────────────────────────

async function logActivity(
  ctx: any,
  userId: Id<"users">,
  action: string,
  details?: string,
  taskId?: Id<"tasks">,
) {
  await ctx.db.insert("activityLogs", {
    userId,
    action,
    details: details || "",
    taskId,
  });
}

export const createTask = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("urgent")),
    status: v.union(v.literal("not_started"), v.literal("in_progress"), v.literal("waiting"), v.literal("completed")),
    category: v.union(v.literal("personal"), v.literal("work"), v.literal("study"), v.literal("organization"), v.literal("finance"), v.literal("health"), v.literal("other")),
    deadline: v.optional(v.number()),
    reminder: v.optional(v.number()),
    color: v.optional(v.string()),
    note: v.optional(v.string()),
    checklists: v.optional(v.array(v.object({ title: v.string(), completed: v.boolean() }))),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    // Get max order
    const existingTasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();
    const maxOrder = existingTasks.length > 0
      ? Math.max(...existingTasks.map((t) => t.order))
      : 0;

    const taskId = await ctx.db.insert("tasks", {
      userId: user._id,
      title: args.title,
      description: args.description ?? "",
      priority: args.priority,
      status: args.status,
      category: args.category,
      deadline: args.deadline,
      reminder: args.reminder,
      color: args.color ?? "#4F46E5",
      isCompleted: args.status === "completed",
      isPinned: false,
      isArchived: false,
      order: maxOrder + 1,
      note: args.note ?? "",
    });

    // Create checklists
    if (args.checklists && args.checklists.length > 0) {
      for (const checklist of args.checklists) {
        await ctx.db.insert("checklists", {
          taskId,
          title: checklist.title,
          completed: checklist.completed,
        });
      }
    }

    await logActivity(ctx, user._id, "task_created", `Created task: ${args.title}`, taskId);

    return taskId;
  },
});

export const updateTask = mutation({
  args: {
    taskId: v.id("tasks"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("urgent"))),
    status: v.optional(v.union(v.literal("not_started"), v.literal("in_progress"), v.literal("waiting"), v.literal("completed"))),
    category: v.optional(v.union(v.literal("personal"), v.literal("work"), v.literal("study"), v.literal("organization"), v.literal("finance"), v.literal("health"), v.literal("other"))),
    deadline: v.optional(v.number()),
    reminder: v.optional(v.number()),
    color: v.optional(v.string()),
    isCompleted: v.optional(v.boolean()),
    isPinned: v.optional(v.boolean()),
    isArchived: v.optional(v.boolean()),
    note: v.optional(v.string()),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const { taskId, ...fields } = args;
    const task = await ctx.db.get(taskId);
    if (!task || task.userId !== user._id) throw new Error("Task not found");

    // If marking as completed, update status too
    if (fields.isCompleted === true) {
      fields.status = "completed" as const;
    } else if (fields.isCompleted === false && task.isCompleted) {
      fields.status = "not_started" as const;
    }

    await ctx.db.patch(taskId, fields);
    await logActivity(ctx, user._id, "task_updated", `Updated task: ${task.title}`, taskId);

    return taskId;
  },
});

export const toggleTaskCompletion = mutation({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== user._id) throw new Error("Task not found");

    const newCompleted = !task.isCompleted;
    await ctx.db.patch(args.taskId, {
      isCompleted: newCompleted,
      status: newCompleted ? "completed" : "not_started",
    });

    await logActivity(
      ctx,
      user._id,
      newCompleted ? "task_completed" : "task_uncompleted",
      `${newCompleted ? "Completed" : "Reopened"} task: ${task.title}`,
      args.taskId,
    );

    return args.taskId;
  },
});

export const deleteTask = mutation({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== user._id) throw new Error("Task not found");

    // Delete associated checklists
    const checklists = await ctx.db
      .query("checklists")
      .withIndex("by_task", (q) => q.eq("taskId", args.taskId))
      .collect();
    for (const cl of checklists) {
      await ctx.db.delete(cl._id);
    }

    // Delete associated attachments
    const attachments = await ctx.db
      .query("attachments")
      .withIndex("by_task", (q) => q.eq("taskId", args.taskId))
      .collect();
    for (const att of attachments) {
      await ctx.db.delete(att._id);
    }

    await ctx.db.delete(args.taskId);
    await logActivity(ctx, user._id, "task_deleted", `Deleted task: ${task.title}`, args.taskId);

    return args.taskId;
  },
});

export const duplicateTask = mutation({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== user._id) throw new Error("Task not found");

    // Get existing checklists
    const checklists = await ctx.db
      .query("checklists")
      .withIndex("by_task", (q) => q.eq("taskId", args.taskId))
      .collect();

    // Get max order
    const existingTasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();
    const maxOrder = existingTasks.length > 0
      ? Math.max(...existingTasks.map((t) => t.order))
      : 0;

    const newTaskId = await ctx.db.insert("tasks", {
      userId: task.userId,
      title: `${task.title} (Copy)`,
      description: task.description,
      priority: task.priority,
      status: task.status,
      category: task.category,
      deadline: task.deadline,
      reminder: task.reminder,
      color: task.color,
      isCompleted: false,
      isPinned: false,
      isArchived: false,
      order: maxOrder + 1,
      note: task.note,
    });

    // Duplicate checklists
    for (const cl of checklists) {
      await ctx.db.insert("checklists", {
        taskId: newTaskId,
        title: cl.title,
        completed: false,
      });
    }

    await logActivity(ctx, user._id, "task_duplicated", `Duplicated task: ${task.title}`, newTaskId);

    return newTaskId;
  },
});

export const reorderTasks = mutation({
  args: {
    taskIds: v.array(v.object({ id: v.id("tasks"), order: v.number() })),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    for (const { id, order } of args.taskIds) {
      await ctx.db.patch(id, { order });
    }
  },
});

// ─── Checklist Mutations ─────────────────────────────────────────────────────

export const addChecklist = mutation({
  args: {
    taskId: v.id("tasks"),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== user._id) throw new Error("Task not found");

    return await ctx.db.insert("checklists", {
      taskId: args.taskId,
      title: args.title,
      completed: false,
    });
  },
});

export const toggleChecklist = mutation({
  args: {
    checklistId: v.id("checklists"),
  },
  handler: async (ctx, args) => {
    const checklist = await ctx.db.get(args.checklistId);
    if (!checklist) throw new Error("Checklist not found");

    await ctx.db.patch(args.checklistId, {
      completed: !checklist.completed,
    });

    return args.checklistId;
  },
});

export const deleteChecklist = mutation({
  args: {
    checklistId: v.id("checklists"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.checklistId);
    return args.checklistId;
  },
});

export const updateChecklistTitle = mutation({
  args: {
    checklistId: v.id("checklists"),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.checklistId, { title: args.title });
    return args.checklistId;
  },
});

// ─── Activity Log ────────────────────────────────────────────────────────────

export const logActivityAction = mutation({
  args: {
    action: v.string(),
    details: v.optional(v.string()),
    taskId: v.optional(v.id("tasks")),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    await logActivity(ctx, user._id, args.action, args.details, args.taskId);
  },
});
