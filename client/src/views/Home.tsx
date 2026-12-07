import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight, Shuffle } from "lucide-react";
import { api } from "../api";
import { JAKARTA_HERO, placeImage } from "../images";
import {
  CollectionCard,
  LoadingNote,
  MoodCard,
  NewsletterForm,
  PlaceCard,
  StoryCard,
  type Navigate,
} from "../components";

/** Numbered editorial kicker — "N° 01 — Start with a feeling". */
function EditorialKicker({
  index,
  children,
}: {
  index: string;
  children: ReactNode;
}) {
  return (
    <p className="kicker">
      <span className="font-mono font-medium tracking-[0.14em]">{index}</span>
      <span aria-hidden className="mx-2 opacity-60">
        —
      </span>
      {children}
    </p>
  );
}

const MOOD_LAYOUT: {
  span: string;
  ratio: "wide" | "std" | "tall";
  offset?: boolean;
}[] = [
  { span: "col-span-2 md:col-span-7", ratio: "wide" },
  { span: "md:col-span-5", ratio: "std" },
  { span: "md:col-span-4", ratio: "tall" },
  { span: "md:col-span-4", ratio: "std", offset: true },
  { span: "md:col-span-4", ratio: "tall" },
  { span: "col-span-2 md:col-span-12", ratio: "wide" },
];

export function Home({ navigate }: { navigate: Navigate }) {
  const home = useQuery({ queryKey: ["home"], queryFn: () => api.getHome({}) });
  const saved = useQuery({
    queryKey: ["saved", ""],
    queryFn: () => api.listSaved({ query: "" }),
  });
  const savedSlugs = new Set((saved.data?.places ?? []).map((p) => p.slug));

  if (home.isPending) return <LoadingNote label="Opening somewhere…" />;
  if (home.error || !home.data) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <p className="font-display text-3xl">Somewhere is out of reach just now.</p>
        <p className="mt-3 text-sm text-[var(--dim)]">
          The guide couldn't load. Please try again in a moment.
        </p>
        <button
          type="button"
          className="btn-primary mt-6"
          onClick={() => void home.refetch()}
        >
          Try again
        </button>
      </div>
    );
  }
  const data = home.data;
  const heroPlace = data.featured[0];
  const lead = data.featured[1] ?? data.featured[0];
  const restFeatured = data.featured.slice(lead ? 2 : 1, 5);
  const hoodCount = data.neighborhoods.filter((n) => n.placeCount > 0).length;

  return (
    <div className="fade-in relative">
      <div aria-hidden className="grain-overlay" />

      {/* Hero — asymmetric editorial composition */}
      <section className="relative mx-auto max-w-7xl px-5 pt-8 md:pt-12">
        {/* Folio line */}
        <div className="flex items-baseline justify-between gap-4 border-b hairline pb-4">
          <p className="meta-label !text-[var(--accent-ink)]">
            Field Notes / 001
          </p>
          <p className="meta-label hidden sm:block">
            An independent guide to Jakarta
          </p>
          <p className="meta-label">Vol. 01 — 2026</p>
        </div>

        <div className="grid gap-10 pt-10 md:grid-cols-12 md:gap-6 md:pt-14">
          <div className="flex flex-col justify-between md:col-span-5">
            <div>
              <p className="kicker">somewhere · jakarta, indonesia</p>
              <h1 className="font-display mt-6 text-[46px] leading-[1.02] md:text-[68px] lg:text-[76px]">
                Not every place is{" "}
                <em className="italic">just a place.</em>
              </h1>
              <p className="mt-6 max-w-md text-[17px] leading-relaxed text-[var(--dim)]">
                Find somewhere to slow down, get inspired, reconnect, explore,
                or simply disappear for a while.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => navigate({ name: "discover" })}
                >
                  Explore Somewhere <ArrowRight size={16} aria-hidden />
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => navigate({ name: "moods" })}
                >
                  Discover by mood
                </button>
              </div>
              <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--dim)]">
                Begin below — the guide is arranged by feeling, not by map
                pin.
              </p>
            </div>
            {heroPlace ? (
              <button
                type="button"
                onClick={() => navigate({ name: "place", slug: heroPlace.slug })}
                className="mt-10 hidden cursor-pointer border-t hairline pt-5 text-left md:block"
              >
                <p className="meta-label">Begin with — N° 01 in the guide</p>
                <p className="font-display mt-1 text-xl">
                  {heroPlace.name}
                  <ArrowUpRight
                    size={16}
                    className="ml-1 inline text-[var(--accent-ink)]"
                    aria-hidden
                  />
                </p>
                <p className="mt-1 text-sm text-[var(--dim)]">
                  {heroPlace.neighborhood} · {heroPlace.category}
                </p>
              </button>
            ) : null}
          </div>

          {/* Featured photograph — treated as an editorial plate */}
          <figure className="md:col-span-7">
            <div
              className="group h-full overflow-hidden"
              style={{ borderRadius: "var(--radius)" }}
            >
              <img
                src={JAKARTA_HERO}
                alt="Jakarta's old town at golden hour — the city SOMEWHERE explores"
                className="h-full max-h-[580px] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                style={{ borderRadius: "var(--radius)" }}
              />
            </div>
            <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t hairline pt-3">
              <div>
                <p className="meta-label !text-[var(--accent-ink)]">
                  01 — Jakarta, Indonesia
                </p>
                <p className="font-display mt-1 text-lg italic leading-snug">
                  The old soul of a city that never stops moving.
                </p>
              </div>
              <p className="meta-label">Kota Tua · the old town</p>
            </figcaption>
          </figure>
        </div>

        {/* Folio strip — the guide in numbers, from the catalog itself */}
        <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-6 border-t hairline pt-6 md:mt-16 md:grid-cols-4">
          <FolioStat value={data.placeCount} label="Places in the guide" />
          <FolioStat value={data.moods.length} label="Moods to start from" />
          <FolioStat
            value={data.collections.length}
            label="Editorial collections"
          />
          <FolioStat value={hoodCount} label="Neighbourhoods, and counting" />
        </dl>
      </section>

      {/* Mood discovery */}
      <section className="relative mx-auto max-w-7xl px-5 pt-20 md:pt-28">
        <div className="flex flex-wrap items-end justify-between gap-4 border-t hairline pt-8">
          <div>
            <EditorialKicker index="N° 01">Start with a feeling</EditorialKicker>
            <h2 className="font-display mt-3 text-4xl md:text-5xl">
              Where do you feel like going?
            </h2>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-[var(--dim)]">
              Not a category, not a checklist — a mood. Choose the one that
              sounds like today, and the guide rearranges itself around it.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: "moods" })}
            className="inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-[var(--accent-ink)]"
          >
            All moods <ArrowRight size={15} aria-hidden />
          </button>
        </div>
        <div className="mt-10 grid grid-cols-2 items-start gap-4 md:grid-cols-12 md:gap-5">
          {data.moods.map((m, i) => {
            const layout = MOOD_LAYOUT[i % MOOD_LAYOUT.length] ?? {
              span: "md:col-span-4",
              ratio: "std" as const,
            };
            return (
              <div
                key={m.slug}
                className={`${layout.span} ${layout.offset ? "md:mt-12" : ""}`}
              >
                <MoodCard mood={m} navigate={navigate} ratio={layout.ratio} index={i} />
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured discoveries */}
      <section className="relative mx-auto max-w-7xl px-5 pt-24 md:pt-32">
        <div className="border-t hairline pt-8">
          <EditorialKicker index="N° 02">Featured discoveries</EditorialKicker>
          <h2 className="font-display mt-3 max-w-2xl text-4xl leading-tight md:text-5xl">
            Places the editors keep going back to.
          </h2>
        </div>
        {lead ? (
          <div className="mt-10 grid gap-10 md:grid-cols-12 md:gap-8">
            <figure className="md:col-span-7">
              <button
                type="button"
                onClick={() => navigate({ name: "place", slug: lead.slug })}
                className="group block w-full cursor-pointer text-left"
                aria-label={`Open ${lead.name}`}
              >
                <span
                  className="block overflow-hidden"
                  style={{ borderRadius: "var(--radius)" }}
                >
                  <img
                    src={placeImage(lead.coverImage) ?? ""}
                    alt={`${lead.name} — ${lead.neighborhood}, Jakarta`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </span>
                <span className="mt-5 block">
                  <span className="meta-label block">
                    {lead.neighborhood} · {lead.category}
                    {lead.editorsPick ? (
                      <span className="text-[var(--accent-ink)]">
                        {" "}
                        · Editor's pick
                      </span>
                    ) : null}
                  </span>
                  <span className="font-display mt-2 block text-4xl leading-tight">
                    {lead.name}
                  </span>
                  <span className="mt-3 block max-w-xl text-[15px] leading-relaxed text-[var(--dim)]">
                    {lead.editorialDescription}
                  </span>
                </span>
              </button>
              <figcaption className="meta-label mt-5 border-t hairline pt-3">
                Fig. 01 — {lead.name}, {lead.neighborhood}. First in this
                issue's featured list.
              </figcaption>
            </figure>
            <div className="md:col-span-5 md:pt-2">
              {restFeatured.map((p, i) => (
                <div
                  key={p.slug}
                  className={
                    i === 0
                      ? ""
                      : "mt-8 border-t hairline pt-8"
                  }
                >
                  <PlaceCard place={p} navigate={navigate} savedSlugs={savedSlugs} />
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* Surprise strip */}
      <section className="relative mt-24 bg-[var(--text)] text-[var(--bg)] md:mt-32">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 py-14 md:flex-row md:items-center md:justify-between md:py-16">
          <div>
            <p className="kicker !text-[var(--accent)]">
              Interlude — no plan required
            </p>
            <h2 className="font-display mt-3 max-w-xl text-4xl leading-tight">
              Don't decide. Let somewhere find you.
            </h2>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed opacity-75">
              Surprise Me picks one place from the guide that fits the moment —
              and tells you why.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: "discover" })}
            className="inline-flex min-h-[48px] items-center gap-2 bg-[var(--bg)] px-6 text-sm font-medium text-[var(--text)]"
          >
            <Shuffle size={16} aria-hidden /> Try Surprise Me
          </button>
        </div>
      </section>

      {/* Editorial collections */}
      <section className="relative mx-auto max-w-7xl px-5 pt-20 md:pt-28">
        <div className="flex flex-wrap items-end justify-between gap-4 border-t hairline pt-8">
          <div>
            <EditorialKicker index="N° 03">Editorial collections</EditorialKicker>
            <h2 className="font-display mt-3 text-4xl md:text-5xl">
              Itineraries for a state of mind.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: "collections" })}
            className="inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-[var(--accent-ink)]"
          >
            All collections <ArrowRight size={15} aria-hidden />
          </button>
        </div>
        <div className="mt-10 grid items-start gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {data.collections.slice(0, 3).map((c, i) => (
            <div key={c.slug} className={i === 1 ? "lg:mt-10" : ""}>
              <CollectionCard collection={c} navigate={navigate} />
            </div>
          ))}
        </div>
      </section>

      {/* City discovery */}
      <section className="relative mx-auto max-w-7xl px-5 pt-20 md:pt-28">
        <div className="grid gap-8 border-t hairline pt-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <EditorialKicker index="N° 04">The city</EditorialKicker>
            <h2 className="font-display mt-3 text-4xl leading-tight md:text-5xl">
              Jakarta, neighbourhood by neighbourhood.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[var(--dim)]">
              SOMEWHERE begins in Jakarta — a city of garden suburbs, old
              ports, art quarters, and alleys that have poured coffee for a
              century. More cities will follow; the neighbourhoods are where
              it starts.
            </p>
            <button
              type="button"
              className="btn-ghost mt-6"
              onClick={() => navigate({ name: "city" })}
            >
              Read the city guide
            </button>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 md:col-span-8 lg:grid-cols-3">
            {data.neighborhoods
              .filter((n) => n.placeCount > 0)
              .map((n, i) => (
                <button
                  key={n.slug}
                  type="button"
                  onClick={() => navigate({ name: "neighborhood", slug: n.slug })}
                  className="group cursor-pointer border-b hairline py-4 text-left"
                  aria-label={`Explore ${n.name}`}
                >
                  <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--dim)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display block text-[22px] group-hover:text-[var(--accent-ink)]">
                    {n.name}
                  </span>
                  <span className="meta-label mt-1 block">
                    {n.placeCount} {n.placeCount === 1 ? "place" : "places"}
                  </span>
                </button>
              ))}
          </div>
        </div>
      </section>

      {/* Editorial stories */}
      <section className="relative mx-auto max-w-7xl px-5 pt-20 md:pt-28">
        <div className="border-t hairline pt-8">
          <EditorialKicker index="N° 05">From the journal</EditorialKicker>
          <h2 className="font-display mt-3 text-4xl md:text-5xl">
            Stories the places tell.
          </h2>
        </div>
        <div className="mt-10 grid items-start gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {data.stories.map((s, i) => (
            <div key={s.slug} className={i === 1 ? "lg:mt-10" : ""}>
              <StoryCard story={s} navigate={navigate} />
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="relative mx-auto max-w-7xl px-5 pb-24 pt-20 md:pt-28">
        <div className="border hairline bg-[var(--surface)] px-6 py-12 md:px-12">
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <EditorialKicker index="N° 06">The letter</EditorialKicker>
              <h2 className="font-display mt-3 text-4xl leading-tight">
                Good places are worth sharing.
              </h2>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[var(--dim)]">
                A short letter, now and then: new discoveries, one
                neighbourhood at a time, and the stories behind them. No
                noise.
              </p>
            </div>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}

function FolioStat({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col">
      <dt className="meta-label order-2 mt-2">{label}</dt>
      <dd className="font-display order-1 text-4xl leading-none">{value}</dd>
    </div>
  );
}
