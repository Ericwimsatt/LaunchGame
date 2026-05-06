import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    username: v.string(),
    balanceCents: v.number(),
  }).index("by_username", ["username"]),
});
