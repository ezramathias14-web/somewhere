DROP TABLE IF EXISTS entries;
--> statement-breakpoint
CREATE TABLE places (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  editorial_description TEXT NOT NULL,
  why_we_love_it TEXT NOT NULL,
  category TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Jakarta',
  address TEXT,
  latitude REAL,
  longitude REAL,
  cover_image TEXT,
  gallery TEXT NOT NULL DEFAULT '[]',
  opening_hours TEXT,
  website_url TEXT,
  instagram_url TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  editors_pick INTEGER NOT NULL DEFAULT 0,
  verified INTEGER NOT NULL DEFAULT 0,
  verified_at TEXT,
  price_level INTEGER,
  indoor_outdoor TEXT NOT NULL DEFAULT 'both',
  quietness INTEGER NOT NULL DEFAULT 2,
  atmosphere_tags TEXT NOT NULL DEFAULT '[]',
  best_for TEXT NOT NULL DEFAULT '[]',
  moods TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'published',
  source_note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE moods (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  cover_image TEXT,
  attributes TEXT NOT NULL DEFAULT '[]',
  activities TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE editorial_collections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  editorial_note TEXT NOT NULL DEFAULT '',
  cover_image TEXT,
  place_slugs TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE stories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  dek TEXT NOT NULL,
  body TEXT NOT NULL,
  cover_image TEXT,
  neighborhood TEXT,
  read_minutes INTEGER NOT NULL DEFAULT 4,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE neighborhoods (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  intro TEXT NOT NULL,
  atmosphere TEXT NOT NULL DEFAULT '',
  hero_place_slug TEXT,
  "primary" INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE bookmarks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  place_slug TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE user_collections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  is_public INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE user_collection_places (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  collection_id INTEGER NOT NULL,
  place_slug TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE journal_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  place_slug TEXT,
  place_name TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  visit_date TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE history_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  ref_slug TEXT,
  label TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT,
  place_name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Jakarta',
  category TEXT NOT NULL,
  link TEXT,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE newsletter_subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX idx_places_neighborhood ON places (neighborhood);
--> statement-breakpoint
CREATE INDEX idx_places_category ON places (category);
--> statement-breakpoint
CREATE INDEX idx_bookmarks_user ON bookmarks (user_id);
--> statement-breakpoint
CREATE INDEX idx_history_user ON history_events (user_id);
--> statement-breakpoint
CREATE INDEX idx_journal_user ON journal_entries (user_id);
