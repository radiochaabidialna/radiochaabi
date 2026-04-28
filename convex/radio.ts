import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { paginationOptsValidator } from "convex/server";

// --- MUTATIONS D'INSERTION (MIGRATION) ---

export const insertCategorie = mutation({
  args: { mysql_id: v.number(), nom: v.string() },
  handler: async (ctx, args) => { await ctx.db.insert("categories", args); }
});

export const insertArtiste = mutation({
  args: {
    mysql_id: v.number(), nom: v.string(), bio: v.string(), user_id: v.number(),
    image: v.string(), categorie_id: v.number(), views: v.number(), likes: v.number(),
    created_at: v.optional(v.string())
  },
  handler: async (ctx, args) => { await ctx.db.insert("artistes", args); }
});

export const insertChanson = mutation({
  args: {
    mysql_id: v.number(), titre: v.string(), user_id: v.number(), artiste_mysql_id: v.number(),
    image: v.string(), audio: v.string(), categorie_id: v.number(), views: v.number(), likes: v.number(),
    created_at: v.optional(v.string())
  },
  handler: async (ctx, args) => { await ctx.db.insert("chansons", args); }
});

export const insertCommentaire = mutation({
  args: {
    mysql_id: v.number(), nom: v.string(), email: v.string(), message: v.string(),
    rating: v.number(), created_at: v.optional(v.string())
  },
  handler: async (ctx, args) => { await ctx.db.insert("commentaires", args); }
});

export const insertContact = mutation({
  args: {
    mysql_id: v.number(), nom: v.string(), email: v.string(), phone: v.string(),
    message: v.string(), sujet: v.string(), created_at: v.optional(v.string())
  },
  handler: async (ctx, args) => { await ctx.db.insert("contacts", args); }
});

export const insertEmission = mutation({
  args: {
    mysql_id: v.number(), numero_emission: v.number(), titre: v.string(), description: v.string(),
    image: v.string(), audio: v.string(), categorie_id: v.number(), animateur_id: v.number(),
    views: v.number(), likes: v.number(), date_emission: v.optional(v.string()),
    date_creation: v.optional(v.string()), date_modification: v.optional(v.string())
  },
  handler: async (ctx, args) => { await ctx.db.insert("emissions", args); }
});

export const insertInterview = mutation({
  args: {
    mysql_id: v.number(), artiste_nom: v.string(), user_id: v.number(), artiste_mysql_id: v.number(),
    image: v.string(), audio: v.string(), categorie_id: v.number(), views: v.number(),
    likes: v.number(), date_interview: v.optional(v.string())
  },
  handler: async (ctx, args) => { await ctx.db.insert("interviews", args); }
});

export const insertDedicace = mutation({
  args: { mysql_id: v.number(), nom: v.string(), pour: v.string(), description: v.string(), likes: v.number(), created_at: v.optional(v.string()) },
  handler: async (ctx, args) => { await ctx.db.insert("dedicaces", args); }
});

export const insertBouqalla = mutation({
  args: { mysql_id: v.number(), num: v.number(), arabe: v.string(), phonetic: v.string(), francais: v.string() },
  handler: async (ctx, args) => { await ctx.db.insert("bouqalla", args); }
});

export const insertEmissionInvite = mutation({
  args: {
    mysql_id: v.number(), emission_id: v.number(), artiste_id: v.optional(v.number()),
    invite_externe_nom: v.optional(v.string()), invite_externe_type: v.optional(v.string()),
    invite_externe_image: v.optional(v.string()), invite_externe_bio: v.optional(v.string()),
    ordre: v.number(), created_at: v.optional(v.string())
  },
  handler: async (ctx, args) => { await ctx.db.insert("emission_invites", args); }
});

export const insertEmissionComment = mutation({
  args: {
    mysql_id: v.number(), emission_id: v.number(), nom: v.string(),
    email: v.optional(v.string()), message: v.string(), created_at: v.optional(v.string())
  },
  handler: async (ctx, args) => { await ctx.db.insert("emission_comments", args); }
});

export const insertEmissionRating = mutation({
  args: {
    mysql_id: v.number(), emission_id: v.number(), rating: v.number(),
    user_ip: v.optional(v.string()), created_at: v.optional(v.string())
  },
  handler: async (ctx, args) => { await ctx.db.insert("emission_ratings", args); }
});

export const insertUser = mutation({
  args: {
    mysql_id: v.number(), nom: v.string(), email: v.string(), password: v.string(),
    image: v.string(), role: v.string(), created_at: v.optional(v.string())
  },
  handler: async (ctx, args) => { await ctx.db.insert("users", args); }
});

export const insertEmissionView = mutation({
  args: {
    emission_id: v.number(), user_ip: v.string(), created_at: v.number()
  },
  handler: async (ctx, args) => { await ctx.db.insert("emission_views", args); }
});

export const insertEmissionLike = mutation({
  args: {
    emission_id: v.number(), user_ip: v.string(), created_at: v.number()
  },
  handler: async (ctx, args) => { await ctx.db.insert("emission_likes", args); }
});

// --- INTERACTIONS ---

export const incrementView = mutation({
  args: { table: v.string(), id: v.any() },
  returns: v.null(),
  handler: async (ctx, args) => {
    console.log(`Incrementing views for ${args.table} (${args.id})`);
    const doc = await ctx.db.get(args.id) as any;
    if (doc) {
      await ctx.db.patch(args.id, { views: (doc.views || 0) + 1 });
      
      if (args.table === "emissions" && doc.mysql_id) {
        await ctx.db.insert("emission_views", {
          emission_id: doc.mysql_id,
          user_ip: "Client-Side",
          created_at: Date.now(),
        });
      }
    } else {
      console.error(`Document not found for id ${args.id} in table ${args.table}`);
    }
    return null;
  }
});

export const toggleLike = mutation({
  args: { table: v.string(), id: v.any() },
  returns: v.null(),
  handler: async (ctx, args) => {
    console.log(`Toggling like for ${args.table} (${args.id})`);
    const doc = await ctx.db.get(args.id) as any;
    if (doc) {
      await ctx.db.patch(args.id, { likes: (doc.likes || 0) + 1 });
    } else {
      console.error(`Document not found for id ${args.id} in table ${args.table}`);
    }
    return null;
  }
});

export const trackEmissionView = mutation({
  args: { emission_id: v.number(), user_ip: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.insert("emission_views", {
      emission_id: args.emission_id,
      user_ip: args.user_ip,
      created_at: Date.now(),
    });
    const em = await ctx.db.query("emissions")
      .withIndex("by_mysql_id", q => q.eq("mysql_id", args.emission_id))
      .first();
    if (em) {
      await ctx.db.patch(em._id, { views: (em.views || 0) + 1 });
    }
    return null;
  }
});

export const toggleEmissionLike = mutation({
  args: { emission_id: v.number(), user_ip: v.string() },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("emission_likes")
      .withIndex("by_emission_and_ip", q => q.eq("emission_id", args.emission_id).eq("user_ip", args.user_ip))
      .first();

    const em = await ctx.db.query("emissions")
      .withIndex("by_mysql_id", q => q.eq("mysql_id", args.emission_id))
      .first();

    if (existing) {
      await ctx.db.delete(existing._id);
      if (em) await ctx.db.patch(em._id, { likes: Math.max(0, (em.likes || 0) - 1) });
      return false;
    } else {
      await ctx.db.insert("emission_likes", {
        emission_id: args.emission_id,
        user_ip: args.user_ip,
        created_at: Date.now(),
      });
      if (em) await ctx.db.patch(em._id, { likes: (em.likes || 0) + 1 });
      return true;
    }
  }
});

// --- CRUD ADMIN ---

export const listAll = query({
  args: { table: v.string() },
  returns: v.array(v.any()),
  handler: async (ctx, args) => {
    const docs = await ctx.db.query(args.table as any).order("desc").collect();
    
    if (args.table === "emissions") {
      return await Promise.all(docs.map(async (em) => {
        const invites = await ctx.db.query("emission_invites")
          .withIndex("by_emission", (q) => q.eq("emission_id", em.mysql_id))
          .collect();
        const guests = await Promise.all(invites.map(async (i) => {
          const artisteId = i.artiste_id;
          if (artisteId && artisteId !== 0) {
            const a = await ctx.db.query("artistes").withIndex("by_mysql_id", q => q.eq("mysql_id", artisteId)).first();
            return a?.nom || i.invite_externe_nom || "Invité";
          }
          return i.invite_externe_nom || "Invité";
        }));
        return { ...em, guest_names: guests.length > 0 ? guests.join(", ") : "Aucun invité" };
      }));
    }

    if (args.table === "emission_invites") {
      return await Promise.all(docs.map(async (inv) => {
        const em = await ctx.db.query("emissions").withIndex("by_mysql_id", q => q.eq("mysql_id", inv.emission_id)).first();
        const artisteId = inv.artiste_id;
        const art = artisteId ? await ctx.db.query("artistes").withIndex("by_mysql_id", q => q.eq("mysql_id", artisteId)).first() : null;
        return { ...inv, emission_title: em?.titre || `Emission #${inv.emission_id}`, artist_name: art?.nom || inv.invite_externe_nom || "Invité" };
      }));
    }
    
    if (args.table === "emission_views") {
      return await Promise.all(docs.map(async (v) => {
        const em = await ctx.db.query("emissions").withIndex("by_mysql_id", q => q.eq("mysql_id", v.emission_id)).first();
        return { ...v, emission_title: em?.titre || `Emission #${v.emission_id}` };
      }));
    }
    
    return docs;
  }
});

export const saveEmissionWithGuests = mutation({
  args: {
    id: v.optional(v.id("emissions")),
    data: v.any(),
    guests: v.array(v.object({
      artiste_id: v.optional(v.number()),
      invite_externe_nom: v.optional(v.string()),
      invite_externe_type: v.optional(v.string()),
      invite_externe_image: v.optional(v.string()),
      invite_externe_bio: v.optional(v.string()),
      ordre: v.number(),
    }))
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const numericFields = ['numero_emission', 'views', 'likes', 'categorie_id', 'animateur_id'];
    const processedData = { ...args.data };
    for (const f of numericFields) {
      if (processedData[f] !== undefined) processedData[f] = Number(processedData[f]);
    }

    let emissionMysqlId = processedData.mysql_id;
    let emissionId = args.id;

    if (emissionId) {
      await ctx.db.patch(emissionId, processedData);
      const em = await ctx.db.get(emissionId);
      emissionMysqlId = em?.mysql_id;
    } else {
      if (!emissionMysqlId) emissionMysqlId = Date.now();
      emissionId = await ctx.db.insert("emissions", { ...processedData, mysql_id: emissionMysqlId });
    }

    // Replace guests
    const existingInvites = await ctx.db.query("emission_invites")
      .withIndex("by_emission", q => q.eq("emission_id", emissionMysqlId))
      .collect();
    for (const inv of existingInvites) await ctx.db.delete(inv._id);

    for (const g of args.guests) {
      await ctx.db.insert("emission_invites", {
        ...g,
        emission_id: emissionMysqlId,
        mysql_id: Date.now() + Math.random(),
        created_at: new Date().toISOString()
      });
    }
    return null;
  }
});

export const listAllPaginated = query({
  args: { table: v.string(), paginationOpts: paginationOptsValidator },
  returns: v.any(),
  handler: async (ctx, args) => {
    return await ctx.db.query(args.table as any).order("desc").paginate(args.paginationOpts);
  }
});

export const removeDoc = mutation({
  args: { table: v.string(), id: v.any() },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return null;
  }
});

export const saveItem = mutation({
  args: { table: v.string(), id: v.optional(v.any()), data: v.any() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const numericFields = [
      'mysql_id', 'views', 'likes', 'categorie_id', 'user_id', 
      'artiste_mysql_id', 'numero_emission', 'animateur_id', 
      'num', 'rating', 'emission_id', 'artiste_id', 'ordre'
    ];

    const processedData = { ...args.data };
    for (const field of numericFields) {
      if (processedData[field] !== undefined && processedData[field] !== null) {
        processedData[field] = Number(processedData[field]);
      }
    }

    if (args.id) {
      await ctx.db.patch(args.id, processedData);
    } else {
      await ctx.db.insert(args.table as any, { 
        ...processedData, 
        mysql_id: processedData.mysql_id || Date.now() 
      });
    }
    return null;
  }
});

// --- FILE STORAGE ---

export const generateUploadUrl = mutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const getFileUrl = query({
  args: { storageId: v.id("_storage") },
  returns: v.union(v.string(), v.null()),
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});

// --- OPTIONS FOR ADMIN SELECTS ---

export const getOptions = query({
  args: { table: v.string() },
  returns: v.array(v.object({ id: v.any(), label: v.string() })),
  handler: async (ctx, args) => {
    const docs = await ctx.db.query(args.table as any).collect();
    return docs.map(d => ({
      id: d.mysql_id || d._id,
      label: (d.artiste_nom || d.nom || d.titre || d.email || d.arabe || d._id).substring(0, 50)
    }));
  }
});

// --- SEARCH ---

export const searchArtistes = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    if (args.query.trim().length < 2) return [];
    return await ctx.db
      .query("artistes")
      .withSearchIndex("search_nom", (q) => q.search("nom", args.query))
      .take(20);
  }
});

export const searchInterviews = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    if (args.query.trim().length < 2) return [];
    return await ctx.db
      .query("interviews")
      .withSearchIndex("search_artiste", (q) => q.search("artiste_nom", args.query))
      .take(20);
  }
});

export const globalSearch = query({
  args: { query: v.string() },
  returns: v.object({
    artists: v.array(v.any()),
    songs: v.array(v.any()),
  }),
  handler: async (ctx, args) => {
    if (args.query.length < 2) return { artists: [], songs: [] };
    
    const artists = await ctx.db
      .query("artistes")
      .withSearchIndex("search_nom", (q) => q.search("nom", args.query))
      .take(10);
      
    const songs = await ctx.db
      .query("chansons")
      .withSearchIndex("search_titre", (q) => q.search("titre", args.query))
      .take(10);
      
    const songsWithArtists = await Promise.all(songs.map(async (song) => {
      const artist = await ctx.db.query("artistes")
        .withIndex("by_mysql_id", (q) => q.eq("mysql_id", song.artiste_mysql_id))
        .first();
      return { ...song, artist_name: artist?.nom || "Artiste Inconnu", artiste_id: artist?._id };
    }));

    return { artists, songs: songsWithArtists };
  }
});

// --- FRONTEND QUERIES ---

export const listInterviews = query({
  args: {},
  returns: v.array(v.any()),
  handler: async (ctx) => {
    return await ctx.db.query("interviews").order("desc").collect();
  }
});

export const listInterviewsByArtist = query({
  args: { artistId: v.id("artistes") },
  returns: v.array(v.any()),
  handler: async (ctx, args) => {
    const artist = await ctx.db.get(args.artistId);
    if (!artist) return [];
    return await ctx.db.query("interviews")
      .withIndex("idx_artiste_mysql_id", (q) => q.eq("artiste_mysql_id", artist.mysql_id))
      .collect();
  }
});

export const listSongsByArtist = query({
  args: { artistId: v.id("artistes") },
  returns: v.array(v.any()),
  handler: async (ctx, args) => {
    const artist = await ctx.db.get(args.artistId);
    if (!artist) return [];
    return await ctx.db.query("chansons")
      .withIndex("by_artiste_mysql_id", (q) => q.eq("artiste_mysql_id", artist.mysql_id))
      .collect();
  }
});

export const getArtist = query({
  args: { id: v.id("artistes") },
  returns: v.union(v.any(), v.null()),
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  }
});

export const getHomeData = query({
  args: {},
  returns: v.object({
    featuredArtists: v.array(v.any()),
    latestArtists: v.array(v.any()),
    recentSongs: v.array(v.any()),
    categories: v.array(v.any()),
    recentEmissions: v.array(v.any()),
    latestBouqallas: v.array(v.any()),
    latestDedicaces: v.array(v.any()),
    recentInterviews: v.array(v.any()),
    latestCommentaires: v.array(v.any()),
  }),
  handler: async (ctx) => {
    const categories = await ctx.db.query("categories").collect();
    // Patrimoine: Les plus vus
    const featuredArtists = await ctx.db.query("artistes").withIndex("idx_artistes_views").order("desc").take(8);
    // Nouveautés: Les derniers ajouts
    const latestArtists = await ctx.db.query("artistes").order("desc").take(6);
    
    const recentSongs = await ctx.db.query("chansons").order("desc").take(8);
    const recentEmissionsRaw = await ctx.db.query("emissions").order("desc").take(4);
    
    const recentEmissions = await Promise.all(recentEmissionsRaw.map(async (em) => {
      const invites = await ctx.db.query("emission_invites")
        .withIndex("by_emission", (q) => q.eq("emission_id", em.mysql_id))
        .collect();
      const guestDetails = await Promise.all(invites.map(async (invite) => {
        if (invite.artiste_id && invite.artiste_id !== 0) {
           const artist = await ctx.db.query("artistes").withIndex("by_mysql_id", q => q.eq("mysql_id", invite.artiste_id!)).first();
           if (artist) return { nom: artist.nom, type: 'internal', _id: artist._id };
        }
        return { nom: invite.invite_externe_nom || "Invité", type: 'external' };
      }));
      return { ...em, guests: guestDetails };
    }));
    
    const songsWithArtists = await Promise.all(recentSongs.map(async (song) => {
      const artist = await ctx.db.query("artistes")
        .withIndex("by_mysql_id", (q) => q.eq("mysql_id", song.artiste_mysql_id))
        .first();
      return { ...song, artist_name: artist?.nom || "Artiste Inconnu" };
    }));

    const latestBouqallas = await ctx.db.query("bouqalla").order("desc").take(3);
    const latestDedicaces = await ctx.db.query("dedicaces").order("desc").take(3);
    const recentInterviews = await ctx.db.query("interviews").order("desc").take(4);
    const latestCommentaires = await ctx.db.query("commentaires").order("desc").take(3);

    return { 
      featuredArtists, 
      latestArtists,
      recentSongs: songsWithArtists, 
      categories, 
      recentEmissions, 
      latestBouqallas, 
      latestDedicaces,
      recentInterviews,
      latestCommentaires
    };
  },
});

export const getPopularData = query({
  args: {},
  handler: async (ctx) => {
    // Sort strictly by views as requested by user
    const songs = await ctx.db.query("chansons").withIndex("idx_chansons_views").order("desc").take(5);
    const artists = await ctx.db.query("artistes").withIndex("idx_artistes_views").order("desc").take(6);
    const emissions = await ctx.db.query("emissions").order("desc").take(20); 

    const sortedEmissions = [...emissions].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 3);

    const songsWithArtists = await Promise.all(songs.map(async (song) => {
      const artist = await ctx.db.query("artistes")
        .withIndex("by_mysql_id", (q) => q.eq("mysql_id", song.artiste_mysql_id))
        .first();
      return { ...song, artist_name: artist?.nom || "Artiste Inconnu" };
    }));

    return { topSongs: songsWithArtists, topArtists: artists, topEmissions: sortedEmissions };
  }
});

// --- PAGINATED QUERIES ---

export const listArtistesPaginated = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    return await ctx.db.query("artistes").order("desc").paginate(args.paginationOpts);
  }
});

export const listSongsPaginated = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    const songs = await ctx.db.query("chansons").order("desc").paginate(args.paginationOpts);
    const pageWithArtists = await Promise.all(songs.page.map(async (song) => {
      const artist = await ctx.db.query("artistes")
        .withIndex("by_mysql_id", (q) => q.eq("mysql_id", song.artiste_mysql_id))
        .first();
      return { ...song, artist_name: artist?.nom || "Artiste Inconnu" };
    }));
    return { ...songs, page: pageWithArtists };
  }
});

export const listEmissionsPaginated = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    const emissions = await ctx.db.query("emissions").order("desc").paginate(args.paginationOpts);
    const pageWithDetails = await Promise.all(emissions.page.map(async (em) => {
      const invites = await ctx.db.query("emission_invites")
        .withIndex("by_emission", (q) => q.eq("emission_id", em.mysql_id))
        .collect();
      
      const guestDetails = await Promise.all(invites.map(async (invite) => {
        const artisteId = invite.artiste_id;
        if (artisteId && artisteId !== 0) {
           const artist = await ctx.db.query("artistes")
            .withIndex("by_mysql_id", (q) => q.eq("mysql_id", artisteId))
            .first();
           if (artist) return { ...artist, found: true, type: 'internal' };
        }
        if (invite.invite_externe_nom) {
           return { 
             _id: invite._id, 
             nom: invite.invite_externe_nom, 
             image: invite.invite_externe_image || "", 
             bio: invite.invite_externe_bio || "",
             type_externe: invite.invite_externe_type || "autre",
             found: true, 
             type: 'external' 
           };
        }
        return { nom: "Invité Spécial", found: false };
      }));
      return { ...em, guests: guestDetails };
    }));
    return { ...emissions, page: pageWithDetails };
  }
});

export const listInterviewsPaginated = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    return await ctx.db.query("interviews").order("desc").paginate(args.paginationOpts);
  }
});

export const listBouqallasPaginated = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    return await ctx.db.query("bouqalla").order("desc").paginate(args.paginationOpts);
  }
});

export const listDedicacesPaginated = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    return await ctx.db.query("dedicaces").order("desc").paginate(args.paginationOpts);
  }
});

export const listCommentairesPaginated = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    return await ctx.db.query("commentaires").order("desc").paginate(args.paginationOpts);
  }
});

export const listContactsPaginated = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    return await ctx.db.query("contacts").order("desc").paginate(args.paginationOpts);
  }
});

export const listUsersPaginated = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    return await ctx.db.query("users").order("desc").paginate(args.paginationOpts);
  }
});

export const listEmissionCommentsPaginated = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    return await ctx.db.query("emission_comments").order("desc").paginate(args.paginationOpts);
  }
});

export const listEmissionInvitesPaginated = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    return await ctx.db.query("emission_invites").order("desc").paginate(args.paginationOpts);
  }
});

export const listEmissionRatingsPaginated = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    return await ctx.db.query("emission_ratings").order("desc").paginate(args.paginationOpts);
  }
});

// --- SINGLE DETAILS ---

export const getGuestDetailsByName = query({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const interviews = await ctx.db.query("interviews")
      .withIndex("idx_artiste_nom", (q) => q.eq("artiste_nom", args.name))
      .collect();

    const invites = await ctx.db.query("emission_invites")
      .withIndex("by_externe_nom", (q) => q.eq("invite_externe_nom", args.name))
      .collect();

    const emissions = await Promise.all(invites.map(async (i) => {
        return await ctx.db.query("emissions").withIndex("by_mysql_id", (q) => q.eq("mysql_id", i.emission_id)).first();
    }));

    const bestInvite = invites.find(i => i.invite_externe_bio || i.invite_externe_image);
    
    return {
      nom: args.name,
      bio: bestInvite?.invite_externe_bio || "Cet invité a contribué aux archives sonores de RadioChaabi par sa présence et son expertise.",
      image: bestInvite?.invite_externe_image || "",
      type: bestInvite?.invite_externe_type || "Invité Spécial",
      interviews,
      emissions: emissions.filter(e => e !== null) as any[]
    };
  }
});

export const getArtistDetails = query({
  args: { id: v.id("artistes") },
  handler: async (ctx, args) => {
    const artist = await ctx.db.get(args.id);
    if (!artist) return null;
    const songs = await ctx.db.query("chansons")
      .withIndex("by_artiste_mysql_id", (q) => q.eq("artiste_mysql_id", artist.mysql_id))
      .collect();
    const interviews = await ctx.db.query("interviews")
      .withIndex("idx_artiste_mysql_id", (q) => q.eq("artiste_mysql_id", artist.mysql_id))
      .collect();
    const invites = await ctx.db.query("emission_invites")
      .withIndex("by_artiste", (q) => q.eq("artiste_id", artist.mysql_id))
      .collect();
    const emissions = await Promise.all(invites.map(async (i) => {
        return await ctx.db.query("emissions").withIndex("by_mysql_id", (q) => q.eq("mysql_id", i.emission_id)).first();
    }));
    
    return { 
      ...artist, 
      songs, 
      interviews, 
      emissions: emissions.filter(e => e !== null) 
    };
  }
});

export const getEmissionDetails = query({
  args: { id: v.id("emissions") },
  handler: async (ctx, args) => {
    const em = await ctx.db.get(args.id);
    if (!em) return null;
    
    const invites = await ctx.db.query("emission_invites")
      .withIndex("by_emission", q => q.eq("emission_id", em.mysql_id))
      .collect();
      
    const guestDetails = await Promise.all(invites.map(async (invite) => {
      const artisteId = invite.artiste_id;
      if (artisteId && artisteId !== 0) {
          const artist = await ctx.db.query("artistes")
          .withIndex("by_mysql_id", (q) => q.eq("mysql_id", artisteId))
          .first();
          if (artist) return { ...invite, artist_name: artist.nom, type: 'internal' };
      }
      return { ...invite, artist_name: invite.invite_externe_nom || "Invité", type: 'external' };
    }));

    const comments = await ctx.db.query("emission_comments")
      .withIndex("by_emission", q => q.eq("emission_id", em.mysql_id))
      .collect();

    const ratings = await ctx.db.query("emission_ratings")
      .withIndex("by_emission", q => q.eq("emission_id", em.mysql_id))
      .collect();
      
    return { ...em, guests: guestDetails, comments, ratings };
  }
});

// --- PRESENCE & SEARCH ---

export const clearPresence = mutation({
  args: { userId: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("presence").filter(q => q.eq(q.field("user_id"), args.userId)).first();
    if (existing) await ctx.db.delete(existing._id);
    return null;
  }
});

export const updatePresence = mutation({
  args: { id: v.any(), table: v.string(), title: v.string(), userId: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("presence").filter(q => q.eq(q.field("user_id"), args.userId)).first();
    if (existing) {
      await ctx.db.patch(existing._id, { item_id: args.id, table: args.table, title: args.title, updated_at: Date.now() });
    } else {
      await ctx.db.insert("presence", { item_id: args.id, table: args.table, title: args.title, user_id: args.userId, updated_at: Date.now() });
    }
    const fiveMinutesAgo = Date.now() - 300000;
    const old = await ctx.db.query("presence").withIndex("by_updated_at", q => q.lt("updated_at", fiveMinutesAgo)).collect();
    for (const p of old) await ctx.db.delete(p._id);
    return null;
  }
});

export const getLivePresence = query({
  args: {},
  returns: v.array(v.object({ title: v.string(), table: v.string(), count: v.number() })),
  handler: async (ctx) => {
    const active = await ctx.db.query("presence").collect();
    const groups: Record<string, number> = {};
    const titleMap: Record<string, string> = {};
    active.forEach(p => {
      const key = `${p.table}:${p.item_id}`;
      groups[key] = (groups[key] || 0) + 1;
      titleMap[key] = p.title;
    });
    return Object.entries(groups).map(([key, count]) => ({ title: titleMap[key], table: key.split(':')[0], count }));
  }
});

export const searchEmissions = query({
  args: { query: v.string(), categoryId: v.optional(v.number()), year: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const s = args.query.toLowerCase().trim();
    const queryNum = parseInt(s);
    let emissions = await ctx.db.query("emissions").order("desc").take(400);
    const matches = [];

    for (const em of emissions) {
      if (args.year && em.date_emission && !em.date_emission.includes(args.year)) continue;
      if (!s) { matches.push(em); continue; }

      // MATCH NUMERIQUE STRICT POUR 1 SEUL CHIFFRE
      if (!isNaN(queryNum) && s.length === 1) {
        if (em.numero_emission === queryNum) {
          matches.push(em);
        }
        continue; // On saute les autres tests si c'est un chiffre unique
      }

      // MATCH NUMERIQUE NORMAL
      if (!isNaN(queryNum) && em.numero_emission === queryNum) {
         matches.push(em);
         continue;
      }

      let isMatch = (s.length > 1 && String(em.numero_emission).includes(s)) || (em.description || "").toLowerCase().includes(s) || em.titre.toLowerCase().includes(s);
      
      if (!isMatch) {
        const invites = await ctx.db.query("emission_invites").withIndex("by_emission", q => q.eq("emission_id", em.mysql_id)).collect();
        for (const inv of invites) {
          if ((inv.invite_externe_nom || "").toLowerCase().includes(s)) { isMatch = true; break; }
          if (inv.artiste_id) {
            const art = await ctx.db.query("artistes").withIndex("by_mysql_id", q => q.eq("mysql_id", inv.artiste_id!)).first();
            if (art && art.nom.toLowerCase().includes(s)) { isMatch = true; break; }
          }
        }
      }
      if (isMatch) matches.push(em);
    }
    if (!isNaN(queryNum)) matches.sort((a, b) => a.numero_emission === queryNum ? -1 : (b.numero_emission === queryNum ? 1 : 0));
    return await Promise.all(matches.map(async (em) => {
        const invites = await ctx.db.query("emission_invites").withIndex("by_emission", q => q.eq("emission_id", em.mysql_id)).collect();
        const guests = await Promise.all(invites.map(async (invite) => {
          if (invite.artiste_id && invite.artiste_id !== 0) {
             const artist = await ctx.db.query("artistes").withIndex("by_mysql_id", q => q.eq("mysql_id", invite.artiste_id!)).first();
             if (artist) return { nom: artist.nom, type: 'internal', _id: artist._id };
          }
          return { nom: invite.invite_externe_nom || "Invité", type: 'external' };
        }));
        return { ...em, guests };
    }));
  }
});

export const clearAll = mutation({
  args: {},
  handler: async (ctx) => {
    const tables = ["artistes", "categories", "chansons", "emissions", "interviews", "bouqalla", "dedicaces", "emission_invites", "commentaires", "contacts", "emission_comments", "emission_ratings", "emission_views", "emission_likes", "users", "presence"] as const;
    for (const table of tables) {
      const docs = await ctx.db.query(table).collect();
      for (const d of docs) await ctx.db.delete(d._id);
    }
  }
});

export const getRandomBouqalla = query({
  args: {},
  returns: v.union(v.null(), v.any()),
  handler: async (ctx) => {
    const all = await ctx.db.query("bouqalla").collect();
    if (all.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * all.length);
    return all[randomIndex];
  }
});

export const getAdminStats = query({
  args: {},
  returns: v.any(),
  handler: async (ctx) => {
    const artistes = await ctx.db.query("artistes").collect();
    const chansons = await ctx.db.query("chansons").collect();
    const emissions = await ctx.db.query("emissions").collect();
    const commentaires = await ctx.db.query("commentaires").collect();
    const dedicaces = await ctx.db.query("dedicaces").collect();
    const contacts = await ctx.db.query("contacts").collect();
    
    const totalViews = ([...artistes, ...chansons, ...emissions] as any[]).reduce((acc, curr) => acc + (curr.views || 0), 0);
    const totalLikes = ([...artistes, ...chansons, ...emissions, ...dedicaces] as any[]).reduce((acc, curr) => acc + (curr.likes || 0), 0);
    
    // Top performed items
    const topEmissions = await ctx.db.query("emissions").order("desc").take(5);

    return {
      counts: {
        artistes: artistes.length,
        chansons: chansons.length,
        emissions: emissions.length,
        commentaires: commentaires.length,
        dedicaces: dedicaces.length,
        contacts: contacts.length,
      },
      stats: {
        totalViews,
        totalLikes,
      },
      recentActivity: {
        lastComment: commentaires[0],
        lastDedicace: dedicaces[0],
      }
    };
  }
});
