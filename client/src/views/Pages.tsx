import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Send } from "lucide-react";
import { api } from "../api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../../server/src/actions";
import {
Kicker,
LoadingNote,
NewsletterForm,
type Navigate,
} from "../components";

const FIELDS = actionFields<typeof Actions>();

const CATEGORIES = [
  "Coffee & Cafes",
  "Food & Dining",
  "Art & Culture",
  "Hidden Spaces",
  "Shopping",
  "Architecture",
  "Something else",
];

export function Submit({ navigate }: { navigate: Navigate }) {
  const [placeName, setPlaceName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Jakarta");
  const [category, setCategory] = useState(CATEGORIES[0] as string);
  const [link, setLink] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = useMutation({
    mutationFn: () =>
      api.submitPlace({
        placeName: placeName.trim(),
        address: address.trim(),
        city: city.trim(),
        category,
        link: link.trim() ? link.trim() : undefined,
        reason: reason.trim(),
      }),
    onSuccess: () => setDone(true),
    onError: (e) =>
      setError(e instanceof Error ? e.message : "The suggestion didn't save."),
  });

  if (done) {
    return (
      <div className="fade-in mx-auto max-w-2xl px-5 pb-24 pt-16 text-center">
        <CheckCircle2 size={40} className="mx-auto text-[var(--accent-ink)]" aria-hidden />
        <h1 className="font-display mt-5 text-4xl">Thank you — it's with the editors.</h1>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-[var(--dim)]">
          Every suggestion is read and verified before it can join the guide.
          Nothing is published automatically — that's what keeps SOMEWHERE
          honest.
        </p>
        <button
          type="button"
          className="btn-primary mt-7"
          onClick={() => navigate({ name: "discover" })}
        >
          Back to discovery
        </button>
      </div>
    );
  }

  return (
    <div className="fade-in mx-auto max-w-3xl px-5 pb-24 pt-10 md:pt-14">
      <Kicker>Submit a place</Kicker>
      <h1 className="font-display mt-3 text-4xl leading-tight md:text-5xl">
        Know somewhere we don't?
      </h1>
      <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[var(--dim)]">
        Suggest a place for the guide. Editors verify every fact — name,
        address, hours — before anything is published, so give us the real
        details and tell us why it deserves discovery.
      </p>
      <form
        className="mt-10 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          if (placeName.trim().length < 2) {
            setError("Tell us the place's name.");
            return;
          }
          if (address.trim().length < 5) {
            setError("Add the real address — the editors will verify it.");
            return;
          }
          if (reason.trim().length < 10) {
            setError("Tell us a little more about why this place deserves discovery (at least a sentence).");
            return;
          }
          submit.mutate();
        }}
      >
        <div>
          <label htmlFor="s-name" className="meta-label mb-2 block">
            Place name
          </label>
          <input
            id="s-name"
            {...FIELDS.submitPlace.placeName}
            value={placeName}
            onChange={(e) => setPlaceName(e.target.value)}
            className="field"
            placeholder="The name as it appears on the door"
          />
        </div>
        <div>
          <label htmlFor="s-address" className="meta-label mb-2 block">
            Address
          </label>
          <input
            id="s-address"
            {...FIELDS.submitPlace.address}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="field"
            placeholder="Street, number, neighbourhood"
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="s-city" className="meta-label mb-2 block">
              City
            </label>
            <input
              id="s-city"
              {...FIELDS.submitPlace.city}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="s-category" className="meta-label mb-2 block">
              Category
            </label>
            <select
              id="s-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="field"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="s-link" className="meta-label mb-2 block">
            Website or social media (optional)
          </label>
          <input
            id="s-link"
            {...FIELDS.submitPlace.link}
            value={link}
            onChange={(e) => setLink(e.target.value)}
            className="field"
            placeholder="https://…"
          />
        </div>
        <div>
          <label htmlFor="s-reason" className="meta-label mb-2 block">
            Why this place deserves discovery
          </label>
          <textarea
            id="s-reason"
            {...FIELDS.submitPlace.reason}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={5}
            className="field"
            placeholder="What happens there, who loves it, and what mood it belongs to…"
          />
        </div>
        {error ? (
          <p role="alert" className="text-sm text-[var(--accent-ink)]">
            {error}
          </p>
        ) : null}
        <button type="submit" className="btn-primary" disabled={submit.isPending}>
          <Send size={15} aria-hidden />
          {submit.isPending ? "Sending…" : "Send to the editors"}
        </button>
        <p className="text-[13px] leading-relaxed text-[var(--dim)]">
          Suggestions are stored with a pending status and reviewed by an
          editor. Photographs can be shared with the editors after review —
          we never publish images we don't have the right to use.
        </p>
      </form>
    </div>
  );
}

export function About({ navigate }: { navigate: Navigate }) {
  return (
    <div className="fade-in mx-auto max-w-3xl px-5 pb-24 pt-10 md:pt-14">
      <Kicker>About</Kicker>
      <h1 className="font-display mt-3 text-[40px] leading-[1.1] md:text-[52px]">
        Find places that feel like you.
      </h1>
      <div className="mt-8 space-y-6 text-[17px] leading-[1.8]">
        <p>
          SOMEWHERE is an independent editorial discovery platform. It starts
          from a simple observation: people rarely want "a café" — they want
          somewhere quiet, somewhere to read, somewhere to celebrate,
          somewhere to disappear for an afternoon. So the guide is organised
          by mood first, and by category second.
        </p>
        <p>
          Every place here is verified before it is published: the name, the
          address, the hours, the links. Editorial writing — why we love a
          place, which mood it serves — is clearly the guide's own voice, and
          it is kept separate from the verified facts, which carry the date
          they were last checked. There are no invented ratings, no borrowed
          reviews, and no places we cannot stand behind.
        </p>
        <p>
          The first city is Jakarta, where the guide began: nineteen places
          across ten neighbourhoods, each one somewhere the editors would
          send a friend. The architecture is ready for more cities, more
          languages, and more moods — but the standard travels with it: small,
          verified, and honest.
        </p>
        <p>
          The final test of every entry is a feeling:{" "}
          <em className="font-display text-[19px]">
            "I wasn't looking for this place, but I'm glad I found it."
          </em>
        </p>
      </div>
      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {[
          {
            t: "Mood first",
            d: "Discovery begins with how you feel, not with a category list.",
          },
          {
            t: "Verified facts",
            d: "Names, addresses, and hours checked against source records — with the date shown.",
          },
          {
            t: "Editorial voice",
            d: "Descriptions are written by the guide, and labelled as ours.",
          },
        ].map((x) => (
          <div key={x.t} className="border hairline bg-[var(--surface)] p-5">
            <h2 className="font-display text-[22px]">{x.t}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{x.d}</p>
          </div>
        ))}
      </div>
      <div className="mt-12 flex flex-wrap gap-3">
        <button
          type="button"
          className="btn-primary"
          onClick={() => navigate({ name: "discover" })}
        >
          Start discovering
        </button>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => navigate({ name: "submit" })}
        >
          Submit a place
        </button>
      </div>
      <div className="mt-16 border-t hairline pt-10">
        <h2 className="font-display text-3xl">Good places are worth sharing.</h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--dim)]">
          Join the letter for new discoveries as the guide grows.
        </p>
        <div className="mt-5 max-w-lg">
          <NewsletterForm />
        </div>
      </div>
    </div>
  );
}

export function Admin() {
  const queryClient = useQueryClient();
  const viewer = useQuery({ queryKey: ["viewer"], queryFn: () => api.getViewer({}) });
  const overview = useQuery({
    queryKey: ["adminOverview"],
    queryFn: () => api.getAdminOverview({}),
  });
  const places = useQuery({
    queryKey: ["adminPlaces"],
    queryFn: () => api.listAdminPlaces({}),
    enabled: Boolean(viewer.data?.isOwner),
  });
  const submissions = useQuery({
    queryKey: ["adminSubmissions"],
    queryFn: () => api.listSubmissions({}),
    enabled: Boolean(viewer.data?.isOwner),
  });

  const setStatus = useMutation({
    mutationFn: (args: { slug: string; status: "published" | "archived" }) =>
      api.setPlaceStatus(args),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["adminPlaces"] });
      void queryClient.invalidateQueries({ queryKey: ["adminOverview"] });
      void queryClient.invalidateQueries({ queryKey: ["home"] });
    },
  });
  const setSubmission = useMutation({
    mutationFn: (args: { id: number; status: "approved" | "rejected" | "pending" }) =>
      api.setSubmissionStatus(args),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["adminSubmissions"] });
      void queryClient.invalidateQueries({ queryKey: ["adminOverview"] });
    },
  });

  if (viewer.isPending || overview.isPending) {
    return <LoadingNote label="Checking the editor's desk…" />;
  }
  if (!viewer.data?.isOwner) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 text-center">
        <p className="font-display text-3xl">The editor's desk is private.</p>
        <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
          This panel belongs to the guide's editors. If that's you, open
          SOMEWHERE from the account that owns it.
        </p>
      </div>
    );
  }
  const o = overview.data;
  const stats = o
    ? [
        { label: "Places in catalog", value: o.places },
        { label: "Published", value: o.published },
        { label: "Archived", value: o.archived },
        { label: "Moods", value: o.moods },
        { label: "Collections", value: o.collections },
        { label: "Stories", value: o.stories },
        { label: "Pending submissions", value: o.pendingSubmissions },
        { label: "Newsletter subscribers", value: o.newsletterSubscribers },
      ]
    : [];

  return (
    <div className="fade-in mx-auto max-w-7xl px-5 pb-24 pt-10 md:pt-14">
      <Kicker>Editorial admin</Kicker>
      <h1 className="font-display mt-3 text-4xl leading-tight md:text-5xl">
        The editor's desk
      </h1>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[var(--dim)]">
        Real counts from the guide's own database — nothing here is estimated
        or embellished.
      </p>

      <div className="mt-10 grid grid-cols-2 gap-px border hairline bg-[var(--border)] md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-[var(--surface)] p-5">
            <p className="font-display text-4xl">{s.value}</p>
            <p className="meta-label mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <h2 className="font-display mt-16 text-3xl">Submissions</h2>
      {(submissions.data?.submissions ?? []).length === 0 ? (
        <p className="mt-4 text-sm text-[var(--dim)]">
          No submissions yet. Suggestions from the Submit page will wait here
          for review.
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {(submissions.data?.submissions ?? []).map((s) => (
            <article key={s.id} className="border hairline bg-[var(--surface)] p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-[22px]">{s.placeName}</h3>
                <span className="meta-label capitalize">{s.status}</span>
              </div>
              <p className="mt-1 text-sm text-[var(--dim)]">
                {s.address} · {s.city} · {s.category}
              </p>
              <p className="mt-3 text-sm leading-relaxed">{s.reason}</p>
              {s.link ? (
                <a
                  href={s.link}
                  target="_blank"
                  rel="noopener"
                  className="mt-2 inline-block text-sm font-medium text-[var(--accent-ink)]"
                >
                  {s.link}
                </a>
              ) : null}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="chip"
                  disabled={setSubmission.isPending || s.status === "approved"}
                  onClick={() => setSubmission.mutate({ id: s.id, status: "approved" })}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="chip"
                  disabled={setSubmission.isPending || s.status === "rejected"}
                  onClick={() => setSubmission.mutate({ id: s.id, status: "rejected" })}
                >
                  Reject
                </button>
                <button
                  type="button"
                  className="chip"
                  disabled={setSubmission.isPending || s.status === "pending"}
                  onClick={() => setSubmission.mutate({ id: s.id, status: "pending" })}
                >
                  Back to pending
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <h2 className="font-display mt-16 text-3xl">Places & publication</h2>
      <p className="mt-2 text-sm text-[var(--dim)]">
        Archiving removes a place from every public surface immediately;
        publishing restores it.
      </p>
      <div className="mt-6 divide-y divide-[var(--border)] border-y hairline">
        {(places.data?.places ?? []).map((p) => (
          <div
            key={p.slug}
            className="flex flex-wrap items-center justify-between gap-3 py-4"
          >
            <div>
              <p className="font-display text-[20px] leading-tight">{p.name}</p>
              <p className="meta-label mt-0.5">
                {p.neighborhood} · {p.category} ·{" "}
                {p.verified ? "Verified" : "Unverified"} · {p.status}
              </p>
            </div>
            {p.status === "published" ? (
              <button
                type="button"
                className="chip"
                disabled={setStatus.isPending}
                onClick={() => setStatus.mutate({ slug: p.slug, status: "archived" })}
              >
                Archive
              </button>
            ) : (
              <button
                type="button"
                className="chip"
                disabled={setStatus.isPending}
                onClick={() => setStatus.mutate({ slug: p.slug, status: "published" })}
              >
                Publish
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
