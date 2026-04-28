import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
  ...authTables,

  // Override users table to include existing fields and support auth
  users: defineTable({
    // Auth fields (keep optional)
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),

    // App specific fields from legacy table
    mysql_id: v.optional(v.number()),
    nom: v.optional(v.string()),
    password: v.optional(v.string()),
    role: v.optional(v.string()),
    created_at: v.optional(v.string()),
  }).index("email", ["email"])
    .index("by_mysql_id", ["mysql_id"]),

  artistes: defineTable({
    mysql_id: v.number(),
    nom: v.string(),
    bio: v.string(),
    user_id: v.number(),
    image: v.string(),
    categorie_id: v.number(),
    views: v.number(),
    likes: v.number(),
    created_at: v.optional(v.string()),
  }).index("idx_artists_name", ["nom"])
    .index("idx_artistes_views", ["views"])
    .index("by_mysql_id", ["mysql_id"])
    .searchIndex("search_nom", { searchField: "nom" }),

  categories: defineTable({
    mysql_id: v.number(),
    nom: v.string(),
  }).index("name", ["nom"])
    .index("by_mysql_id", ["mysql_id"]),

  chansons: defineTable({
    mysql_id: v.number(),
    titre: v.string(),
    user_id: v.number(),
    artiste_mysql_id: v.number(),
    image: v.string(),
    audio: v.string(),
    categorie_id: v.number(),
    views: v.number(),
    likes: v.number(),
    created_at: v.optional(v.string()),
  }).index("idx_chansons_views", ["views"])
    .index("by_artiste_mysql_id", ["artiste_mysql_id"])
    .searchIndex("search_titre", { searchField: "titre" }),

  commentaires: defineTable({
    mysql_id: v.number(),
    nom: v.string(),
    email: v.string(),
    message: v.string(),
    rating: v.number(),
    created_at: v.optional(v.string()),
  }),

  contacts: defineTable({
    mysql_id: v.number(),
    nom: v.string(),
    email: v.string(),
    phone: v.string(),
    message: v.string(),
    sujet: v.string(),
    created_at: v.optional(v.string()),
  }),

  dedicaces: defineTable({
    mysql_id: v.number(),
    nom: v.string(),
    pour: v.string(),
    description: v.string(),
    likes: v.number(),
    created_at: v.optional(v.string()),
  }).index("by_mysql_id", ["mysql_id"]),

  emissions: defineTable({
    mysql_id: v.number(),
    numero_emission: v.number(),
    titre: v.string(),
    description: v.string(),
    image: v.string(),
    audio: v.string(),
    categorie_id: v.number(),
    animateur_id: v.number(),
    views: v.number(),
    likes: v.number(),
    date_emission: v.optional(v.string()),
    date_creation: v.optional(v.string()),
    date_modification: v.optional(v.string()),
  }).index("numero_emission", ["numero_emission"])
    .index("by_mysql_id", ["mysql_id"])
    .searchIndex("search_titre", { searchField: "titre" }),

  emission_comments: defineTable({
    mysql_id: v.number(),
    emission_id: v.number(),
    nom: v.string(),
    email: v.optional(v.string()),
    message: v.string(),
    created_at: v.optional(v.string()),
  }).index("by_emission", ["emission_id"]),

  emission_invites: defineTable({
    mysql_id: v.number(),
    emission_id: v.number(),
    artiste_id: v.optional(v.number()), 
    invite_externe_nom: v.optional(v.string()),
    invite_externe_type: v.optional(v.string()),
    invite_externe_image: v.optional(v.string()),
    invite_externe_bio: v.optional(v.string()),
    ordre: v.number(),
    created_at: v.optional(v.string()),
  }).index("by_emission", ["emission_id"])
    .index("by_artiste", ["artiste_id"])
    .index("by_externe_nom", ["invite_externe_nom"]),

  emission_ratings: defineTable({
    mysql_id: v.number(),
    emission_id: v.number(),
    rating: v.number(),
    user_ip: v.optional(v.string()),
    created_at: v.optional(v.string()),
  }).index("by_emission", ["emission_id"]),

  emission_likes: defineTable({
    emission_id: v.number(),
    user_ip: v.string(),
    created_at: v.number(),
  }).index("by_emission", ["emission_id"])
    .index("by_emission_and_ip", ["emission_id", "user_ip"]),

  emission_views: defineTable({
    emission_id: v.number(),
    user_ip: v.string(),
    created_at: v.number(),
  }).index("by_emission", ["emission_id"]),

  presence: defineTable({
    item_id: v.any(), // ID du document (chanson, emission, etc.)
    table: v.string(), // table source
    title: v.string(), // titre pour affichage rapide
    user_id: v.string(), // session ou IP
    updated_at: v.number(),
  }).index("by_updated_at", ["updated_at"]),

  interviews: defineTable({
    mysql_id: v.number(),
    artiste_nom: v.string(),
    user_id: v.number(),
    artiste_mysql_id: v.number(),
    image: v.string(),
    audio: v.string(),
    categorie_id: v.number(),
    views: v.number(),
    likes: v.number(),
    date_interview: v.optional(v.string()),
  }).index("idx_artiste_mysql_id", ["artiste_mysql_id"])
    .index("idx_artiste_nom", ["artiste_nom"])
    .index("by_mysql_id", ["mysql_id"])
    .searchIndex("search_artiste", { searchField: "artiste_nom" }),

  bouqalla: defineTable({
    mysql_id: v.number(),
    num: v.number(),
    arabe: v.string(),
    phonetic: v.string(),
    francais: v.string(),
  }).index("by_mysql_id", ["mysql_id"]),
});
