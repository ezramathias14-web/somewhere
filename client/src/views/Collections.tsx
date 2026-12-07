import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { api } from "../api";
import { placeImage } from "../images";
import {
CollectionCard,
EmptyState,
Kicker,
LoadingNote,
PlaceCard,
type Navigate,
} from "../components";

export function Collections({ navigate }: { navigate: Navigate }) {
  const data = useQuery({
    queryKey: ["collections"],
    queryFn: () => api.listCollections({}),
  });
  if (data.isPending) return <LoadingNote label="Opening the collections…" />;
  return (
    <div className="fade-in mx-auto max-w-7xl px-5 pb-24 pt-10 md:pt-14">
      <Kicker>Collections</Kicker>
      <h1 className="font-display mt-3 max-w-2xl text-4xl leading-tight md:text-5xl">
        Itineraries for a state of mind.
      </h1>
      <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[var(--dim)]">
        Small, deliberate groupings of places — assembled by the editors, in
        the order we'd visit them ourselves.
      </p>
      <div className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {(data.data?.collections ?? []).map((c) => (
          <CollectionCard key={c.slug} collection={c} navigate={navigate} />
        ))}
      </div>
    </div>
  );
}

export function CollectionDetail({
  slug,
  navigate,
}: {
  slug: string;
  navigate: Navigate;
}) {
  const data = useQuery({
    queryKey: ["collection", slug],
    queryFn: () => api.getCollection({ slug }),
  });
  const saved = useQuery({
    queryKey: ["saved", ""],
    queryFn: () => api.listSaved({ query: "" }),
  });
  const savedSlugs = new Set((saved.data?.places ?? []).map((p) => p.slug));
  const collection = data.data?.collection ?? null;

  if (data.isPending) return <LoadingNote label="Opening the collection…" />;
  if (!collection) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <EmptyState
          title="That collection isn't in the guide."
          body="It may have been retired by the editors."
          action={
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate({ name: "collections" })}
            >
              All collections
            </button>
          }
        />
      </div>
    );
  }
  const cover = placeImage(collection.coverImage);
  return (
    <div className="fade-in mx-auto max-w-7xl px-5 pb-24 pt-10 md:pt-14">
      <button
        type="button"
        onClick={() => navigate({ name: "collections" })}
        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[var(--dim)] hover:text-[var(--text)]"
      >
        <ArrowLeft size={15} aria-hidden /> All collections
      </button>
      <div className="mt-4 grid gap-8 md:grid-cols-12">
        <div className="md:col-span-7">
          <Kicker>Collection · {collection.placeCount} places</Kicker>
          <h1 className="font-display mt-3 text-5xl leading-tight">
            {collection.title}
          </h1>
          <p className="mt-4 max-w-xl text-[16px] leading-relaxed">
            {collection.description}
          </p>
          {collection.editorialNote ? (
            <p className="mt-5 border-l-2 border-[var(--accent)] pl-5 text-[15px] leading-relaxed text-[var(--dim)]">
              {collection.editorialNote}
            </p>
          ) : null}
        </div>
        {cover ? (
          <div className="md:col-span-5">
            <img
              src={cover}
              alt=""
              className="aspect-[4/3] w-full object-cover"
              style={{ borderRadius: "var(--radius)" }}
            />
          </div>
        ) : null}
      </div>
      <div className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {collection.places.map((p, i) => (
          <PlaceCard
            key={p.slug}
            place={p}
            navigate={navigate}
            savedSlugs={savedSlugs}
            rank={i + 1}
          />
        ))}
      </div>
    </div>
  );
}
