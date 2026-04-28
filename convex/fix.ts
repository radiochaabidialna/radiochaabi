
import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const fixCounts = mutation({
  args: {},
  handler: async (ctx) => {
    const tables = ["emissions", "interviews", "chansons", "artistes"] as const;
    for (const table of tables) {
      const docs = await ctx.db.query(table).collect();
      for (const d of docs) {
        const update: any = {};
        if (d.views === undefined || d.views === null) update.views = 0;
        if (d.likes === undefined || d.likes === null) update.likes = 0;
        if (Object.keys(update).length > 0) {
          await ctx.db.patch(d._id, update);
        }
      }
    }
  }
});
