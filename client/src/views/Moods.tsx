import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { api } from "../api";
import { placeImage } from "../images";
import {
EmptyState,
Kicker,
LoadingNote,
MoodCard,
PlaceCard,
type Navigate,
} from "../components";

export function Moods({ navigate }: { navigate: Navigate }) {
  const moods = useQuery({ queryKey: ["moods"], queryFn: () => api.listMoods({}) });
  if (moods.isPending) return <LoadingNote label="Gathering the moods…" />;
  return (
    <div className="fade-in mx-auto max-w-7xl px-5 pb-24 pt-10 md:pt-14">
      <Kicker>Moods</Kicker>
      <h1 className="font-display mt-3 max-w-2xl text-4xl leading-tight md:text-5xl">
        Begin with how you feel. The places will follow.
      </h1>
      <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[var(--dim)]">
        Every place in the guide is filed under the moods it serves — not just
        what it is, but what it's for.
      </p>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {(moods.data?.moods ?? []).map((m, i) => (
          <div key={m.slug} className={i % 3 === 1 ? "lg:translate-y-6" : ""}>
            <MoodCard mood={m} navigate={navigate} tall />
            <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
              {m.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MoodDetail({
  slug,
  navigate,
}: {
  slug: string;
  navigate: Navigate;
}) {
  const data = useQuery({
    queryKey: ["mood", slug],
    queryFn: () => api.getMood({ slug }),
  });
  const saved = useQuery({
    queryKey: ["saved", ""],
    queryFn: () => api.listSaved({ query: "" }),
  });
  const savedSlugs = new Set((saved.data?.places ?? []).map((p) => p.slug));
  const recordedRef = useRef<string>("");
  const mood = data.data?.mood ?? null;

  useEffect(() => {
    if (mood && recordedRef.current !== mood.slug) {
      recordedRef.current = mood.slug;
      void api.recordHistory({
        kind: "mood",
        refSlug: mood.slug,
        label: `Mood: ${mood.name}`,
      });
    }
  }, [mood]);

  if (data.isPending) return <LoadingNote label="Setting the mood…" />;
  if (!mood) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <EmptyState
          title="That mood isn't in the guide."
          body="Try one of the eight moods the editors keep."
          action={
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate({ name: "moods" })}
            >
              All moods
            </button>
          }
        />
      </div>
    );
  }
  const moodPlaces = data.data?.places ?? [];
  const cover = placeImage(mood.coverImage);
  return (
    <div className="fade-in">
      <div className="relative">
        {cover ? (
          <img
            src={cover}
            alt=""
            className="h-[46vh] min-h-[300px] w-full object-cover"
          />
        ) : (
          <div className="h-[46vh] min-h-[300px] w-full bg-[var(--surface-2)]" />
        )}
        <div className="absolute inset-0 bg-black/35" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-7xl px-5 pb-8 text-[#f4f2ec]">
            <button
              type="button"
              onClick={() => navigate({ name: "moods" })}
              className="mb-4 inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#f4f2ec]/85"
            >
              <ArrowLeft size={15} aria-hidden /> All moods
            </button>
            <p className="kicker !text-[#e8c9ae]">Mood</p>
            <h1 className="font-display mt-2 text-5xl leading-tight md:text-6xl">
              {mood.name}
            </h1>
            <p className="mt-2 max-w-xl text-[16px] text-[#f4f2ec]/90">
              {mood.tagline}
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 pt-10">
        <div className="grid gap-10 md:grid-cols-12">
          <p className="max-w-2xl text-[17px] leading-[1.75] md:col-span-7">
            {mood.description}
          </p>
          <div className="md:col-span-5">
            <p className="meta-label">What this mood asks for</p>
            <ul className="mt-3 space-y-1.5 text-sm leading-relaxed">
              {mood.attributes.map((a) => (
                <li key={a} className="border-b hairline pb-1.5">
                  {a}
                </li>
              ))}
            </ul>
            <p className="meta-label mt-6">Good for</p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              {mood.activities.join(" · ")}
            </p>
          </div>
        </div>

        <div className="mt-14 border-t hairline pt-8">
          <h2 className="font-display text-4xl">
            {moodPlaces.length}{" "}
            {moodPlaces.length === 1 ? "place" : "places"} for this mood
          </h2>
          <p className="mt-2 text-sm text-[var(--dim)]">
            Ordered by how well each place serves the mood — the reasons are
            printed on every card.
          </p>
        </div>
        <div className="mt-8 grid gap-x-6 gap-y-12 pb-24 sm:grid-cols-2 lg:grid-cols-3">
          {moodPlaces.map((p) => (
            <PlaceCard
              key={p.slug}
              place={p}
              navigate={navigate}
              savedSlugs={savedSlugs}
              reasons={p.matchReasons}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
