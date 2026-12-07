// Actions for SOMEWHERE: the verified Jakarta catalog, mood-based
// discovery with an explainable rule-based ranking, personal collections,
// journal, history, submissions, newsletter, and the owner admin panel.

import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import * as schema from "./schema";
import {
CATALOG_COLLECTIONS,
CATALOG_MOODS,
CATALOG_NEIGHBORHOODS,
CATALOG_PLACES,
CATALOG_STORIES,
NEIGHBORHOOD_ATMOSPHERE,
PLACE_EXTRAS,
} from "./catalog";


import type { Ctx } from "@hatch/space-sdk";

// Normalizes the platform viewer (local owner, peer, or share visitor)
// into the identity the personal features are scoped to.
function viewerOf(ctx: Ctx): {
  id: string | null;
  isOwner: boolean;
  name: string | null;
} {
  const v = ctx.viewer;
  if (!v) return { id: null, isOwner: false, name: null };
  if (v.source === "local") {
    return { id: v.userId, isOwner: v.isOwner, name: null };
  }
  if (v.source === "peer") {
    return { id: v.museId, isOwner: false, name: v.name ?? null };
  }
  return { id: `share:${v.tokenId}`, isOwner: v.isOwner, name: null };
}

const VERIFIED_AT = "2026-12-07";
const SOURCE_NOTE =
  "Facts verified against the place's record in Meta's places graph.";

function parseJsonList(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.filter((x): x is string => typeof x === "string");
    }
  } catch {
    /* fall through */
  }
  return [];
}

const placeShape = z.object({
  id: z.number(),
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  editorialDescription: z.string(),
  whyWeLoveIt: z.string(),
  category: z.string(),
  neighborhood: z.string(),
  city: z.string(),
  address: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  coverImage: z.string().nullable(),
  gallery: z.array(z.string()),
  openingHours: z.string().nullable(),
  websiteUrl: z.string().nullable(),
  instagramUrl: z.string().nullable(),
  featured: z.boolean(),
  editorsPick: z.boolean(),
  verified: z.boolean(),
  verifiedAt: z.string().nullable(),
  priceLevel: z.number().nullable(),
  indoorOutdoor: z.string(),
  quietness: z.number(),
  atmosphereTags: z.array(z.string()),
  bestFor: z.array(z.string()),
  moods: z.array(z.string()),
  status: z.string(),
  sourceNote: z.string(),
  createdAt: z.string(),
});

type PlaceRow = typeof schema.places.$inferSelect;
type Place = z.infer<typeof placeShape>;

function toPlace(row: PlaceRow): Place {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    editorialDescription: row.editorialDescription,
    whyWeLoveIt: row.whyWeLoveIt,
    category: row.category,
    neighborhood: row.neighborhood,
    city: row.city,
    address: row.address,
    latitude: row.latitude,
    longitude: row.longitude,
    coverImage: row.coverImage,
    gallery: parseJsonList(row.gallery),
    openingHours: row.openingHours,
    websiteUrl: row.websiteUrl,
    instagramUrl: row.instagramUrl,
    featured: row.featured,
    editorsPick: row.editorsPick,
    verified: row.verified,
    verifiedAt: row.verifiedAt,
    priceLevel: row.priceLevel,
    indoorOutdoor: row.indoorOutdoor,
    quietness: row.quietness,
    atmosphereTags: parseJsonList(row.atmosphereTags),
    bestFor: parseJsonList(row.bestFor),
    moods: parseJsonList(row.moods),
    status: row.status,
    sourceNote: row.sourceNote,
    createdAt: row.createdAt.toISOString(),
  };
}

const moodShape = z.object({
  slug: z.string(),
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  coverImage: z.string().nullable(),
  attributes: z.array(z.string()),
  activities: z.array(z.string()),
  placeCount: z.number(),
});

type MoodRow = typeof schema.moods.$inferSelect;

function toMood(row: MoodRow, placeCount: number): z.infer<typeof moodShape> {
  return {
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    coverImage: row.coverImage,
    attributes: parseJsonList(row.attributes),
    activities: parseJsonList(row.activities),
    placeCount,
  };
}

const collectionShape = z.object({
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  editorialNote: z.string(),
  coverImage: z.string().nullable(),
  placeSlugs: z.array(z.string()),
  placeCount: z.number(),
});

const storyShape = z.object({
  slug: z.string(),
  title: z.string(),
  dek: z.string(),
  body: z.string(),
  coverImage: z.string().nullable(),
  neighborhood: z.string().nullable(),
  readMinutes: z.number(),
  createdAt: z.string(),
});

const neighborhoodShape = z.object({
  slug: z.string(),
  name: z.string(),
  intro: z.string(),
  atmosphere: z.string(),
  heroPlaceSlug: z.string().nullable(),
  primary: z.boolean(),
  placeCount: z.number(),
});

// ---------------------------------------------------------------------------
// Explainable rule-based ranking (spec §6). Weights: mood 35%, activity 25%,
// location 20%, budget 10%, editorial quality 10%. The numeric score is an
// internal ordering device only — it is never returned to the client or
// displayed as a rating. What the reader sees is the list of match reasons.
// ---------------------------------------------------------------------------

interface RankContext {
  moodSlug?: string;
  moodActivities?: string[];
  query?: string;
  neighborhood?: string;
  budget?: number; // max price level 1..3
}

function rankPlace(
  place: Place,
  ctx: RankContext,
): { score: number; reasons: string[] } {
  const reasons: string[] = [];

  let moodScore = 0.5;
  if (ctx.moodSlug) {
    moodScore = place.moods.includes(ctx.moodSlug) ? 1 : 0.05;
    if (moodScore === 1) reasons.push("Chosen for this mood");
  } else if (place.moods.length > 0) {
    moodScore = 0.55;
  }

  let activityScore = 0.4;
  const haystack = [
    place.name,
    place.category,
    place.neighborhood,
    place.description,
    ...place.bestFor,
    ...place.atmosphereTags,
  ]
    .join(" ")
    .toLowerCase();
  if (ctx.query && ctx.query.trim().length > 1) {
    const tokens = ctx.query
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length > 2);
    if (tokens.length > 0) {
      const hits = tokens.filter((t) => haystack.includes(t)).length;
      activityScore = Math.min(1, 0.2 + (hits / tokens.length) * 0.8);
      if (hits > 0) reasons.push("Matches what you searched for");
    }
  } else if (ctx.moodActivities && ctx.moodActivities.length > 0) {
    const acts = ctx.moodActivities.map((a) => a.toLowerCase());
    const joined = [...place.bestFor, ...place.atmosphereTags]
      .join(" ")
      .toLowerCase();
    const hits = acts.filter((a) =>
      a.split(" ").some((w) => w.length > 3 && joined.includes(w)),
    ).length;
    activityScore = Math.min(1, 0.35 + (hits / acts.length) * 0.65);
  }
  if (place.bestFor.length > 0) {
    reasons.push(`Known for: ${place.bestFor.slice(0, 2).join(" · ")}`);
  }

  let locationScore = 0.5;
  if (ctx.neighborhood) {
    locationScore = place.neighborhood === ctx.neighborhood ? 1 : 0.1;
    if (locationScore === 1) reasons.push(`In ${place.neighborhood}`);
  }

  let budgetScore = 0.6;
  if (ctx.budget != null) {
    if (place.priceLevel == null) {
      budgetScore = 0.6;
    } else if (place.priceLevel <= ctx.budget) {
      budgetScore = 1;
      reasons.push("Within your budget");
    } else {
      budgetScore = 0.1;
    }
  }

  let editorialScore = 0.5;
  if (place.featured) editorialScore = 1;
  else if (place.editorsPick) editorialScore = 0.9;
  else if (place.verified) editorialScore = 0.7;
  if (place.editorsPick) reasons.push("An editor's pick");
  if (place.quietness === 3) reasons.push("One of the quieter places in the guide");

  const score =
    moodScore * 0.35 +
    activityScore * 0.25 +
    locationScore * 0.2 +
    budgetScore * 0.1 +
    editorialScore * 0.1;
  return { score, reasons: reasons.slice(0, 3) };
}

const discoveredPlaceShape = placeShape.extend({
  matchReasons: z.array(z.string()),
});

const okResponse = z.object({ ok: z.literal(true) });

export const Actions = {
  importCatalog: defineAction({
    description:
      "Seeds the verified SOMEWHERE Jakarta catalog (moods, neighborhoods, places, collections, stories) if the database is empty. Idempotent: existing rows are never rewritten.",
    request: z.object({}),
    response: z.object({ seeded: z.boolean(), places: z.number() }),
    async handler(ctx): Promise<{ seeded: boolean; places: number }> {
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select({ id: schema.places.id })
        .from(schema.places)
        .limit(1);
      if (existing.length > 0) {
        const all = await db.select({ id: schema.places.id }).from(schema.places);
        return { seeded: false, places: all.length };
      }
      for (let i = 0; i < CATALOG_MOODS.length; i++) {
        const m = CATALOG_MOODS[i];
        if (!m) continue;
        await db.insert(schema.moods).values({
          slug: m.slug,
          name: m.name,
          tagline: m.tagline,
          description: m.description,
          coverImage: m.coverImage,
          attributes: JSON.stringify(m.attributes),
          activities: JSON.stringify(m.activities),
          sortOrder: i,
        });
      }
      for (const n of CATALOG_NEIGHBORHOODS) {
        await db.insert(schema.neighborhoods).values({
          slug: n.slug,
          name: n.name,
          intro: n.intro,
          atmosphere: NEIGHBORHOOD_ATMOSPHERE[n.name] ?? "",
          heroPlaceSlug: n.heroPlaceSlug,
          primary: n.primary,
        });
      }
      for (const p of CATALOG_PLACES) {
        const extras = PLACE_EXTRAS[p.slug] ?? {
          priceLevel: null,
          indoorOutdoor: "both" as const,
          quietness: 2,
          atmosphereTags: [],
          bestFor: [],
          moods: [],
        };
        await db.insert(schema.places).values({
          slug: p.slug,
          name: p.name,
          description: p.description,
          editorialDescription: p.editorialDescription,
          whyWeLoveIt: p.whyWeLoveIt,
          category: p.category,
          neighborhood: p.neighborhood,
          city: "Jakarta",
          address: p.address,
          latitude: p.latitude,
          longitude: p.longitude,
          coverImage: p.coverImage,
          gallery: JSON.stringify(p.gallery),
          openingHours: p.openingHours,
          websiteUrl: p.websiteUrl,
          instagramUrl: p.instagramUrl,
          featured: p.featured,
          editorsPick: p.editorsPick,
          verified: p.verified,
          verifiedAt: p.verified ? VERIFIED_AT : null,
          priceLevel: extras.priceLevel,
          indoorOutdoor: extras.indoorOutdoor,
          quietness: extras.quietness,
          atmosphereTags: JSON.stringify(extras.atmosphereTags),
          bestFor: JSON.stringify(extras.bestFor),
          moods: JSON.stringify(extras.moods),
          status: "published",
          sourceNote: SOURCE_NOTE,
        });
      }
      for (let i = 0; i < CATALOG_COLLECTIONS.length; i++) {
        const c = CATALOG_COLLECTIONS[i];
        if (!c) continue;
        await db.insert(schema.editorialCollections).values({
          slug: c.slug,
          title: c.title,
          description: c.description,
          editorialNote: c.editorialNote,
          coverImage: c.coverImage,
          placeSlugs: JSON.stringify(c.placeSlugs),
          sortOrder: i,
        });
      }
      for (const s of CATALOG_STORIES) {
        await db.insert(schema.stories).values({
          slug: s.slug,
          title: s.title,
          dek: s.dek,
          body: s.body,
          coverImage: s.coverImage,
          neighborhood: s.neighborhood,
          readMinutes: s.readMinutes,
        });
      }
      const all = await db.select({ id: schema.places.id }).from(schema.places);
      return { seeded: true, places: all.length };
    },
  }),

  getViewer: defineAction({
    description: "Returns the current viewer's identity and whether they administer this space.",
    request: z.object({}),
    response: z.object({
      signedIn: z.boolean(),
      isOwner: z.boolean(),
      name: z.string().nullable(),
    }),
    async handler(ctx) {
      const viewer = viewerOf(ctx);
      return {
        signedIn: Boolean(viewer.id),
        isOwner: Boolean(viewer.isOwner),
        name: viewer.name ?? null,
      };
    },
  }),

  getHome: defineAction({
    description: "Returns everything the homepage needs: moods, featured places, collections, stories, and neighborhoods.",
    request: z.object({}),
    response: z.object({
      moods: z.array(moodShape),
      featured: z.array(placeShape),
      editorsPicks: z.array(placeShape),
      collections: z.array(collectionShape),
      stories: z.array(storyShape),
      neighborhoods: z.array(neighborhoodShape),
      placeCount: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const placeRows = await db
        .select()
        .from(schema.places)
        .where(eq(schema.places.status, "published"));
      const places = placeRows.map(toPlace);
      const moodRows = await db
        .select()
        .from(schema.moods)
        .orderBy(asc(schema.moods.sortOrder));
      const moods = moodRows.map((m) =>
        toMood(m, places.filter((p) => p.moods.includes(m.slug)).length),
      );
      const collRows = await db
        .select()
        .from(schema.editorialCollections)
        .orderBy(asc(schema.editorialCollections.sortOrder));
      const collections = collRows.map((c) => {
        const slugs = parseJsonList(c.placeSlugs);
        return {
          slug: c.slug,
          title: c.title,
          description: c.description,
          editorialNote: c.editorialNote,
          coverImage: c.coverImage,
          placeSlugs: slugs,
          placeCount: slugs.length,
        };
      });
      const storyRows = await db
        .select()
        .from(schema.stories)
        .orderBy(desc(schema.stories.createdAt));
      const stories = storyRows.map((s) => ({
        slug: s.slug,
        title: s.title,
        dek: s.dek,
        body: s.body,
        coverImage: s.coverImage,
        neighborhood: s.neighborhood,
        readMinutes: s.readMinutes,
        createdAt: s.createdAt.toISOString(),
      }));
      const hoodRows = await db.select().from(schema.neighborhoods);
      const neighborhoods = hoodRows.map((n) => ({
        slug: n.slug,
        name: n.name,
        intro: n.intro,
        atmosphere: n.atmosphere,
        heroPlaceSlug: n.heroPlaceSlug,
        primary: n.primary,
        placeCount: places.filter((p) => p.neighborhood === n.name).length,
      }));
      return {
        moods,
        featured: places.filter((p) => p.featured).slice(0, 6),
        editorsPicks: places.filter((p) => p.editorsPick).slice(0, 4),
        collections,
        stories,
        neighborhoods,
        placeCount: places.length,
      };
    },
  }),

  listMoods: defineAction({
    description: "Lists all moods with their place counts.",
    request: z.object({}),
    response: z.object({ moods: z.array(moodShape) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const placeRows = await db
        .select()
        .from(schema.places)
        .where(eq(schema.places.status, "published"));
      const places = placeRows.map(toPlace);
      const moodRows = await db
        .select()
        .from(schema.moods)
        .orderBy(asc(schema.moods.sortOrder));
      return {
        moods: moodRows.map((m) =>
          toMood(m, places.filter((p) => p.moods.includes(m.slug)).length),
        ),
      };
    },
  }),

  getMood: defineAction({
    description: "Returns one mood and the published places editorially assigned to it, ranked for that mood.",
    request: z.object({ slug: z.string().min(1).max(80) }),
    response: z.object({
      mood: moodShape.nullable(),
      places: z.array(discoveredPlaceShape),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const moodRows = await db
        .select()
        .from(schema.moods)
        .where(eq(schema.moods.slug, args.slug))
        .limit(1);
      const moodRow = moodRows[0];
      if (!moodRow) return { mood: null, places: [] };
      const placeRows = await db
        .select()
        .from(schema.places)
        .where(eq(schema.places.status, "published"));
      const places = placeRows.map(toPlace);
      const mine = places.filter((p) => p.moods.includes(args.slug));
      const ranked = mine
        .map((p) => ({
          ...p,
          matchReasons: rankPlace(p, {
            moodSlug: args.slug,
            moodActivities: parseJsonList(moodRow.activities),
          }).reasons,
          _s: rankPlace(p, {
            moodSlug: args.slug,
            moodActivities: parseJsonList(moodRow.activities),
          }).score,
        }))
        .sort((a, b) => b._s - a._s)
        .map(({ _s, ...rest }) => rest);
      return { mood: toMood(moodRow, mine.length), places: ranked };
    },
  }),

  discoverPlaces: defineAction({
    description:
      "Searches and filters published places (query, mood, category, neighborhood, budget, indoor/outdoor, quietness) and returns them in explainable recommended order with match reasons.",
    request: z.object({
      query: z.string().max(120).default(""),
      mood: z.string().max(80).optional(),
      category: z.string().max(80).optional(),
      neighborhood: z.string().max(80).optional(),
      budget: z.number().int().min(1).max(3).optional(),
      setting: z.enum(["indoor", "outdoor"]).optional(),
      minQuietness: z.number().int().min(1).max(3).optional(),
      sort: z.enum(["recommended", "name", "newest"]).default("recommended"),
    }),
    response: z.object({
      places: z.array(discoveredPlaceShape),
      categories: z.array(z.string()),
      neighborhoods: z.array(z.string()),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const placeRows = await db
        .select()
        .from(schema.places)
        .where(eq(schema.places.status, "published"));
      let places = placeRows.map(toPlace);
      const categories = [...new Set(places.map((p) => p.category))].sort();
      const neighborhoods = [...new Set(places.map((p) => p.neighborhood))].sort();

      const q = args.query.trim().toLowerCase();
      if (q) {
        places = places.filter((p) =>
          [
            p.name,
            p.category,
            p.neighborhood,
            p.city,
            p.description,
            ...p.bestFor,
            ...p.atmosphereTags,
            ...p.moods,
          ]
            .join(" ")
            .toLowerCase()
            .includes(q),
        );
      }
      if (args.mood) places = places.filter((p) => p.moods.includes(args.mood as string));
      if (args.category) places = places.filter((p) => p.category === args.category);
      if (args.neighborhood)
        places = places.filter((p) => p.neighborhood === args.neighborhood);
      if (args.budget != null)
        places = places.filter(
          (p) => p.priceLevel == null || p.priceLevel <= (args.budget as number),
        );
      if (args.setting)
        places = places.filter(
          (p) => p.indoorOutdoor === args.setting || p.indoorOutdoor === "both",
        );
      if (args.minQuietness != null)
        places = places.filter((p) => p.quietness >= (args.minQuietness as number));

      let moodActivities: string[] | undefined;
      if (args.mood) {
        const moodRows = await db
          .select()
          .from(schema.moods)
          .where(eq(schema.moods.slug, args.mood))
          .limit(1);
        if (moodRows[0]) moodActivities = parseJsonList(moodRows[0].activities);
      }
      const rankCtx: RankContext = {
        moodSlug: args.mood,
        moodActivities,
        query: args.query,
        neighborhood: args.neighborhood,
        budget: args.budget,
      };
      const withReasons = places.map((p) => {
        const r = rankPlace(p, rankCtx);
        return { ...p, matchReasons: r.reasons, _s: r.score };
      });
      if (args.sort === "name") {
        withReasons.sort((a, b) => a.name.localeCompare(b.name));
      } else if (args.sort === "newest") {
        withReasons.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      } else {
        withReasons.sort((a, b) => b._s - a._s);
      }
      return {
        places: withReasons.map(({ _s, ...rest }) => rest),
        categories,
        neighborhoods,
      };
    },
  }),

  surpriseMe: defineAction({
    description:
      "Picks one random published place that respects the given filters, avoiding an immediate repeat, and explains why it matches.",
    request: z.object({
      mood: z.string().max(80).optional(),
      category: z.string().max(80).optional(),
      neighborhood: z.string().max(80).optional(),
      budget: z.number().int().min(1).max(3).optional(),
      excludeSlug: z.string().max(120).optional(),
    }),
    response: z.object({ place: discoveredPlaceShape.nullable() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const placeRows = await db
        .select()
        .from(schema.places)
        .where(eq(schema.places.status, "published"));
      let places = placeRows.map(toPlace);
      if (args.mood) places = places.filter((p) => p.moods.includes(args.mood as string));
      if (args.category) places = places.filter((p) => p.category === args.category);
      if (args.neighborhood)
        places = places.filter((p) => p.neighborhood === args.neighborhood);
      if (args.budget != null)
        places = places.filter(
          (p) => p.priceLevel == null || p.priceLevel <= (args.budget as number),
        );
      const pool = places.filter((p) => p.slug !== args.excludeSlug);
      const usable = pool.length > 0 ? pool : places;
      if (usable.length === 0) return { place: null };
      const pick = usable[Math.floor(Math.random() * usable.length)];
      if (!pick) return { place: null };
      const reasons = rankPlace(pick, {
        moodSlug: args.mood,
        neighborhood: args.neighborhood,
        budget: args.budget,
      }).reasons;
      return { place: { ...pick, matchReasons: reasons } };
    },
  }),

  getPlace: defineAction({
    description: "Returns one place by slug, plus similar published places that share its moods or neighborhood.",
    request: z.object({ slug: z.string().min(1).max(120) }),
    response: z.object({
      place: placeShape.nullable(),
      similar: z.array(placeShape),
      saved: z.boolean(),
    }),
    async handler(ctx, args) {
      const viewer = viewerOf(ctx);
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.places)
        .where(eq(schema.places.slug, args.slug))
        .limit(1);
      const row = rows[0];
      if (!row || (row.status !== "published" && !viewer.isOwner)) {
        return { place: null, similar: [], saved: false };
      }
      const place = toPlace(row);
      const allRows = await db
        .select()
        .from(schema.places)
        .where(eq(schema.places.status, "published"));
      const all = allRows.map(toPlace).filter((p) => p.slug !== place.slug);
      const similar = all
        .map((p) => ({
          p,
          s:
            p.moods.filter((m) => place.moods.includes(m)).length * 2 +
            (p.neighborhood === place.neighborhood ? 1 : 0) +
            (p.category === place.category ? 1 : 0),
        }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .slice(0, 3)
        .map((x) => x.p);
      let saved = false;
      if (viewer.id) {
        const bm = await db
          .select()
          .from(schema.bookmarks)
          .where(
            and(
              eq(schema.bookmarks.userId, viewer.id),
              eq(schema.bookmarks.placeSlug, place.slug),
            ),
          )
          .limit(1);
        saved = bm.length > 0;
      }
      return { place, similar, saved };
    },
  }),

  listCollections: defineAction({
    description: "Lists the editorial collections with their places resolved.",
    request: z.object({}),
    response: z.object({
      collections: z.array(
        collectionShape.extend({ places: z.array(placeShape) }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const collRows = await db
        .select()
        .from(schema.editorialCollections)
        .orderBy(asc(schema.editorialCollections.sortOrder));
      const placeRows = await db
        .select()
        .from(schema.places)
        .where(eq(schema.places.status, "published"));
      const bySlug = new Map(placeRows.map((r) => [r.slug, toPlace(r)]));
      return {
        collections: collRows.map((c) => {
          const slugs = parseJsonList(c.placeSlugs);
          const places = slugs
            .map((s) => bySlug.get(s))
            .filter((p): p is Place => Boolean(p));
          return {
            slug: c.slug,
            title: c.title,
            description: c.description,
            editorialNote: c.editorialNote,
            coverImage: c.coverImage,
            placeSlugs: slugs,
            placeCount: places.length,
            places,
          };
        }),
      };
    },
  }),

  getCollection: defineAction({
    description: "Returns one editorial collection with its places in editorial order.",
    request: z.object({ slug: z.string().min(1).max(80) }),
    response: z.object({
      collection: collectionShape
        .extend({ places: z.array(placeShape) })
        .nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.editorialCollections)
        .where(eq(schema.editorialCollections.slug, args.slug))
        .limit(1);
      const c = rows[0];
      if (!c) return { collection: null };
      const slugs = parseJsonList(c.placeSlugs);
      const placeRows = slugs.length
        ? await db
            .select()
            .from(schema.places)
            .where(inArray(schema.places.slug, slugs))
        : [];
      const bySlug = new Map(placeRows.map((r) => [r.slug, toPlace(r)]));
      const places = slugs
        .map((s) => bySlug.get(s))
        .filter((p): p is Place => p !== undefined && p.status === "published");
      return {
        collection: {
          slug: c.slug,
          title: c.title,
          description: c.description,
          editorialNote: c.editorialNote,
          coverImage: c.coverImage,
          placeSlugs: slugs,
          placeCount: places.length,
          places,
        },
      };
    },
  }),

  getNeighborhood: defineAction({
    description: "Returns one neighborhood guide with its places and related neighborhoods.",
    request: z.object({ slug: z.string().min(1).max(80) }),
    response: z.object({
      neighborhood: neighborhoodShape.nullable(),
      places: z.array(placeShape),
      related: z.array(neighborhoodShape),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.neighborhoods)
        .where(eq(schema.neighborhoods.slug, args.slug))
        .limit(1);
      const n = rows[0];
      if (!n) return { neighborhood: null, places: [], related: [] };
      const placeRows = await db
        .select()
        .from(schema.places)
        .where(eq(schema.places.status, "published"));
      const places = placeRows.map(toPlace);
      const allHoods = await db.select().from(schema.neighborhoods);
      const toHood = (h: typeof schema.neighborhoods.$inferSelect) => ({
        slug: h.slug,
        name: h.name,
        intro: h.intro,
        atmosphere: h.atmosphere,
        heroPlaceSlug: h.heroPlaceSlug,
        primary: h.primary,
        placeCount: places.filter((p) => p.neighborhood === h.name).length,
      });
      return {
        neighborhood: toHood(n),
        places: places.filter((p) => p.neighborhood === n.name),
        related: allHoods
          .filter((h) => h.slug !== n.slug && h.primary)
          .slice(0, 4)
          .map(toHood),
      };
    },
  }),

  getStory: defineAction({
    description: "Returns one editorial story by slug.",
    request: z.object({ slug: z.string().min(1).max(120) }),
    response: z.object({ story: storyShape.nullable() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.stories)
        .where(eq(schema.stories.slug, args.slug))
        .limit(1);
      const s = rows[0];
      if (!s) return { story: null };
      return {
        story: {
          slug: s.slug,
          title: s.title,
          dek: s.dek,
          body: s.body,
          coverImage: s.coverImage,
          neighborhood: s.neighborhood,
          readMinutes: s.readMinutes,
          createdAt: s.createdAt.toISOString(),
        },
      };
    },
  }),

  getMapPlaces: defineAction({
    description: "Returns all published places that have verified coordinates, for the explore map.",
    request: z.object({}),
    response: z.object({ places: z.array(placeShape) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.places)
        .where(eq(schema.places.status, "published"));
      return {
        places: rows
          .map(toPlace)
          .filter((p) => p.latitude != null && p.longitude != null),
      };
    },
  }),

  toggleBookmark: defineAction({
    description: "Saves or unsaves a place for the current viewer.",
    request: z.object({ slug: z.string().min(1).max(120) }),
    response: z.object({ saved: z.boolean() }),
    async handler(ctx, args) {
      const viewer = viewerOf(ctx);
      if (!viewer.id) throw new Error("Sign in to save places.");
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select()
        .from(schema.bookmarks)
        .where(
          and(
            eq(schema.bookmarks.userId, viewer.id),
            eq(schema.bookmarks.placeSlug, args.slug),
          ),
        )
        .limit(1);
      if (existing.length > 0) {
        await db
          .delete(schema.bookmarks)
          .where(eq(schema.bookmarks.id, existing[0]?.id ?? 0));
        return { saved: false };
      }
      await db.insert(schema.bookmarks).values({
        userId: viewer.id,
        placeSlug: args.slug,
      });
      return { saved: true };
    },
  }),

  listSaved: defineAction({
    description: "Lists the current viewer's saved places, newest first.",
    request: z.object({ query: z.string().max(120).default("") }),
    response: z.object({ places: z.array(placeShape) }),
    async handler(ctx, args) {
      const viewer = viewerOf(ctx);
      if (!viewer.id) return { places: [] };
      const db = ctx.db<typeof schema>();
      const bm = await db
        .select()
        .from(schema.bookmarks)
        .where(eq(schema.bookmarks.userId, viewer.id))
        .orderBy(desc(schema.bookmarks.createdAt));
      if (bm.length === 0) return { places: [] };
      const slugs = bm.map((b) => b.placeSlug);
      const rows = await db
        .select()
        .from(schema.places)
        .where(inArray(schema.places.slug, slugs));
      const bySlug = new Map(rows.map((r) => [r.slug, toPlace(r)]));
      let places = slugs
        .map((s) => bySlug.get(s))
        .filter((p): p is Place => Boolean(p));
      const q = args.query.trim().toLowerCase();
      if (q) {
        places = places.filter((p) =>
          [p.name, p.neighborhood, p.category]
            .join(" ")
            .toLowerCase()
            .includes(q),
        );
      }
      return { places };
    },
  }),

  listMyCollections: defineAction({
    description: "Lists the current viewer's personal collections with their places.",
    request: z.object({}),
    response: z.object({
      collections: z.array(
        z.object({
          id: z.number(),
          name: z.string(),
          description: z.string(),
          isPublic: z.boolean(),
          createdAt: z.string(),
          places: z.array(placeShape),
        }),
      ),
    }),
    async handler(ctx) {
      const viewer = viewerOf(ctx);
      if (!viewer.id) return { collections: [] };
      const db = ctx.db<typeof schema>();
      const cols = await db
        .select()
        .from(schema.userCollections)
        .where(eq(schema.userCollections.userId, viewer.id))
        .orderBy(desc(schema.userCollections.createdAt));
      const result = [];
      for (const c of cols) {
        const links = await db
          .select()
          .from(schema.userCollectionPlaces)
          .where(eq(schema.userCollectionPlaces.collectionId, c.id))
          .orderBy(asc(schema.userCollectionPlaces.position));
        const slugs = links.map((l) => l.placeSlug);
        const rows = slugs.length
          ? await db
              .select()
              .from(schema.places)
              .where(inArray(schema.places.slug, slugs))
          : [];
        const bySlug = new Map(rows.map((r) => [r.slug, toPlace(r)]));
        result.push({
          id: c.id,
          name: c.name,
          description: c.description,
          isPublic: c.isPublic,
          createdAt: c.createdAt.toISOString(),
          places: slugs
            .map((s) => bySlug.get(s))
            .filter((p): p is Place => Boolean(p)),
        });
      }
      return { collections: result };
    },
  }),

  createCollection: defineAction({
    description: "Creates a personal collection for the current viewer.",
    request: z.object({
      name: z.string().trim().min(1).max(80),
      description: z.string().trim().max(300).default(""),
      isPublic: z.boolean().default(false),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const viewer = viewerOf(ctx);
      if (!viewer.id) throw new Error("Sign in to create collections.");
      const db = ctx.db<typeof schema>();
      const inserted = await db
        .insert(schema.userCollections)
        .values({
          userId: viewer.id,
          name: args.name,
          description: args.description,
          isPublic: args.isPublic,
        })
        .returning({ id: schema.userCollections.id });
      const id = inserted[0]?.id;
      if (id == null) throw new Error("Could not create the collection.");
      return { id };
    },
  }),

  deleteCollection: defineAction({
    description: "Deletes one of the current viewer's personal collections.",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const viewer = viewerOf(ctx);
      if (!viewer.id) throw new Error("Sign in first.");
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.userCollections)
        .where(eq(schema.userCollections.id, args.id))
        .limit(1);
      if (!rows[0] || rows[0].userId !== viewer.id) {
        throw new Error("Collection not found.");
      }
      await db
        .delete(schema.userCollectionPlaces)
        .where(eq(schema.userCollectionPlaces.collectionId, args.id));
      await db
        .delete(schema.userCollections)
        .where(eq(schema.userCollections.id, args.id));
      return { ok: true as const };
    },
  }),

  toggleCollectionPlace: defineAction({
    description: "Adds a place to, or removes it from, one of the viewer's personal collections.",
    request: z.object({
      collectionId: z.number().int().positive(),
      slug: z.string().min(1).max(120),
    }),
    response: z.object({ added: z.boolean() }),
    async handler(ctx, args) {
      const viewer = viewerOf(ctx);
      if (!viewer.id) throw new Error("Sign in first.");
      const db = ctx.db<typeof schema>();
      const cols = await db
        .select()
        .from(schema.userCollections)
        .where(eq(schema.userCollections.id, args.collectionId))
        .limit(1);
      if (!cols[0] || cols[0].userId !== viewer.id) {
        throw new Error("Collection not found.");
      }
      const existing = await db
        .select()
        .from(schema.userCollectionPlaces)
        .where(
          and(
            eq(schema.userCollectionPlaces.collectionId, args.collectionId),
            eq(schema.userCollectionPlaces.placeSlug, args.slug),
          ),
        )
        .limit(1);
      if (existing.length > 0) {
        await db
          .delete(schema.userCollectionPlaces)
          .where(eq(schema.userCollectionPlaces.id, existing[0]?.id ?? 0));
        return { added: false };
      }
      const links = await db
        .select()
        .from(schema.userCollectionPlaces)
        .where(eq(schema.userCollectionPlaces.collectionId, args.collectionId));
      await db.insert(schema.userCollectionPlaces).values({
        collectionId: args.collectionId,
        placeSlug: args.slug,
        position: links.length,
      });
      return { added: true };
    },
  }),

  listJournal: defineAction({
    description: "Lists the current viewer's private journal entries, most recent visit first.",
    request: z.object({}),
    response: z.object({
      entries: z.array(
        z.object({
          id: z.number(),
          placeSlug: z.string().nullable(),
          placeName: z.string(),
          note: z.string(),
          visitDate: z.string(),
          createdAt: z.string(),
        }),
      ),
    }),
    async handler(ctx) {
      const viewer = viewerOf(ctx);
      if (!viewer.id) return { entries: [] };
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.journalEntries)
        .where(eq(schema.journalEntries.userId, viewer.id))
        .orderBy(desc(schema.journalEntries.visitDate));
      return {
        entries: rows.map((r) => ({
          id: r.id,
          placeSlug: r.placeSlug,
          placeName: r.placeName,
          note: r.note,
          visitDate: r.visitDate,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  addJournalEntry: defineAction({
    description: "Adds a private journal entry about a visited place for the current viewer.",
    request: z.object({
      placeSlug: z.string().max(120).optional(),
      placeName: z.string().trim().min(1).max(120),
      note: z.string().trim().max(2000).default(""),
      visitDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a YYYY-MM-DD date"),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const viewer = viewerOf(ctx);
      if (!viewer.id) throw new Error("Sign in to keep a journal.");
      const db = ctx.db<typeof schema>();
      const inserted = await db
        .insert(schema.journalEntries)
        .values({
          userId: viewer.id,
          placeSlug: args.placeSlug ?? null,
          placeName: args.placeName,
          note: args.note,
          visitDate: args.visitDate,
        })
        .returning({ id: schema.journalEntries.id });
      const id = inserted[0]?.id;
      if (id == null) throw new Error("Could not save the entry.");
      return { id };
    },
  }),

  deleteJournalEntry: defineAction({
    description: "Deletes one of the current viewer's journal entries.",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const viewer = viewerOf(ctx);
      if (!viewer.id) throw new Error("Sign in first.");
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.journalEntries)
        .where(eq(schema.journalEntries.id, args.id))
        .limit(1);
      if (!rows[0] || rows[0].userId !== viewer.id) {
        throw new Error("Entry not found.");
      }
      await db
        .delete(schema.journalEntries)
        .where(eq(schema.journalEntries.id, args.id));
      return { ok: true as const };
    },
  }),

  recordHistory: defineAction({
    description: "Records a place view, mood exploration, or search in the viewer's private discovery history.",
    request: z.object({
      kind: z.enum(["view", "mood", "search"]),
      refSlug: z.string().max(120).optional(),
      label: z.string().trim().min(1).max(160),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const viewer = viewerOf(ctx);
      if (!viewer.id) return { ok: true as const };
      const db = ctx.db<typeof schema>();
      await db.insert(schema.historyEvents).values({
        userId: viewer.id,
        kind: args.kind,
        refSlug: args.refSlug ?? null,
        label: args.label,
      });
      return { ok: true as const };
    },
  }),

  listHistory: defineAction({
    description: "Lists the current viewer's discovery history, newest first.",
    request: z.object({ limit: z.number().int().positive().max(100).default(40) }),
    response: z.object({
      events: z.array(
        z.object({
          id: z.number(),
          kind: z.string(),
          refSlug: z.string().nullable(),
          label: z.string(),
          createdAt: z.string(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const viewer = viewerOf(ctx);
      if (!viewer.id) return { events: [] };
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.historyEvents)
        .where(eq(schema.historyEvents.userId, viewer.id))
        .orderBy(desc(schema.historyEvents.createdAt))
        .limit(args.limit);
      return {
        events: rows.map((r) => ({
          id: r.id,
          kind: r.kind,
          refSlug: r.refSlug,
          label: r.label,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  clearHistory: defineAction({
    description: "Clears the current viewer's entire discovery history.",
    request: z.object({}),
    response: okResponse,
    async handler(ctx): Promise<z.infer<typeof okResponse>> {
      const viewer = viewerOf(ctx);
      if (!viewer.id) throw new Error("Sign in first.");
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.historyEvents)
        .where(eq(schema.historyEvents.userId, viewer.id));
      return { ok: true as const };
    },
  }),

  submitPlace: defineAction({
    description: "Submits a place suggestion for editorial review. Stored as pending; never published automatically.",
    request: z.object({
      placeName: z.string().trim().min(2).max(120),
      address: z.string().trim().min(5).max(300),
      city: z.string().trim().min(2).max(60).default("Jakarta"),
      category: z.string().trim().min(2).max(60),
      link: z.string().trim().max(300).optional(),
      reason: z.string().trim().min(10).max(1000),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const viewer = viewerOf(ctx);
      const db = ctx.db<typeof schema>();
      // Light abuse protection: at most 5 pending submissions per viewer.
      if (viewer.id) {
        const mine = await db
          .select()
          .from(schema.submissions)
          .where(
            and(
              eq(schema.submissions.userId, viewer.id),
              eq(schema.submissions.status, "pending"),
            ),
          );
        if (mine.length >= 5) {
          throw new Error(
            "You already have five suggestions awaiting review — thank you. Please wait for the editors to catch up.",
          );
        }
      }
      const inserted = await db
        .insert(schema.submissions)
        .values({
          userId: viewer.id ?? null,
          placeName: args.placeName,
          address: args.address,
          city: args.city,
          category: args.category,
          link: args.link?.trim() ? args.link.trim() : null,
          reason: args.reason,
          status: "pending",
        })
        .returning({ id: schema.submissions.id });
      const id = inserted[0]?.id;
      if (id == null) throw new Error("Could not save your suggestion.");
      return { id };
    },
  }),

  subscribeNewsletter: defineAction({
    description: "Subscribes an email address to the SOMEWHERE newsletter.",
    request: z.object({
      email: z
        .string()
        .trim()
        .min(3)
        .max(200)
        .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"),
    }),
    response: z.object({ subscribed: z.boolean(), already: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const email = args.email.toLowerCase();
      const existing = await db
        .select()
        .from(schema.newsletterSubscribers)
        .where(eq(schema.newsletterSubscribers.email, email))
        .limit(1);
      if (existing.length > 0) return { subscribed: true, already: true };
      await db.insert(schema.newsletterSubscribers).values({ email });
      return { subscribed: true, already: false };
    },
  }),

  getAdminOverview: defineAction({
    description: "Owner-only editorial overview: catalog counts, pending submissions, and newsletter size (real counts only).",
    request: z.object({}),
    response: z.object({
      isOwner: z.boolean(),
      places: z.number(),
      published: z.number(),
      archived: z.number(),
      moods: z.number(),
      collections: z.number(),
      stories: z.number(),
      pendingSubmissions: z.number(),
      newsletterSubscribers: z.number(),
    }),
    async handler(ctx) {
      const viewer = viewerOf(ctx);
      if (!viewer.isOwner) {
        return {
          isOwner: false,
          places: 0,
          published: 0,
          archived: 0,
          moods: 0,
          collections: 0,
          stories: 0,
          pendingSubmissions: 0,
          newsletterSubscribers: 0,
        };
      }
      const db = ctx.db<typeof schema>();
      const placeRows = await db.select().from(schema.places);
      const subs = await db
        .select()
        .from(schema.submissions)
        .where(eq(schema.submissions.status, "pending"));
      const moodRows = await db.select({ id: schema.moods.id }).from(schema.moods);
      const collRows = await db
        .select({ id: schema.editorialCollections.id })
        .from(schema.editorialCollections);
      const storyRows = await db
        .select({ id: schema.stories.id })
        .from(schema.stories);
      const newsRows = await db
        .select({ id: schema.newsletterSubscribers.id })
        .from(schema.newsletterSubscribers);
      return {
        isOwner: true,
        places: placeRows.length,
        published: placeRows.filter((p) => p.status === "published").length,
        archived: placeRows.filter((p) => p.status === "archived").length,
        moods: moodRows.length,
        collections: collRows.length,
        stories: storyRows.length,
        pendingSubmissions: subs.length,
        newsletterSubscribers: newsRows.length,
      };
    },
  }),

  listAdminPlaces: defineAction({
    description: "Owner-only list of all places including archived ones, for publication management.",
    request: z.object({}),
    response: z.object({ places: z.array(placeShape) }),
    async handler(ctx) {
      const viewer = viewerOf(ctx);
      if (!viewer.isOwner) throw new Error("Editors only.");
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.places)
        .orderBy(asc(schema.places.name));
      return { places: rows.map(toPlace) };
    },
  }),

  setPlaceStatus: defineAction({
    description: "Owner-only: publishes or archives a place.",
    request: z.object({
      slug: z.string().min(1).max(120),
      status: z.enum(["published", "archived"]),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const viewer = viewerOf(ctx);
      if (!viewer.isOwner) throw new Error("Editors only.");
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.places)
        .set({ status: args.status })
        .where(eq(schema.places.slug, args.slug));
      return { ok: true as const };
    },
  }),

  listSubmissions: defineAction({
    description: "Owner-only list of place submissions for editorial review.",
    request: z.object({}),
    response: z.object({
      submissions: z.array(
        z.object({
          id: z.number(),
          placeName: z.string(),
          address: z.string(),
          city: z.string(),
          category: z.string(),
          link: z.string().nullable(),
          reason: z.string(),
          status: z.string(),
          createdAt: z.string(),
        }),
      ),
    }),
    async handler(ctx) {
      const viewer = viewerOf(ctx);
      if (!viewer.isOwner) throw new Error("Editors only.");
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.submissions)
        .orderBy(desc(schema.submissions.createdAt));
      return {
        submissions: rows.map((r) => ({
          id: r.id,
          placeName: r.placeName,
          address: r.address,
          city: r.city,
          category: r.category,
          link: r.link,
          reason: r.reason,
          status: r.status,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  setSubmissionStatus: defineAction({
    description: "Owner-only: approves or rejects a place submission.",
    request: z.object({
      id: z.number().int().positive(),
      status: z.enum(["approved", "rejected", "pending"]),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const viewer = viewerOf(ctx);
      if (!viewer.isOwner) throw new Error("Editors only.");
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.submissions)
        .set({ status: args.status })
        .where(eq(schema.submissions.id, args.id));
      return { ok: true as const };
    },
  }),
} satisfies ActionsModule;
