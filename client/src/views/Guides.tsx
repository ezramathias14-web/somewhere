import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { api } from "../api";
import { JAKARTA_HERO, placeImage } from "../images";
import {
CollectionCard,
EmptyState,
Kicker,
LoadingNote,
MoodCard,
PlaceCard,
type Navigate,
} from "../components";

export function CityGuide({ navigate }: { navigate: Navigate }) {
  const home = useQuery({ queryKey: ["home"], queryFn: () => api.getHome({}) });
  const saved = useQuery({
    queryKey: ["saved", ""],
    queryFn: () => api.listSaved({ query: "" }),
  });
  const savedSlugs = new Set((saved.data?.places ?? []).map((p) => p.slug));
  if (home.isPending) return <LoadingNote label="Opening the city guide…" />;
  if (!home.data) return null;
  const data = home.data;
  const featured = data.featured.slice(0, 3);

  return (
    <div className="fade-in">
      <div className="relative">
        <img
          src={JAKARTA_HERO}
          alt="Jakarta's old town at golden hour"
          className="h-[52vh] min-h-[340px] w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/35" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-7xl px-5 pb-9 text-[#f4f2ec]">
            <p className="kicker !text-[#e8c9ae]">City guide</p>
            <h1 className="font-display mt-2 text-6xl leading-none md:text-7xl">
              Jakarta
            </h1>
            <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-[#f4f2ec]/90">
              A capital that rewards slowness: garden suburbs planted a
              century ago, a Chinatown awake before dawn, an old port city
              inside the new one — and, threaded through all of it, very good
              coffee.
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 pt-14">
        <Kicker>Neighbourhoods</Kicker>
        <h2 className="font-display mt-3 text-4xl">Start with a neighbourhood.</h2>
        <div className="mt-8 grid gap-x-8 gap-y-10 md:grid-cols-2">
          {data.neighborhoods
            .filter((n) => n.placeCount > 0)
            .map((n) => {
              const hero = [...data.featured, ...data.editorsPicks].find(
                (p) => p.slug === n.heroPlaceSlug,
              );
              const img = hero ? placeImage(hero.coverImage) : null;
              return (
                <button
                  key={n.slug}
                  type="button"
                  onClick={() => navigate({ name: "neighborhood", slug: n.slug })}
                  className="group cursor-pointer text-left"
                  aria-label={`Read the ${n.name} guide`}
                >
                  {img ? (
                    <div className="overflow-hidden" style={{ borderRadius: "var(--radius)" }}>
                      <img
                        src={img}
                        alt=""
                        loading="lazy"
                        className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  ) : null}
                  <h3 className="font-display mt-4 text-3xl">{n.name}</h3>
                  <p className="meta-label mt-1">
                    {n.placeCount} {n.placeCount === 1 ? "place" : "places"}
                  </p>
                  <p className="mt-2 line-clamp-3 max-w-xl text-sm leading-relaxed text-[var(--dim)]">
                    {n.intro}
                  </p>
                </button>
              );
            })}
        </div>

        <div className="mt-20 border-t hairline pt-10">
          <Kicker>Popular moods in Jakarta</Kicker>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {data.moods.slice(0, 4).map((m) => (
              <MoodCard key={m.slug} mood={m} navigate={navigate} />
            ))}
          </div>
        </div>

        <div className="mt-20 border-t hairline pt-10">
          <Kicker>Featured in the city</Kicker>
          <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <PlaceCard
                key={p.slug}
                place={p}
                navigate={navigate}
                savedSlugs={savedSlugs}
              />
            ))}
          </div>
        </div>

        <div className="mt-20 border-t hairline pt-10 pb-24">
          <Kicker>Collections for the city</Kicker>
          <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {data.collections.slice(0, 3).map((c) => (
              <CollectionCard key={c.slug} collection={c} navigate={navigate} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function NeighborhoodGuide({
  slug,
  navigate,
}: {
  slug: string;
  navigate: Navigate;
}) {
  const data = useQuery({
    queryKey: ["neighborhood", slug],
    queryFn: () => api.getNeighborhood({ slug }),
  });
  const saved = useQuery({
    queryKey: ["saved", ""],
    queryFn: () => api.listSaved({ query: "" }),
  });
  const savedSlugs = new Set((saved.data?.places ?? []).map((p) => p.slug));
  const hood = data.data?.neighborhood ?? null;

  if (data.isPending) return <LoadingNote label="Walking the neighbourhood…" />;
  if (!hood) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <EmptyState
          title="That neighbourhood isn't in the guide yet."
          body="SOMEWHERE grows one verified neighbourhood at a time."
          action={
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate({ name: "city" })}
            >
              The Jakarta guide
            </button>
          }
        />
      </div>
    );
  }
  const hoodPlaces = data.data?.places ?? [];
  const hoodRelated = data.data?.related ?? [];
  const heroPlace = hoodPlaces.find((p) => p.slug === hood.heroPlaceSlug);
  const heroImg = heroPlace ? placeImage(heroPlace.coverImage) : null;
  return (
    <div className="fade-in mx-auto max-w-7xl px-5 pb-24 pt-10 md:pt-14">
      <button
        type="button"
        onClick={() => navigate({ name: "city" })}
        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[var(--dim)] hover:text-[var(--text)]"
      >
        <ArrowLeft size={15} aria-hidden /> Jakarta guide
      </button>
      <div className="mt-4 grid gap-8 md:grid-cols-12">
        <div className="md:col-span-7">
          <Kicker>Neighbourhood · Jakarta</Kicker>
          <h1 className="font-display mt-3 text-5xl leading-tight md:text-6xl">
            {hood.name}
          </h1>
          {hood.atmosphere ? (
            <p className="font-display mt-4 text-2xl italic leading-snug text-[var(--accent-ink)]">
              {hood.atmosphere}
            </p>
          ) : null}
          <p className="mt-5 max-w-2xl text-[16px] leading-[1.75]">{hood.intro}</p>
        </div>
        {heroImg ? (
          <div className="md:col-span-5">
            <img
              src={heroImg}
              alt={heroPlace ? `${heroPlace.name} in ${hood.name}` : hood.name}
              className="aspect-[4/3] w-full object-cover"
              style={{ borderRadius: "var(--radius)" }}
            />
            {heroPlace ? (
              <p className="meta-label mt-3 text-right">
                Pictured: {heroPlace.name}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="mt-14 border-t hairline pt-8">
        <h2 className="font-display text-4xl">
          {hoodPlaces.length}{" "}
          {hoodPlaces.length === 1 ? "discovery" : "discoveries"} in{" "}
          {hood.name}
        </h2>
      </div>
      <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {hoodPlaces.map((p) => (
          <PlaceCard
            key={p.slug}
            place={p}
            navigate={navigate}
            savedSlugs={savedSlugs}
          />
        ))}
      </div>

      {hoodRelated.length > 0 ? (
        <div className="mt-20 border-t hairline pt-8">
          <Kicker>Wander next</Kicker>
          <div className="mt-5 flex flex-wrap gap-3">
            {hoodRelated.map((r) => (
              <button
                key={r.slug}
                type="button"
                onClick={() => navigate({ name: "neighborhood", slug: r.slug })}
                className="chip"
              >
                {r.name} <ArrowRight size={14} aria-hidden />
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function StoryView({
  slug,
  navigate,
}: {
  slug: string;
  navigate: Navigate;
}) {
  const data = useQuery({
    queryKey: ["story", slug],
    queryFn: () => api.getStory({ slug }),
  });
  const story = data.data?.story ?? null;
  if (data.isPending) return <LoadingNote label="Opening the story…" />;
  if (!story) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <EmptyState
          title="That story isn't in the journal."
          body="It may have been moved or retired."
          action={
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate({ name: "home" })}
            >
              Back to the front page
            </button>
          }
        />
      </div>
    );
  }
  const cover = placeImage(story.coverImage);
  const paragraphs = story.body.split(/\n\n+/).filter(Boolean);
  return (
    <article className="fade-in mx-auto max-w-3xl px-5 pb-24 pt-10 md:pt-14">
      <Kicker>
        {story.neighborhood ? `${story.neighborhood} · ` : ""}
        {story.readMinutes} min read
      </Kicker>
      <h1 className="font-display mt-4 text-[40px] leading-[1.1] md:text-[52px]">
        {story.title}
      </h1>
      <p className="font-display mt-4 text-[22px] italic leading-snug text-[var(--dim)]">
        {story.dek}
      </p>
      {cover ? (
        <img
          src={cover}
          alt=""
          className="mt-8 aspect-[16/9] w-full object-cover"
          style={{ borderRadius: "var(--radius)" }}
        />
      ) : null}
      <div className="mt-10 space-y-6">
        {paragraphs.map((para, i) => (
          <p key={i} className="text-[17px] leading-[1.8]">
            {para}
          </p>
        ))}
      </div>
      {story.neighborhood ? (
        <div className="mt-14 border-t hairline pt-8">
          <p className="text-[15px] leading-relaxed text-[var(--dim)]">
            This story belongs to {story.neighborhood}. Read the neighbourhood
            guide and visit the places in it.
          </p>
          <button
            type="button"
            className="btn-ghost mt-4"
            onClick={() =>
              navigate({
                name: "neighborhood",
                slug: story.neighborhood
                  ?.toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-") as string,
              })
            }
          >
            The {story.neighborhood} guide <ArrowRight size={15} aria-hidden />
          </button>
        </div>
      ) : null}
    </article>
  );
}
