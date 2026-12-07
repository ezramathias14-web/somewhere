import { useState, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Bookmark, BookmarkCheck, MapPin } from "lucide-react";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { placeImage } from "./images";

const FIELDS = actionFields<typeof Actions>();

export type Route =
  | { name: "home" }
  | { name: "discover"; mood?: string; query?: string }
  | { name: "moods" }
  | { name: "mood"; slug: string }
  | { name: "place"; slug: string }
  | { name: "collections" }
  | { name: "collection"; slug: string }
  | { name: "neighborhood"; slug: string }
  | { name: "city" }
  | { name: "story"; slug: string }
  | { name: "map" }
  | { name: "saved" }
  | { name: "myCollections" }
  | { name: "journal" }
  | { name: "history" }
  | { name: "submit" }
  | { name: "about" }
  | { name: "admin" };

export type Navigate = (route: Route) => void;

export type Place = ApiResponse<typeof api, "getHome">["featured"][number];
export type Mood = ApiResponse<typeof api, "getHome">["moods"][number];
export type EditorialCollection =
  ApiResponse<typeof api, "getHome">["collections"][number];
export type Story = ApiResponse<typeof api, "getHome">["stories"][number];
export type Neighborhood =
  ApiResponse<typeof api, "getHome">["neighborhoods"][number];

export function priceLabel(level: number | null): string | null {
  if (level == null) return null;
  if (level <= 1) return "Rp · modest";
  if (level === 2) return "RpRp · mid-range";
  return "RpRpRp · splurge";
}

export function quietnessLabel(q: number): string {
  if (q >= 3) return "Very quiet";
  if (q === 2) return "Calm";
  return "Lively";
}

export function formatVerified(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function Kicker({ children }: { children: ReactNode }) {
  return <p className="kicker">{children}</p>;
}

export function SaveButton({
  slug,
  initialSaved,
  large,
}: {
  slug: string;
  initialSaved: boolean;
  large?: boolean;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const queryClient = useQueryClient();
  const toggle = useMutation({
    mutationFn: () => api.toggleBookmark({ slug }),
    onSuccess: (res) => {
      setSaved(res.saved);
      void queryClient.invalidateQueries({ queryKey: ["saved"] });
      void queryClient.invalidateQueries({ queryKey: ["place", slug] });
    },
    onError: (e) => {
      setNotice(e instanceof Error ? e.message : "Could not save this place.");
    },
  });
  const [notice, setNotice] = useState<string | null>(null);
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        aria-label={saved ? "Remove from saved places" : "Save this place"}
        aria-pressed={saved}
        disabled={toggle.isPending}
        onClick={(e) => {
          e.stopPropagation();
          setNotice(null);
          toggle.mutate();
        }}
        className={
          large
            ? "btn-ghost"
            : "inline-flex h-10 w-10 items-center justify-center border hairline bg-[var(--surface)] text-[var(--text)] transition-colors hover:border-[var(--accent)]"
        }
        style={large ? undefined : { borderRadius: "var(--radius)" }}
      >
        {saved ? (
          <BookmarkCheck size={large ? 18 : 17} aria-hidden />
        ) : (
          <Bookmark size={large ? 18 : 17} aria-hidden />
        )}
        {large ? (saved ? "Saved" : "Save place") : null}
      </button>
      {notice ? (
        <span role="alert" className="text-xs text-[var(--accent-ink)]">
          {notice}
        </span>
      ) : null}
    </span>
  );
}

export function PlaceCard({
  place,
  navigate,
  savedSlugs,
  reasons,
  rank,
}: {
  place: Place;
  navigate: Navigate;
  savedSlugs?: Set<string>;
  reasons?: string[];
  rank?: number;
}) {
  const img = placeImage(place.coverImage);
  const go = () => navigate({ name: "place", slug: place.slug });
  return (
    <article className="group flex flex-col">
      <div className="relative overflow-hidden" style={{ borderRadius: "var(--radius)" }}>
        <button
          type="button"
          onClick={go}
          aria-label={`Open ${place.name}`}
          className="block w-full cursor-pointer"
        >
          {img ? (
            <img
              src={img}
              alt={`${place.name} — ${place.neighborhood}, Jakarta`}
              loading="lazy"
              className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex aspect-[4/3] w-full items-center justify-center bg-[var(--surface-2)]">
              <span className="font-display text-2xl text-[var(--dim)]">
                {place.name}
              </span>
            </div>
          )}
        </button>
        <div className="absolute right-3 top-3">
          <SaveButton
            slug={place.slug}
            initialSaved={savedSlugs?.has(place.slug) ?? false}
          />
        </div>
        {rank != null ? (
          <span className="absolute left-3 top-3 flex h-7 w-7 items-center justify-center bg-[var(--text)] text-xs font-semibold text-[var(--bg)]">
            {rank}
          </span>
        ) : null}
      </div>
      <button
        type="button"
        onClick={go}
        className="mt-4 cursor-pointer text-left"
      >
        <p className="meta-label flex items-center gap-1.5">
          <MapPin size={11} aria-hidden />
          {place.neighborhood} · {place.category}
          {place.editorsPick ? (
            <span className="text-[var(--accent-ink)]">· Editor's pick</span>
          ) : null}
        </p>
        <h3 className="font-display mt-1.5 text-[26px] leading-tight">
          {place.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--dim)]">
          {place.description}
        </p>
        {reasons && reasons.length > 0 ? (
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--accent-ink)]">
            {reasons.join(" · ")}
          </p>
        ) : null}
      </button>
    </article>
  );
}

export function MoodCard({
  mood,
  navigate,
  tall,
  ratio,
  index,
}: {
  mood: Mood;
  navigate: Navigate;
  tall?: boolean;
  ratio?: "wide" | "std" | "tall";
  index?: number;
}) {
  const img = placeImage(mood.coverImage);
  const aspect =
    ratio === "wide"
      ? "aspect-[16/10]"
      : ratio === "tall" || tall
        ? "aspect-[3/4]"
        : "aspect-[4/3]";
  return (
    <button
      type="button"
      onClick={() => navigate({ name: "mood", slug: mood.slug })}
      aria-label={`Explore the mood ${mood.name}`}
      className="group relative block w-full cursor-pointer overflow-hidden text-left"
      style={{ borderRadius: "var(--radius)" }}
    >
      {img ? (
        <img
          src={img}
          alt=""
          loading="lazy"
          className={`w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${aspect}`}
        />
      ) : (
        <div className={`w-full bg-[var(--surface-2)] ${aspect}`} />
      )}
      <div className="absolute inset-0 bg-black/25 transition-colors duration-500 group-hover:bg-black/35" />
      {index != null ? (
        <span className="absolute left-4 top-4 font-mono text-[11px] tracking-[0.18em] text-[#f4f2ec]/85">
          N° {String(index + 1).padStart(2, "0")}
        </span>
      ) : null}
      <div className="absolute inset-x-0 bottom-0 p-5 text-[#f4f2ec]">
        <h3 className="font-display text-[28px] leading-tight">{mood.name}</h3>
        <p className="mt-1 text-sm text-[#f4f2ec]/85">{mood.tagline}</p>
        <p className="meta-label mt-2 !text-[#f4f2ec]/70">
          {mood.placeCount} {mood.placeCount === 1 ? "place" : "places"}
        </p>
      </div>
    </button>
  );
}

export function CollectionCard({
  collection,
  navigate,
}: {
  collection: EditorialCollection;
  navigate: Navigate;
}) {
  const img = placeImage(collection.coverImage);
  return (
    <button
      type="button"
      onClick={() => navigate({ name: "collection", slug: collection.slug })}
      aria-label={`Open the collection ${collection.title}`}
      className="group block w-full cursor-pointer text-left"
    >
      <div className="overflow-hidden" style={{ borderRadius: "var(--radius)" }}>
        {img ? (
          <img
            src={img}
            alt=""
            loading="lazy"
            className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="aspect-[16/10] w-full bg-[var(--surface-2)]" />
        )}
      </div>
      <p className="meta-label mt-4">
        Collection · {collection.placeCount} places
      </p>
      <h3 className="font-display mt-1.5 text-[26px] leading-tight">
        {collection.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--dim)]">
        {collection.description}
      </p>
    </button>
  );
}

export function StoryCard({
  story,
  navigate,
}: {
  story: Story;
  navigate: Navigate;
}) {
  const img = placeImage(story.coverImage);
  return (
    <button
      type="button"
      onClick={() => navigate({ name: "story", slug: story.slug })}
      aria-label={`Read the story ${story.title}`}
      className="group block w-full cursor-pointer text-left"
    >
      <div className="overflow-hidden" style={{ borderRadius: "var(--radius)" }}>
        {img ? (
          <img
            src={img}
            alt=""
            loading="lazy"
            className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="aspect-[16/10] w-full bg-[var(--surface-2)]" />
        )}
      </div>
      <p className="meta-label mt-4">
        {story.neighborhood ? `${story.neighborhood} · ` : ""}
        {story.readMinutes} min read
      </p>
      <h3 className="font-display mt-1.5 text-[24px] leading-snug">
        {story.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--dim)]">
        {story.dek}
      </p>
    </button>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="border hairline bg-[var(--surface)] px-6 py-12 text-center">
      <p className="font-display text-2xl">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--dim)]">
        {body}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function LoadingNote({ label }: { label: string }) {
  return (
    <p className="py-16 text-center text-sm text-[var(--dim)]" role="status">
      {label}
    </p>
  );
}

export function NewsletterForm({ dark }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const subscribe = useMutation({
    mutationFn: () => api.subscribeNewsletter({ email: email.trim() }),
    onSuccess: (res) => {
      setDone(
        res.already
          ? "You're already on the list — good taste travels fast."
          : "You're in. The next letter will find you soon.",
      );
      setEmail("");
    },
    onError: (e) =>
      setError(e instanceof Error ? e.message : "That email didn't work."),
  });
  if (done) {
    return (
      <p role="status" className="text-sm leading-relaxed">
        {done}
      </p>
    );
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        if (!email.trim()) {
          setError("Enter your email address first.");
          return;
        }
        subscribe.mutate();
      }}
      className="w-full"
    >
      <div className="flex w-full flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor={dark ? "nl-email-dark" : "nl-email"}>
          Email address
        </label>
        <input
          id={dark ? "nl-email-dark" : "nl-email"}
          {...FIELDS.subscribeNewsletter.email}
          type="email"
          autoComplete="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="field flex-1"
          style={
            dark
              ? {
                  background: "transparent",
                  color: "#f4f2ec",
                  borderColor: "#45443a",
                }
              : undefined
          }
        />
        <button type="submit" disabled={subscribe.isPending} className="btn-primary">
          {subscribe.isPending ? "Joining…" : "Subscribe"}
        </button>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-[var(--accent-ink)]">
          {error}
        </p>
      ) : null}
    </form>
  );
}
