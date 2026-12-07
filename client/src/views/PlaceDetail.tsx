import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
ArrowLeft,
ArrowUpRight,
BadgeCheck,
Clock,
Globe,
AtSign,
ListPlus,
MapPin,
Navigation,
Wallet,
Volume1,
} from "lucide-react";
import { MapViewer } from "@hatch/space-sdk/map";
import { api } from "../api";
import { JAKARTA_MAP, placeImage } from "../images";
import { mapsDirectionsUrl, mapsSearchUrl } from "../map-helpers.mjs";
import {
EmptyState,
Kicker,
LoadingNote,
PlaceCard,
SaveButton,
formatVerified,
priceLabel,
quietnessLabel,
type Navigate,
} from "../components";

export function PlaceDetail({
  slug,
  navigate,
}: {
  slug: string;
  navigate: Navigate;
}) {
  const queryClient = useQueryClient();
  const data = useQuery({
    queryKey: ["place", slug],
    queryFn: () => api.getPlace({ slug }),
  });
  const saved = useQuery({
    queryKey: ["saved", ""],
    queryFn: () => api.listSaved({ query: "" }),
  });
  const savedSlugs = new Set((saved.data?.places ?? []).map((p) => p.slug));
  const myCollections = useQuery({
    queryKey: ["myCollections"],
    queryFn: () => api.listMyCollections({}),
  });
  const [mapAvailable, setMapAvailable] = useState(true);
  const [collectionNotice, setCollectionNotice] = useState<string | null>(null);
  const recordedRef = useRef<string>("");

  const place = data.data?.place ?? null;

  useEffect(() => {
    if (place && recordedRef.current !== place.slug) {
      recordedRef.current = place.slug;
      void api.recordHistory({
        kind: "view",
        refSlug: place.slug,
        label: place.name,
      });
    }
  }, [place]);

  const toggleInCollection = useMutation({
    mutationFn: (collectionId: number) =>
      api.toggleCollectionPlace({ collectionId, slug }),
    onSuccess: (res) => {
      setCollectionNotice(
        res.added ? "Added to your collection." : "Removed from your collection.",
      );
      void queryClient.invalidateQueries({ queryKey: ["myCollections"] });
    },
    onError: (e) =>
      setCollectionNotice(
        e instanceof Error ? e.message : "Could not update the collection.",
      ),
  });

  if (data.isPending) return <LoadingNote label="Opening the place…" />;
  if (!place) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <EmptyState
          title="That somewhere isn't in the guide."
          body="It may have been archived by the editors, or the link is wrong."
          action={
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate({ name: "discover" })}
            >
              Discover somewhere else
            </button>
          }
        />
      </div>
    );
  }

  const result = data.data;
  const cover = placeImage(place.coverImage);
  const gallery = place.gallery
    .map((g) => placeImage(g))
    .filter((g): g is string => Boolean(g));
  const directions = mapsDirectionsUrl({
    label: place.name,
    venue: place.name,
    address: place.address ?? undefined,
    locality: "Jakarta",
    country: "Indonesia",
    lat: place.latitude ?? undefined,
    lng: place.longitude ?? undefined,
  });
  const searchUrl = mapsSearchUrl({
    label: place.name,
    venue: place.name,
    address: place.address ?? undefined,
    locality: "Jakarta",
    country: "Indonesia",
    lat: place.latitude ?? undefined,
    lng: place.longitude ?? undefined,
  });
  const verifiedOn = formatVerified(place.verifiedAt);
  const collectionsContaining = new Set(
    (myCollections.data?.collections ?? [])
      .filter((c) => c.places.some((p) => p.slug === slug))
      .map((c) => c.id),
  );

  return (
    <div className="fade-in">
      <div className="mx-auto max-w-7xl px-5 pt-6">
        <button
          type="button"
          onClick={() => navigate({ name: "discover" })}
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[var(--dim)] hover:text-[var(--text)]"
        >
          <ArrowLeft size={15} aria-hidden /> Back to discovery
        </button>
      </div>

      {/* Header */}
      <header className="mx-auto max-w-7xl px-5 pt-2">
        <div className="grid items-end gap-6 md:grid-cols-12">
          <div className="md:col-span-8">
            <Kicker>
              {place.category} · {place.neighborhood}, {place.city}
            </Kicker>
            <h1 className="font-display mt-3 text-[42px] leading-[1.05] md:text-[64px]">
              {place.name}
            </h1>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[var(--dim)]">
              {place.description}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 md:col-span-4 md:justify-end">
            <SaveButton slug={place.slug} initialSaved={result?.saved ?? false} large />
            {directions ? (
              <a
                href={directions}
                target="_blank"
                rel="noopener"
                className="btn-primary"
              >
                <Navigation size={16} aria-hidden /> Directions
              </a>
            ) : null}
          </div>
        </div>
        {cover ? (
          <img
            src={cover}
            alt={`${place.name} — ${place.neighborhood}, Jakarta`}
            className="mt-8 aspect-[16/9] w-full object-cover md:aspect-[21/9]"
            style={{ borderRadius: "var(--radius)" }}
          />
        ) : null}
      </header>

      <div className="mx-auto grid max-w-7xl gap-12 px-5 pt-12 md:grid-cols-12">
        {/* Editorial body */}
        <div className="md:col-span-7">
          <h2 className="sr-only">About {place.name}</h2>
          <p className="text-[18px] leading-[1.75]">
            {place.editorialDescription}
          </p>

          <h3 className="font-display mt-12 text-3xl">Why we love this place</h3>
          <p className="mt-4 border-l-2 border-[var(--accent)] pl-5 text-[16px] leading-[1.75] text-[var(--dim)]">
            {place.whyWeLoveIt}
          </p>

          {place.bestFor.length > 0 ? (
            <>
              <h3 className="font-display mt-12 text-3xl">Best for</h3>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {place.bestFor.map((b) => (
                  <li
                    key={b}
                    className="border hairline bg-[var(--surface)] px-4 py-3 text-sm"
                  >
                    {b}
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          {gallery.length > 0 ? (
            <>
              <h3 className="font-display mt-12 text-3xl">Gallery</h3>
              <div className="mt-5 grid grid-cols-2 gap-4">
                {gallery.map((g, i) => (
                  <img
                    key={g}
                    src={g}
                    alt={`${place.name}, photograph ${i + 2}`}
                    loading="lazy"
                    className={`w-full object-cover ${i === 0 ? "col-span-2 aspect-[16/8]" : "aspect-[4/3]"}`}
                    style={{ borderRadius: "var(--radius)" }}
                  />
                ))}
              </div>
            </>
          ) : null}

          {/* Add to collection */}
          <h3 className="font-display mt-12 text-3xl">Keep it somewhere</h3>
          <p className="mt-2 text-sm text-[var(--dim)]">
            Add this place to one of your own collections.
          </p>
          {(myCollections.data?.collections ?? []).length === 0 ? (
            <button
              type="button"
              className="btn-ghost mt-4"
              onClick={() => navigate({ name: "myCollections" })}
            >
              <ListPlus size={16} aria-hidden /> Create your first collection
            </button>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              {(myCollections.data?.collections ?? []).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="chip"
                  aria-pressed={collectionsContaining.has(c.id)}
                  disabled={toggleInCollection.isPending}
                  onClick={() => toggleInCollection.mutate(c.id)}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}
          {collectionNotice ? (
            <p role="status" className="mt-3 text-sm text-[var(--accent-ink)]">
              {collectionNotice}
            </p>
          ) : null}
        </div>

        {/* Facts column */}
        <aside className="md:col-span-5">
          <div className="border hairline bg-[var(--surface)] p-6">
            <p className="meta-label">The facts</p>
            <dl className="mt-4 space-y-4 text-sm">
              <Fact icon={<MapPin size={15} aria-hidden />} label="Address">
                {place.address ?? "Address not published — see the map link."}
              </Fact>
              <Fact icon={<Clock size={15} aria-hidden />} label="Opening hours">
                {place.openingHours ? (
                  <span className="whitespace-pre-line">{place.openingHours}</span>
                ) : (
                  "Hours not verified — check the place before you go."
                )}
              </Fact>
              {priceLabel(place.priceLevel) ? (
                <Fact icon={<Wallet size={15} aria-hidden />} label="Budget">
                  {priceLabel(place.priceLevel)}
                </Fact>
              ) : null}
              <Fact icon={<Volume1 size={15} aria-hidden />} label="Atmosphere">
                {quietnessLabel(place.quietness)} ·{" "}
                {place.indoorOutdoor === "both"
                  ? "Indoor & outdoor"
                  : place.indoorOutdoor === "indoor"
                    ? "Indoor"
                    : "Outdoor"}
              </Fact>
              {place.websiteUrl ? (
                <Fact icon={<Globe size={15} aria-hidden />} label="Website">
                  <a
                    href={place.websiteUrl}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-1 font-medium text-[var(--accent-ink)]"
                  >
                    Official website <ArrowUpRight size={13} aria-hidden />
                  </a>
                </Fact>
              ) : null}
              {place.instagramUrl ? (
                <Fact icon={<AtSign size={15} aria-hidden />} label="Instagram">
                  <a
                    href={place.instagramUrl}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-1 font-medium text-[var(--accent-ink)]"
                  >
                    Instagram <ArrowUpRight size={13} aria-hidden />
                  </a>
                </Fact>
              ) : null}
            </dl>
            {place.atmosphereTags.length > 0 ? (
              <div className="mt-6 border-t hairline pt-5">
                <p className="meta-label mb-3">Atmosphere</p>
                <div className="flex flex-wrap gap-2">
                  {place.atmosphereTags.map((t) => (
                    <span
                      key={t}
                      className="border hairline px-3 py-1.5 text-[13px]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
            <div className="mt-6 border-t hairline pt-5 text-[13px] leading-relaxed text-[var(--dim)]">
              {place.verified && verifiedOn ? (
                <p className="flex items-start gap-2">
                  <BadgeCheck
                    size={15}
                    className="mt-0.5 shrink-0 text-[var(--accent-ink)]"
                    aria-hidden
                  />
                  <span>
                    Verified {verifiedOn}. {place.sourceNote} Editorial
                    descriptions are the guide's own; facts are as verified on
                    that date.
                  </span>
                </p>
              ) : (
                <p>Verification pending for this place.</p>
              )}
            </div>
          </div>

          {/* Map */}
          {place.latitude != null && place.longitude != null ? (
            <div className="mt-6">
              <p className="meta-label mb-3">Where it is</p>
              {mapAvailable ? (
                <MapViewer
                  places={[
                    {
                      lat: place.latitude,
                      lng: place.longitude,
                      label: place.name,
                    },
                  ]}
                  baseStyle="light"
                  onUnavailable={() => setMapAvailable(false)}
                  marker={() =>
                    `<div class="pin pin--on">1</div>`
                  }
                  style={{
                    width: "100%",
                    height: 300,
                    border: "1px solid var(--border)",
                  }}
                />
              ) : (
                <figure>
                  <img
                    src={JAKARTA_MAP}
                    alt={`Static map of Jakarta showing ${place.name}`}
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
              {searchUrl ? (
                <a
                  href={searchUrl}
                  target="_blank"
                  rel="noopener"
                  className="mt-3 inline-flex min-h-[40px] items-center gap-1 text-sm font-medium text-[var(--accent-ink)]"
                >
                  Open in maps <ArrowUpRight size={14} aria-hidden />
                </a>
              ) : null}
            </div>
          ) : null}
        </aside>
      </div>

      {/* Similar */}
      {(result?.similar ?? []).length > 0 ? (
        <section className="mx-auto max-w-7xl px-5 pb-24 pt-16">
          <div className="border-t hairline pt-8">
            <Kicker>Keep wandering</Kicker>
            <h2 className="font-display mt-3 text-4xl">Similar discoveries</h2>
          </div>
          <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {(result?.similar ?? []).map((p) => (
              <PlaceCard
                key={p.slug}
                place={p}
                navigate={navigate}
                savedSlugs={savedSlugs}
              />
            ))}
          </div>
        </section>
      ) : (
        <div className="pb-24" />
      )}
    </div>
  );
}

function Fact({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 text-[var(--accent-ink)]">{icon}</span>
      <div>
        <dt className="meta-label">{label}</dt>
        <dd className="mt-1 leading-relaxed">{children}</dd>
      </div>
    </div>
  );
}
