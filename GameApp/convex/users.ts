import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const STARTING_BALANCE_CENTS = 1000;
const ALLOWED_ENTRY_AMOUNTS_CENTS = [5, 10, 25, 50, 100];

function normalizeUsername(username: string) {
  return username.trim();
}

export const upsertByUsername = mutation({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    const username = normalizeUsername(args.username);

    if (!username) {
      throw new Error("Username is required.");
    }

    const existing = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", username))
      .unique();

    if (existing) {
      return existing;
    }

    const userId = await ctx.db.insert("users", {
      username,
      balanceCents: STARTING_BALANCE_CENTS,
    });

    const user = await ctx.db.get(userId);
    if (!user) {
      throw new Error("User creation failed.");
    }

    return user;
  },
});

export const getById = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  },
});

export const addFunds = mutation({
  args: {
    userId: v.id("users"),
    amountCents: v.number(),
  },
  handler: async (ctx, args) => {
    if (!Number.isInteger(args.amountCents) || args.amountCents <= 0) {
      throw new Error("Amount must be a positive value.");
    }

    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new Error("User not found.");
    }

    const nextBalanceCents = user.balanceCents + args.amountCents;
    await ctx.db.patch(args.userId, { balanceCents: nextBalanceCents });

    return {
      ...user,
      balanceCents: nextBalanceCents,
    };
  },
});

export const launchGame = mutation({
  args: {
    userId: v.id("users"),
    entryAmountCents: v.number(),
  },
  handler: async (ctx, args) => {
    if (!ALLOWED_ENTRY_AMOUNTS_CENTS.includes(args.entryAmountCents)) {
      throw new Error("Invalid entry amount.");
    }

    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new Error("User not found.");
    }

    if (user.balanceCents < args.entryAmountCents) {
      throw new Error("Insufficient funds.");
    }

    const nextBalanceCents = user.balanceCents - args.entryAmountCents;
    await ctx.db.patch(args.userId, { balanceCents: nextBalanceCents });

    return {
      ...user,
      balanceCents: nextBalanceCents,
    };
  },
});
