import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Search, Shuffle, SlidersHorizontal, X } from "lucide-react";
import { api, type ApiResponse } from "../api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../../server/src/actions";
import {
EmptyState,
Kicker,
LoadingNote,
PlaceCard,
type Navigate,
} from "../components";

const FIELDS = actionFields<typeof Actions>();

type Discovered = ApiResponse<typeof api, "discoverPlaces">["places"][number];

const BUDGETS = [
  { value: 1, label: "Modest" },
  { value: 2, label: "Mid-range" },
  { value: 3, label: "Any budget" },
] as const;

export function Discover({
  navigate,
  initialMood,
  initialQuery,
}: {
  navigate: Navigate;
  initialMood?: string;
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery ?? "");
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery ?? "");
  const [mood, setMood] = useState<string | undefined>(initialMood);
  const [category, setCategory] = useState<string | undefined>();
  const [neighborhood, setNeighborhood] = useState<string | undefined>();
  const [budget, setBudget] = useState<number | undefined>();
  const [setting, setSetting] = useState<"indoor" | "outdoor" | undefined>();
  const [quietOnly, setQuietOnly] = useState(false);
  const [sort, setSort] = useState<"recommended" | "name" | "newest">(
    "recommended",
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [surprise, setSurprise] = useState<Discovered | null>(null);
  const [surpriseLoading, setSurpriseLoading] = useState(false);
  const recordedRef = useRef<string>("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  const moods = useQuery({ queryKey: ["moods"], queryFn: () => api.listMoods({}) });
  const saved = useQuery({
    queryKey: ["saved", ""],
    queryFn: () => api.listSaved({ query: "" }),
  });
  const savedSlugs = useMemo(
    () => new Set((saved.data?.places ?? []).map((p) => p.slug)),
    [saved.data],
  );

  const results = useQuery({
    queryKey: [
      "discover",
      debouncedQuery,
      mood,
      category,
      neighborhood,
      budget,
      setting,
      quietOnly,
      sort,
    ],
    queryFn: () =>
      api.discoverPlaces({
        query: debouncedQuery,
        mood,
        category,
        neighborhood,
        budget,
        setting,
        minQuietness: quietOnly ? 3 : undefined,
        sort,
      }),
  });

  const recordSearch = useMutation({
    mutationFn: (label: string) =>
      api.recordHistory({ kind: "search", label }),
  });
  useEffect(() => {
    const q = debouncedQuery.trim();
    if (q.length >= 3 && recordedRef.current !== q) {
      recordedRef.current = q;
      recordSearch.mutate(`Searched for “${q}”`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  const activeFilterCount = [
    category,
    neighborhood,
    budget,
    setting,
    quietOnly ? "q" : undefined,
  ].filter(Boolean).length;

  const clearFilters = () => {
    setCategory(undefined);
    setNeighborhood(undefined);
    setBudget(undefined);
    setSetting(undefined);
    setQuietOnly(false);
    setMood(undefined);
  };

  const runSurprise = async (exclude?: string) => {
    setSurpriseLoading(true);
    try {
      const res = await api.surpriseMe({
        mood,
        category,
        neighborhood,
        budget,
        excludeSlug: exclude,
      });
      setSurprise(res.place);
    } finally {
      setSurpriseLoading(false);
    }
  };

  const moodName = moods.data?.moods.find((m) => m.slug === mood)?.name;

  return (
    <div className="fade-in mx-auto max-w-7xl px-5 pt-10 md:pt-14">
      <Kicker>Discover</Kicker>
      <h1 className="font-display mt-3 text-4xl leading-tight md:text-5xl">
        {moodName ? `Somewhere for a ${moodName.toLowerCase()}` : "Find your somewhere."}
      </h1>

      {/* Search */}
      <div className="relative mt-8 max-w-2xl">
        <Search
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--dim)]"
          aria-hidden
        />
        <label className="sr-only" htmlFor="discover-search">
          Search places, neighbourhoods, categories
        </label>
        <input
          id="discover-search"
          {...FIELDS.discoverPlaces.query}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a place, a neighbourhood, a feeling…"
          className="field !pl-11"
        />
        {query ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setQuery("")}
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-[var(--dim)]"
          >
            <X size={16} aria-hidden />
          </button>
        ) : null}
      </div>

      {/* Mood chips */}
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by mood">
        <button
          type="button"
          className="chip"
          aria-pressed={!mood}
          onClick={() => setMood(undefined)}
        >
          Every mood
        </button>
        {(moods.data?.moods ?? []).map((m) => (
          <button
            key={m.slug}
            type="button"
            className="chip"
            aria-pressed={mood === m.slug}
            onClick={() => setMood(mood === m.slug ? undefined : m.slug)}
          >
            {m.name}
          </button>
        ))}
      </div>

      {/* Filter bar */}
      <div className="mt-6 flex flex-wrap items-center gap-3 border-y hairline py-4">
        <button
          type="button"
          className="chip"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen((v) => !v)}
        >
          <SlidersHorizontal size={15} aria-hidden /> Filters
          {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
        </button>
        <label className="ml-auto flex items-center gap-2 text-sm text-[var(--dim)]">
          Sort
          <select
            aria-label="Sort results"
            value={sort}
            onChange={(e) =>
              setSort(e.target.value as "recommended" | "name" | "newest")
            }
            className="field !min-h-[38px] !w-auto !py-1.5 text-sm"
          >
            <option value="recommended">Recommended for you</option>
            <option value="name">Name A–Z</option>
            <option value="newest">Newest in the guide</option>
          </select>
        </label>
        <button
          type="button"
          className="btn-primary !min-h-[42px] !py-2"
          disabled={surpriseLoading}
          onClick={() => void runSurprise(surprise?.slug)}
        >
          <Shuffle size={15} aria-hidden />
          {surpriseLoading ? "Finding…" : surprise ? "Surprise me again" : "Surprise me"}
        </button>
      </div>

      {filtersOpen ? (
        <div className="grid gap-6 border-b hairline py-6 sm:grid-cols-2 lg:grid-cols-5">
          <FilterGroup label="Category">
            <FilterSelect
              ariaLabel="Category"
              value={category}
              onChange={setCategory}
              options={results.data?.categories ?? []}
              allLabel="All categories"
            />
          </FilterGroup>
          <FilterGroup label="Neighbourhood">
            <FilterSelect
              ariaLabel="Neighbourhood"
              value={neighborhood}
              onChange={setNeighborhood}
              options={results.data?.neighborhoods ?? []}
              allLabel="All neighbourhoods"
            />
          </FilterGroup>
          <FilterGroup label="Budget">
            <div className="flex flex-wrap gap-2">
              {BUDGETS.map((b) => (
                <button
                  key={b.value}
                  type="button"
                  className="chip"
                  aria-pressed={budget === b.value}
                  onClick={() =>
                    setBudget(budget === b.value ? undefined : b.value)
                  }
                >
                  {b.label}
                </button>
              ))}
            </div>
          </FilterGroup>
          <FilterGroup label="Setting">
            <div className="flex flex-wrap gap-2">
              {(["indoor", "outdoor"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  className="chip capitalize"
                  aria-pressed={setting === s}
                  onClick={() => setSetting(setting === s ? undefined : s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </FilterGroup>
          <FilterGroup label="Atmosphere">
            <button
              type="button"
              className="chip"
              aria-pressed={quietOnly}
              onClick={() => setQuietOnly((v) => !v)}
            >
              Quiet places only
            </button>
            {activeFilterCount > 0 || mood ? (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-3 block min-h-[36px] text-sm font-medium text-[var(--accent-ink)]"
              >
                Clear all filters
              </button>
            ) : null}
          </FilterGroup>
        </div>
      ) : null}

      {/* Surprise result */}
      {surprise ? (
        <div className="mt-8 border border-[var(--accent)] bg-[var(--surface)] p-5 md:p-7">
          <p className="kicker">Surprise me found</p>
          <div className="mt-4 max-w-3xl">
            <PlaceCard
              place={surprise}
              navigate={navigate}
              savedSlugs={savedSlugs}
              reasons={surprise.matchReasons}
            />
          </div>
          <p className="mt-3 text-sm text-[var(--dim)]">
            Picked at random from everything that matches your filters — the
            reasons above are why it fits.
          </p>
        </div>
      ) : null}

      {/* Results */}
      {results.isPending ? (
        <LoadingNote label="Looking through the guide…" />
      ) : results.error ? (
        <div className="py-16 text-center">
          <p className="font-display text-2xl">The guide didn't answer.</p>
          <button
            type="button"
            className="btn-ghost mt-5"
            onClick={() => void results.refetch()}
          >
            Try again
          </button>
        </div>
      ) : results.data.places.length === 0 ? (
        <div className="py-10">
          <EmptyState
            title="Nothing in the guide matches — yet."
            body="Try loosening a filter or two. SOMEWHERE is a small, carefully verified guide, and it grows one honest place at a time."
            action={
              <button type="button" className="btn-ghost" onClick={clearFilters}>
                Clear all filters
              </button>
            }
          />
        </div>
      ) : (
        <>
          <p className="meta-label mt-8" role="status">
            {results.data.places.length}{" "}
            {results.data.places.length === 1 ? "place" : "places"}
            {moodName ? ` for ${moodName}` : ""}
            {debouncedQuery ? ` matching “${debouncedQuery}”` : ""}
          </p>
          <div className="mt-6 grid gap-x-6 gap-y-12 pb-24 sm:grid-cols-2 lg:grid-cols-3">
            {results.data.places.map((p) => (
              <PlaceCard
                key={p.slug}
                place={p}
                navigate={navigate}
                savedSlugs={savedSlugs}
                reasons={p.matchReasons}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="meta-label mb-3">{label}</p>
      {children}
    </div>
  );
}

function FilterSelect({
  ariaLabel,
  value,
  onChange,
  options,
  allLabel,
}: {
  ariaLabel: string;
  value: string | undefined;
  onChange: (v: string | undefined) => void;
  options: string[];
  allLabel: string;
}) {
  return (
    <select
      aria-label={ariaLabel}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value ? e.target.value : undefined)}
      className="field !min-h-[42px] text-sm"
    >
      <option value="">{allLabel}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}
