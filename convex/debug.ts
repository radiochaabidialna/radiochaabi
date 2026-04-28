import { query } from "./_generated/server";

export const checkTopSongs = query({
  args: {},
  handler: async (ctx) => {
    const songs = await ctx.db.query("chansons").withIndex("idx_chansons_views").order("desc").take(10);
    return songs.map(s => ({ titre: s.titre, views: s.views, likes: s.likes }));
  }
});

export const checkViews = query({
  args: {},
  handler: async (ctx) => {
    const songs = await ctx.db.query("chansons").collect();
    const sorted = songs.sort((a, b) => (b.views || 0) - (a.views || 0));
    return sorted.slice(0, 10).map(s => ({ titre: s.titre, views: s.views }));
  }
});
