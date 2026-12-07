// SOMEWHERE data model (SQLite via Drizzle).
//
// Editorial catalog tables (places, moods, collections, stories,
// neighborhoods) are seeded once from the verified catalog in catalog.ts
// and are read-only for regular users; only the space owner (admin) can
// change publication status. Personal tables (bookmarks, user collections,
// journal, history) are always scoped to ctx.user.id.

import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const places = sqliteTable("places", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  editorialDescription: text("editorial_description").notNull(),
  whyWeLoveIt: text("why_we_love_it").notNull(),
  category: text("category").notNull(),
  neighborhood: text("neighborhood").notNull(),
  city: text("city").notNull().default("Jakarta"),
  address: text("address"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  coverImage: text("cover_image"),
  gallery: text("gallery").notNull().default("[]"),
  openingHours: text("opening_hours"),
  websiteUrl: text("website_url"),
  instagramUrl: text("instagram_url"),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  editorsPick: integer("editors_pick", { mode: "boolean" })
    .notNull()
    .default(false),
  verified: integer("verified", { mode: "boolean" }).notNull().default(false),
  verifiedAt: text("verified_at"),
  priceLevel: integer("price_level"),
  indoorOutdoor: text("indoor_outdoor", {
    enum: ["indoor", "outdoor", "both"],
  })
    .notNull()
    .default("both"),
  quietness: integer("quietness").notNull().default(2), // 1 lively, 2 calm, 3 very quiet
  atmosphereTags: text("atmosphere_tags").notNull().default("[]"),
  bestFor: text("best_for").notNull().default("[]"),
  moods: text("moods").notNull().default("[]"), // JSON array of mood slugs
  status: text("status", { enum: ["published", "archived"] })
    .notNull()
    .default("published"),
  sourceNote: text("source_note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const moods = sqliteTable("moods", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull(),
  description: text("description").notNull(),
  coverImage: text("cover_image"),
  attributes: text("attributes").notNull().default("[]"),
  activities: text("activities").notNull().default("[]"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const editorialCollections = sqliteTable("editorial_collections", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  editorialNote: text("editorial_note").notNull().default(""),
  coverImage: text("cover_image"),
  placeSlugs: text("place_slugs").notNull().default("[]"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const stories = sqliteTable("stories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  dek: text("dek").notNull(),
  body: text("body").notNull(),
  coverImage: text("cover_image"),
  neighborhood: text("neighborhood"),
  readMinutes: integer("read_minutes").notNull().default(4),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const neighborhoods = sqliteTable("neighborhoods", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  intro: text("intro").notNull(),
  atmosphere: text("atmosphere").notNull().default(""),
  heroPlaceSlug: text("hero_place_slug"),
  primary: integer("primary", { mode: "boolean" }).notNull().default(false),
});

export const bookmarks = sqliteTable("bookmarks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull(),
  placeSlug: text("place_slug").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const userCollections = sqliteTable("user_collections", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  isPublic: integer("is_public", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const userCollectionPlaces = sqliteTable("user_collection_places", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  collectionId: integer("collection_id").notNull(),
  placeSlug: text("place_slug").notNull(),
  position: integer("position").notNull().default(0),
});

export const journalEntries = sqliteTable("journal_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull(),
  placeSlug: text("place_slug"),
  placeName: text("place_name").notNull(),
  note: text("note").notNull().default(""),
  visitDate: text("visit_date").notNull(), // YYYY-MM-DD, user-entered
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const historyEvents = sqliteTable("history_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull(),
  kind: text("kind", { enum: ["view", "mood", "search"] }).notNull(),
  refSlug: text("ref_slug"),
  label: text("label").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const submissions = sqliteTable("submissions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id"),
  placeName: text("place_name").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull().default("Jakarta"),
  category: text("category").notNull(),
  link: text("link"),
  reason: text("reason").notNull(),
  status: text("status", { enum: ["pending", "approved", "rejected"] })
    .notNull()
    .default("pending"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const newsletterSubscribers = sqliteTable("newsletter_subscribers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
