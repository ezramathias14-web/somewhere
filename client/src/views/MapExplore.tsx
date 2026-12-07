import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapViewer } from "@hatch/space-sdk/map";
import { api } from "../api";
import { JAKARTA_MAP } from "../images";
import {
Kicker,
LoadingNote,
PlaceCard,
type Navigate,
type Place,
} from "../components";

export function MapExplore({ navigate }: { navigate: Navigate }) {
  const data = useQuery({
    queryKey: ["mapPlaces"],
    queryFn: () => api.getMapPlaces({}),
  });
  const moods = useQuery({ queryKey: ["moods"], queryFn: () => api.listMoods({}) });
  const saved = useQuery({
    queryKey: ["saved", ""],
    queryFn: () => api.listSaved({ query: "" }),
  });
  const savedSlugs = new Set((saved.data?.places ?? []).map((p) => p.slug));
  const [mapAvailable, setMapAvailable] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);
  const [mood, setMood] = useState<string | undefined>();
  const [category, setCategory] = useState<string | undefined>();

  const all = data.data?.places ?? [];
  const categories = useMemo(
    () => [...new Set(all.map((p) => p.category))].sort(),
    [all],
  );
  const places = useMemo(
    () =>
      all.filter(
        (p) =>
          (!mood || p.moods.includes(mood)) &&
          (!category || p.category === category),
      ),
    [all, mood, category],
  );
  const mapPlaces = useMemo(
    () =>
      places.map((p) => ({
        lat: p.latitude as number,
        lng: p.longitude as number,
        label: p.name,
      })),
    [places],
  );
  const selectedPlace: Place | null =
    selected != null ? (places[selected] ?? null) : null;

  return (
    <div className="fade-in mx-auto max-w-7xl px-5 pb-24 pt-10 md:pt-14">
      <Kicker>Explore map</Kicker>
      <h1 className="font-display mt-3 text-4xl leading-tight md:text-5xl">
        The guide, on the map.
      </h1>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[var(--dim)]">
        Every pin is a verified place in the guide. Tap one to preview it;
        your own location is never asked for or shared.
      </p>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Map filters">
        <button
          type="button"
          className="chip"
          aria-pressed={!mood && !category}
          onClick={() => {
            setMood(undefined);
            setCategory(undefined);
            setSelected(null);
          }}
        >
          Everything
        </button>
        {(moods.data?.moods ?? []).slice(0, 4).map((m) => (
          <button
            key={m.slug}
            type="button"
            className="chip"
            aria-pressed={mood === m.slug}
            onClick={() => {
              setMood(mood === m.slug ? undefined : m.slug);
              setSelected(null);
            }}
          >
            {m.name}
          </button>
        ))}
        <label className="sr-only" htmlFor="map-category">
          Category
        </label>
        <select
          id="map-category"
          aria-label="Filter map by category"
          value={category ?? ""}
          onChange={(e) => {
            setCategory(e.target.value ? e.target.value : undefined);
            setSelected(null);
          }}
          className="field !min-h-[38px] !w-auto !py-1 text-sm"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {data.isPending ? (
        <LoadingNote label="Unfolding the map…" />
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {mapAvailable && mapPlaces.length > 0 ? (
              <MapViewer
                places={mapPlaces}
                baseStyle="light"
                selectedIndex={selected}
                onSelectPlace={(i) => setSelected(i)}
                onUnavailable={() => setMapAvailable(false)}
                marker={(_place, index, isSelected) =>
                  `<div class="pin${isSelected ? " pin--on" : ""}">${index + 1}</div>`
                }
                style={{
                  width: "100%",
                  height: 520,
                  border: "1px solid var(--border)",
                }}
              />
            ) : (
              <figure>
                <img
                  src={JAKARTA_MAP}
                  alt="Static map of Jakarta with the guide's places marked"
                  className="w-full border hairline"
                />
                <figcaption className="mt-2 text-right">
                  <a
                    href="https://www.facebook.com/maps/attribution_terms"
                    target="_blank"
                    rel="noopener"
                    className="text-xs text-[var(--dim)] underline"
                  >
                    © OpenStreetMap contributors, Map Data Legal Notices
                  </a>
                </figcaption>
              </figure>
            )}
            <p className="meta-label mt-3" role="status">
              {places.length} {places.length === 1 ? "place" : "places"} on the
              map
            </p>
            {selectedPlace ? (
              <div className="mt-5 border border-[var(--accent)] bg-[var(--surface)] p-5">
                <p className="meta-label mb-3">Selected place</p>
                <PlaceCard
                  place={selectedPlace}
                  navigate={navigate}
                  savedSlugs={savedSlugs}
                />
              </div>
            ) : null}
          </div>
          <div className="lg:col-span-5">
            <ol className="divide-y divide-[var(--border)] border-y hairline">
              {places.map((p, i) => (
                <li key={p.slug}>
                  <button
                    type="button"
                    onClick={() => setSelected(i)}
                    aria-pressed={selected === i}
                    className={`flex w-full cursor-pointer items-baseline gap-3 px-2 py-3.5 text-left transition-colors hover:bg-[var(--surface)] ${
                      selected === i ? "bg-[var(--surface)]" : ""
                    }`}
                  >
                    <span className="flex h-6 w-6 shrink-0 translate-y-0.5 items-center justify-center border hairline text-[11px] font-semibold">
                      {i + 1}
                    </span>
                    <span>
                      <span className="font-display block text-[19px] leading-snug">
                        {p.name}
                      </span>
                      <span className="meta-label mt-0.5 block">
                        {p.neighborhood} · {p.category}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            {places.length === 0 ? (
              <p className="py-10 text-center text-sm text-[var(--dim)]">
                No places match those filters on the map.
              </p>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
