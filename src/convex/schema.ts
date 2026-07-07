import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);
export type Role = Infer<typeof roleValidator>;

export const PRIORITIES = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent",
} as const;

export const priorityValidator = v.union(
  v.literal(PRIORITIES.LOW),
  v.literal(PRIORITIES.MEDIUM),
  v.literal(PRIORITIES.HIGH),
  v.literal(PRIORITIES.URGENT),
);
export type Priority = Infer<typeof priorityValidator>;

export const STATUSES = {
  NOT_STARTED: "not_started",
  IN_PROGRESS: "in_progress",
  WAITING: "waiting",
  COMPLETED: "completed",
} as const;

export const statusValidator = v.union(
  v.literal(STATUSES.NOT_STARTED),
  v.literal(STATUSES.IN_PROGRESS),
  v.literal(STATUSES.WAITING),
  v.literal(STATUSES.COMPLETED),
);
export type Status = Infer<typeof statusValidator>;

export const CATEGORIES = {
  PERSONAL: "personal",
  WORK: "work",
  STUDY: "study",
  ORGANIZATION: "organization",
  FINANCE: "finance",
  HEALTH: "health",
  OTHER: "other",
} as const;

export const categoryValidator = v.union(
  v.literal(CATEGORIES.PERSONAL),
  v.literal(CATEGORIES.WORK),
  v.literal(CATEGORIES.STUDY),
  v.literal(CATEGORIES.ORGANIZATION),
  v.literal(CATEGORIES.FINANCE),
  v.literal(CATEGORIES.HEALTH),
  v.literal(CATEGORIES.OTHER),
);
export type Category = Infer<typeof categoryValidator>;

const schema = defineSchema(
  {
    ...authTables,

    users: defineTable({
      name: v.optional(v.string()),
      image: v.optional(v.string()),
      email: v.optional(v.string()),
      emailVerificationTime: v.optional(v.number()),
      isAnonymous: v.optional(v.boolean()),
      role: v.optional(roleValidator),
      theme: v.optional(v.union(v.literal("light"), v.literal("dark"), v.literal("system"))),
      language: v.optional(v.union(v.literal("id"), v.literal("en"))),
      bio: v.optional(v.string()),
    }).index("email", ["email"]),

    tasks: defineTable({
      userId: v.id("users"),
      title: v.string(),
      description: v.optional(v.string()),
      priority: priorityValidator,
      status: statusValidator,
      category: categoryValidator,
      deadline: v.optional(v.number()),
      reminder: v.optional(v.number()),
      color: v.optional(v.string()),
      isCompleted: v.boolean(),
      isPinned: v.boolean(),
      isArchived: v.boolean(),
      order: v.number(),
      note: v.optional(v.string()),
    })
      .index("by_user", ["userId"])
      .index("by_user_status", ["userId", "status"])
      .index("by_user_priority", ["userId", "priority"])
      .index("by_user_deadline", ["userId", "deadline"])
      .index("by_user_completed", ["userId", "isCompleted"])
      .index("by_user_pinned", ["userId", "isPinned"])
      .index("by_user_archived", ["userId", "isArchived"])
      .index("by_user_category", ["userId", "category"]),

    checklists: defineTable({
      taskId: v.id("tasks"),
      title: v.string(),
      completed: v.boolean(),
    })
      .index("by_task", ["taskId"]),

    attachments: defineTable({
      taskId: v.id("tasks"),
      fileUrl: v.string(),
      fileName: v.optional(v.string()),
      fileSize: v.optional(v.number()),
    })
      .index("by_task", ["taskId"]),

    activityLogs: defineTable({
      userId: v.id("users"),
      action: v.string(),
      details: v.optional(v.string()),
      taskId: v.optional(v.id("tasks")),
    })
      .index("by_user", ["userId"])
      .index("by_user_created", ["userId", "_creationTime"]),
  },
  {
    schemaValidation: false,
  },
);

export default schema;
