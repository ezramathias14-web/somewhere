# Data Plan

## Context provenance
- `Find places that feel like you.` / `Not every place is just a place.` (verbatim build request; drives all homepage copy, mood-first discovery, and the editorial voice)
- `Create a small but high-quality initial Jakarta dataset rather than importing hundreds of unverified records.` + `Never invent: Business names, Addresses, Coordinates, Opening hours...` (verbatim build request §13/§21; the catalog is seeded ONLY from the verified dataset below — no invented places, hours, or links)
- `Hidden Jakarta (2026-12-07): premium editorial city guide — 19 real curated Jakarta places with verified addresses/hours/coordinates (places graph), real photos` (standing memory; the same user's own earlier project is the verified source SOMEWHERE's Jakarta catalog is built from)
- Spec asks for Next.js/Supabase/PostGIS/MapLibre; this artifact runs on the Muse TS Space runtime (React + typed actions + Drizzle/SQLite) with the SDK MapViewer for maps — same product, platform-native stack. Accounts bind to platform-verified Muse identity (no password flow); the space owner is the admin/editor.

## Tested sources
### Hidden Jakarta verified catalog (user's own prior build)
**Used by**: `importCatalog` seed action (post-submit), all place/mood/collection/city/neighborhood read actions
**Test command**: `python3 -c json.load(open('client/src/research/places.json'))` + reading `server/src/catalog.ts` in `~/workspace/ts-spaces/hidden-jakarta`
**Sample output**: 19 places keyed by places-graph id, e.g. Giyanti Coffee Roastery — Jl. Surabaya No.20, Jakarta Pusat 10310, lat -6.19883606 lng 106.83958225, price_level 2, hours Tue–Thu 08:30–19:00 etc., website http://www.giyanticoffeeroastery.com/, IG https://www.instagram.com/giyanticoffee. Catalog adds editorial description, why-we-love-it, category, neighborhood per place; 6 categories, 10 neighborhoods with editorial intros. Fields the graph did not return are null in the source and stay null/unavailable here.
**Processing**: Copy the catalog into `server/src/catalog.ts` of SOMEWHERE, extended with SOMEWHERE's own editorial layer authored at build time: mood assignments per place (from the 8 spec moods), atmosphere tags, best-for, quietness/indoor-outdoor/accessibility attributes, price level from the graph record, and 5 editorial collections + 3 editorial stories (clearly the publication's own editorial content, no fabricated facts/stats). `importCatalog` inserts rows once (idempotent: skips when places table is non-empty). Verified date shown per place comes from the source build's verification (Dec 2026).

### Place photography (owned bytes)
**Used by**: place covers/galleries, mood covers, collection covers, hero
**Test command**: `ls ~/workspace/ts-spaces/hidden-jakarta/client/src/assets/places/` — 56 real photos (cover + 2 gallery per place) + `jakarta-hero.jpg`; `gm identify jakarta-map.png` → 2400×1760 static map fallback already generated for the same coordinate set
**Processing**: Copy all photos + hero + static map into `client/src/assets/` of SOMEWHERE and import them (build-time owned assets, keyed by the catalog's coverImage/gallery keys). Mood/collection covers reuse place photos of places belonging to that mood/collection — never stock or generated stand-ins presented as business photos.

## Homepage refinement (2026-12-07 edit)
- Mood set consolidated from 8 to the 6 categories named in the refinement brief — Slow Mornings, Quiet Corners, Somewhere to Think, Creative Energy, A Little Escape, After Hours — reusing the existing mood slugs (`slow-morning`, `quiet-escape`, `solo-time`, `creative-energy`, `weekend-reset`, `social-hours`) so place associations, bookmarks, and links stay valid. Places tagged only with the retired moods (Romantic Evening, Outdoor Adventure) were remapped to the closest surviving mood. Applied to fresh seeds via `server/src/catalog.ts` and to the already-seeded database via migration `0003_six_editorial_moods.sql`.
- Homepage gained editorial folio metadata (Field Notes / 001), a captioned hero plate, a folio stats strip computed from `getHome` (place/mood/collection/neighbourhood counts — real catalog numbers, not invented stats), numbered section kickers, an asymmetric six-mood photographic grid, and a subtle SVG-noise grain overlay in `theme.css`.

## Long-term data behavior
- **Refresh policy**: Catalog is a fixed verified snapshot (no live source to refresh); user data (bookmarks, collections, journal, history, submissions, newsletter) is written only by the user's own actions. No scheduled refresh.
- **Growth**: Places/moods/collections/stories grow only via admin actions and approved submissions; user collections/journal/history grow per user.
- **Ordering**: Discovery ranking is the spec's explainable rule-based score (mood 35%, activity 25%, location/neighborhood 20%, budget 10%, editorial quality 10%) computed from stored attributes; the score itself is never displayed as a rating — only human-readable match reasons.
- **Time semantics**: verified_at stored as the source verification date; journal visit dates are user-entered local dates; history timestamps are creation instants rendered viewer-local.

## Rejected approaches
- **Tried**: Sourcing a fresh 20–30 place Jakarta dataset via new places-graph lookups
  **Why rejected**: The user's own Hidden Jakarta build already holds 19 graph-verified places with editorial copy and owned photos; re-probing would duplicate verified work. 19 places sits inside the spec's 'small, high-quality' intent (§13/§21).
- **Tried**: MapLibre GL JS + custom tiles per spec §9
  **Why rejected**: Platform rule — maps render through the SDK MapViewer (Meta basemap) with the stored static-map fallback; no other renderer or tile source may ship.
