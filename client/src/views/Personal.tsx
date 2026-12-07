import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Plus, Search, Trash2 } from "lucide-react";
import { api } from "../api";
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

export function Saved({ navigate }: { navigate: Navigate }) {
  const [query, setQuery] = useState("");
  const saved = useQuery({
    queryKey: ["saved", query],
    queryFn: () => api.listSaved({ query }),
  });
  const allSaved = useQuery({
    queryKey: ["saved", ""],
    queryFn: () => api.listSaved({ query: "" }),
  });
  const savedSlugs = new Set((allSaved.data?.places ?? []).map((p) => p.slug));

  return (
    <div className="fade-in mx-auto max-w-7xl px-5 pb-24 pt-10 md:pt-14">
      <Kicker>Your library</Kicker>
      <h1 className="font-display mt-3 text-4xl leading-tight md:text-5xl">
        Saved places
      </h1>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[var(--dim)]">
        The places you're keeping for the right day.
      </p>
      <div className="relative mt-8 max-w-md">
        <Search
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--dim)]"
          aria-hidden
        />
        <label className="sr-only" htmlFor="saved-search">
          Search your saved places
        </label>
        <input
          id="saved-search"
          {...FIELDS.listSaved.query}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your saved places…"
          className="field !pl-10"
        />
      </div>
      {saved.isPending ? (
        <LoadingNote label="Opening your library…" />
      ) : (saved.data?.places ?? []).length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title={query ? "No saved place matches that search." : "Nothing saved yet."}
            body={
              query
                ? "Try a different word — or browse the guide for somewhere new."
                : "Tap the bookmark on any place and it will wait for you here."
            }
            action={
              <button
                type="button"
                className="btn-primary"
                onClick={() => navigate({ name: "discover" })}
              >
                Discover places
              </button>
            }
          />
        </div>
      ) : (
        <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {(saved.data?.places ?? []).map((p) => (
            <PlaceCard
              key={p.slug}
              place={p}
              navigate={navigate}
              savedSlugs={savedSlugs}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function MyCollections({ navigate }: { navigate: Navigate }) {
  const queryClient = useQueryClient();
  const data = useQuery({
    queryKey: ["myCollections"],
    queryFn: () => api.listMyCollections({}),
  });
  const saved = useQuery({
    queryKey: ["saved", ""],
    queryFn: () => api.listSaved({ query: "" }),
  });
  const savedSlugs = new Set((saved.data?.places ?? []).map((p) => p.slug));
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const create = useMutation({
    mutationFn: () =>
      api.createCollection({ name: name.trim(), description: description.trim(), isPublic }),
    onSuccess: () => {
      setName("");
      setDescription("");
      setIsPublic(false);
      setFormOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["myCollections"] });
    },
    onError: (e) =>
      setFormError(e instanceof Error ? e.message : "Could not create it."),
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.deleteCollection({ id }),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["myCollections"] }),
    onError: (e) =>
      setFormError(e instanceof Error ? e.message : "Could not delete it."),
  });
  const removePlace = useMutation({
    mutationFn: (args: { collectionId: number; slug: string }) =>
      api.toggleCollectionPlace(args),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["myCollections"] }),
  });

  const collections = data.data?.collections ?? [];

  return (
    <div className="fade-in mx-auto max-w-7xl px-5 pb-24 pt-10 md:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Kicker>Your library</Kicker>
          <h1 className="font-display mt-3 text-4xl leading-tight md:text-5xl">
            My collections
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[var(--dim)]">
            Your own itineraries — a Jakarta weekend, a list for a visiting
            friend, places for when it rains.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => setFormOpen((v) => !v)}
          aria-expanded={formOpen}
        >
          <Plus size={16} aria-hidden /> New collection
        </button>
      </div>

      {formOpen ? (
        <form
          className="mt-8 max-w-xl border hairline bg-[var(--surface)] p-6"
          onSubmit={(e) => {
            e.preventDefault();
            setFormError(null);
            if (!name.trim()) {
              setFormError("Give the collection a name first.");
              return;
            }
            create.mutate();
          }}
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="col-name" className="meta-label mb-2 block">
                Collection name
              </label>
              <input
                id="col-name"
                {...FIELDS.createCollection.name}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="My Jakarta Weekend"
                className="field"
              />
            </div>
            <div>
              <label htmlFor="col-desc" className="meta-label mb-2 block">
                Description (optional)
              </label>
              <textarea
                id="col-desc"
                {...FIELDS.createCollection.description}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="What is this collection for?"
                className="field"
              />
            </div>
            <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              Public collection (anyone with the guide can see it exists)
            </label>
            {formError ? (
              <p role="alert" className="text-sm text-[var(--accent-ink)]">
                {formError}
              </p>
            ) : null}
            <button type="submit" className="btn-primary" disabled={create.isPending}>
              {create.isPending ? "Creating…" : "Create collection"}
            </button>
          </div>
        </form>
      ) : null}

      {data.isPending ? (
        <LoadingNote label="Opening your collections…" />
      ) : collections.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="No collections yet."
            body="Create one, then add places to it from any place page — look for “Keep it somewhere”."
          />
        </div>
      ) : (
        <div className="mt-12 space-y-16">
          {collections.map((c) => (
            <section key={c.id} className="border-t hairline pt-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="meta-label">
                    {c.isPublic ? "Public" : "Private"} · {c.places.length}{" "}
                    {c.places.length === 1 ? "place" : "places"}
                  </p>
                  <h2 className="font-display mt-1.5 text-3xl">{c.name}</h2>
                  {c.description ? (
                    <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[var(--dim)]">
                      {c.description}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[var(--dim)] hover:text-[var(--accent-ink)]"
                  onClick={() => remove.mutate(c.id)}
                  aria-label={`Delete the collection ${c.name}`}
                >
                  <Trash2 size={15} aria-hidden /> Delete
                </button>
              </div>
              {c.places.length === 0 ? (
                <p className="mt-5 text-sm text-[var(--dim)]">
                  Empty for now — open any place and add it from “Keep it
                  somewhere”.
                </p>
              ) : (
                <div className="mt-7 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                  {c.places.map((p) => (
                    <div key={p.slug} className="relative">
                      <PlaceCard
                        place={p}
                        navigate={navigate}
                        savedSlugs={savedSlugs}
                      />
                      <button
                        type="button"
                        className="mt-2 min-h-[36px] text-[13px] font-medium text-[var(--dim)] hover:text-[var(--accent-ink)]"
                        onClick={() =>
                          removePlace.mutate({ collectionId: c.id, slug: p.slug })
                        }
                        aria-label={`Remove ${p.name} from ${c.name}`}
                      >
                        Remove from this collection
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export function Journal({ navigate }: { navigate: Navigate }) {
  const queryClient = useQueryClient();
  const data = useQuery({
    queryKey: ["journal"],
    queryFn: () => api.listJournal({}),
  });
  const discover = useQuery({
    queryKey: ["discover", "", undefined, undefined, undefined, undefined, undefined, false, "name"],
    queryFn: () =>
      api.discoverPlaces({ query: "", sort: "name" }),
  });
  const [placeSlug, setPlaceSlug] = useState("");
  const [note, setNote] = useState("");
  const [visitDate, setVisitDate] = useState(
    () => new Date().toISOString().slice(0, 10),
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const add = useMutation({
    mutationFn: () => {
      const place = (discover.data?.places ?? []).find((p) => p.slug === placeSlug);
      return api.addJournalEntry({
        placeSlug: placeSlug || undefined,
        placeName: place ? place.name : "A place of my own",
        note: note.trim(),
        visitDate,
      });
    },
    onSuccess: () => {
      setNote("");
      setPlaceSlug("");
      setFormOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["journal"] });
    },
    onError: (e) =>
      setFormError(e instanceof Error ? e.message : "Could not save the entry."),
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.deleteJournalEntry({ id }),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["journal"] }),
  });

  const entries = data.data?.entries ?? [];

  return (
    <div className="fade-in mx-auto max-w-4xl px-5 pb-24 pt-10 md:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Kicker>Private · only you</Kicker>
          <h1 className="font-display mt-3 text-4xl leading-tight md:text-5xl">
            Journal
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[var(--dim)]">
            Where you've been, and what it was like. Nobody else reads this.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => setFormOpen((v) => !v)}
          aria-expanded={formOpen}
        >
          <BookOpen size={16} aria-hidden /> New entry
        </button>
      </div>

      {formOpen ? (
        <form
          className="mt-8 border hairline bg-[var(--surface)] p-6"
          onSubmit={(e) => {
            e.preventDefault();
            setFormError(null);
            if (!visitDate) {
              setFormError("Pick the date you visited.");
              return;
            }
            add.mutate();
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="j-place" className="meta-label mb-2 block">
                Place from the guide
              </label>
              <select
                id="j-place"
                value={placeSlug}
                onChange={(e) => setPlaceSlug(e.target.value)}
                className="field"
              >
                <option value="">A place of my own</option>
                {(discover.data?.places ?? []).map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="j-date" className="meta-label mb-2 block">
                Date visited
              </label>
              <input
                id="j-date"
                type="date"
                {...FIELDS.addJournalEntry.visitDate}
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="field"
              />
            </div>
          </div>
          <div className="mt-4">
            <label htmlFor="j-note" className="meta-label mb-2 block">
              Your memory of it
            </label>
            <textarea
              id="j-note"
              {...FIELDS.addJournalEntry.note}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              placeholder="What happened, who was there, what you'd tell a friend…"
              className="field"
            />
          </div>
          {formError ? (
            <p role="alert" className="mt-3 text-sm text-[var(--accent-ink)]">
              {formError}
            </p>
          ) : null}
          <button type="submit" className="btn-primary mt-5" disabled={add.isPending}>
            {add.isPending ? "Saving…" : "Save entry"}
          </button>
        </form>
      ) : null}

      {data.isPending ? (
        <LoadingNote label="Opening your journal…" />
      ) : entries.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="No visits recorded yet."
            body="After your next somewhere, come back and write it down while it's fresh."
            action={
              <button
                type="button"
                className="btn-ghost"
                onClick={() => navigate({ name: "discover" })}
              >
                Find somewhere to go
              </button>
            }
          />
        </div>
      ) : (
        <ol className="mt-10 space-y-0">
          {entries.map((e) => (
            <li key={e.id} className="border-t hairline py-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="meta-label">
                  {new Date(`${e.visitDate}T00:00:00`).toLocaleDateString("en-GB", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
                <button
                  type="button"
                  aria-label={`Delete the journal entry for ${e.placeName}`}
                  onClick={() => remove.mutate(e.id)}
                  className="inline-flex min-h-[36px] items-center gap-1 text-[13px] font-medium text-[var(--dim)] hover:text-[var(--accent-ink)]"
                >
                  <Trash2 size={13} aria-hidden /> Delete
                </button>
              </div>
              {e.placeSlug ? (
                <button
                  type="button"
                  onClick={() => navigate({ name: "place", slug: e.placeSlug as string })}
                  className="font-display mt-1 cursor-pointer text-left text-[26px] leading-tight hover:text-[var(--accent-ink)]"
                >
                  {e.placeName}
                </button>
              ) : (
                <p className="font-display mt-1 text-[26px] leading-tight">
                  {e.placeName}
                </p>
              )}
              {e.note ? (
                <p className="mt-2 max-w-2xl whitespace-pre-line text-[15px] leading-relaxed text-[var(--dim)]">
                  {e.note}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function History({ navigate }: { navigate: Navigate }) {
  const queryClient = useQueryClient();
  const data = useQuery({
    queryKey: ["history"],
    queryFn: () => api.listHistory({ limit: 60 }),
  });
  const clear = useMutation({
    mutationFn: () => api.clearHistory({}),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["history"] }),
  });
  const events = data.data?.events ?? [];

  return (
    <div className="fade-in mx-auto max-w-4xl px-5 pb-24 pt-10 md:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Kicker>Your library</Kicker>
          <h1 className="font-display mt-3 text-4xl leading-tight md:text-5xl">
            Discovery history
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[var(--dim)]">
            Places you've opened, moods you've explored, and searches you've
            run — private to you.
          </p>
        </div>
        {events.length > 0 ? (
          <button
            type="button"
            className="btn-ghost"
            onClick={() => clear.mutate()}
            disabled={clear.isPending}
          >
            Clear history
          </button>
        ) : null}
      </div>
      {data.isPending ? (
        <LoadingNote label="Reading your history…" />
      ) : events.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="Nothing here yet."
            body="As you wander the guide, your trail appears here — and only here."
            action={
              <button
                type="button"
                className="btn-primary"
                onClick={() => navigate({ name: "discover" })}
              >
                Start wandering
              </button>
            }
          />
        </div>
      ) : (
        <ol className="mt-10">
          {events.map((e) => (
            <li
              key={e.id}
              className="flex flex-wrap items-baseline justify-between gap-2 border-t hairline py-4"
            >
              {e.kind === "view" && e.refSlug ? (
                <button
                  type="button"
                  onClick={() => navigate({ name: "place", slug: e.refSlug as string })}
                  className="cursor-pointer text-left text-[15px] font-medium hover:text-[var(--accent-ink)]"
                >
                  {e.label}
                </button>
              ) : e.kind === "mood" && e.refSlug ? (
                <button
                  type="button"
                  onClick={() => navigate({ name: "mood", slug: e.refSlug as string })}
                  className="cursor-pointer text-left text-[15px] font-medium hover:text-[var(--accent-ink)]"
                >
                  {e.label}
                </button>
              ) : (
                <span className="text-[15px]">{e.label}</span>
              )}
              <span className="meta-label">
                {e.kind === "view"
                  ? "Place"
                  : e.kind === "mood"
                    ? "Mood"
                    : "Search"}{" "}
                ·{" "}
                {new Date(e.createdAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                })}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
