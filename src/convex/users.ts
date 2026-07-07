import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query, QueryCtx } from "./_generated/server";

/**
 * Get the current signed in user. Returns null if the user is not signed in.
 */
export const currentUser = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    return user;
  },
});

/**
 * Use this function internally to get the current user data.
 */
export const getCurrentUser = async (ctx: QueryCtx) => {
  const userId = await getAuthUserId(ctx);
  if (userId === null) return null;
  return await ctx.db.get(userId);
};

export const updateProfile = mutation({
  args: {
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    bio: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const patchFields: Record<string, any> = {};
    if (args.name !== undefined) patchFields.name = args.name;
    if (args.image !== undefined) patchFields.image = args.image;
    if (args.bio !== undefined) patchFields.bio = args.bio;

    await ctx.db.patch(user._id, patchFields);
    return user._id;
  },
});

export const updateSettings = mutation({
  args: {
    theme: v.optional(v.union(v.literal("light"), v.literal("dark"), v.literal("system"))),
    language: v.optional(v.union(v.literal("id"), v.literal("en"))),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const patchFields: Record<string, any> = {};
    if (args.theme !== undefined) patchFields.theme = args.theme;
    if (args.language !== undefined) patchFields.language = args.language;

    await ctx.db.patch(user._id, patchFields);
    return user._id;
  },
});
