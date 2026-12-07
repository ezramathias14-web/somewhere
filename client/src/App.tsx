import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
Bookmark,
Compass,
History as HistoryIcon,
Home as HomeIcon,
Library,
Map as MapIcon,
Menu,
NotebookPen,
Search,
ShieldCheck,
Sparkles,
X,
} from "lucide-react";
import { api } from "./api";
import type { Navigate, Route } from "./components";
import { Home } from "./views/Home";
import { Discover } from "./views/Discover";
import { MoodDetail, Moods } from "./views/Moods";
import { PlaceDetail } from "./views/PlaceDetail";
import { CollectionDetail, Collections } from "./views/Collections";
import { CityGuide, NeighborhoodGuide, StoryView } from "./views/Guides";
import { MapExplore } from "./views/MapExplore";
import { History, Journal, MyCollections, Saved } from "./views/Personal";
import { About, Admin, Submit } from "./views/Pages";

export function App() {
  const [route, setRoute] = useState<Route>({ name: "home" });
  const [menuOpen, setMenuOpen] = useState(false);
  const importedRef = useRef(false);

  const viewer = useQuery({
    queryKey: ["viewer"],
    queryFn: () => api.getViewer({}),
  });

  useEffect(() => {
    if (importedRef.current) return;
    importedRef.current = true;
    void api.importCatalog({});
  }, []);

  const navigate: Navigate = (r) => {
    setRoute(r);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  const isActive = (names: string[]) => names.includes(route.name);

  const navLink =
    "inline-flex min-h-[44px] items-center px-1 text-sm font-medium transition-colors";
  const navTone = (active: boolean) =>
    active ? "text-[var(--text)]" : "text-[var(--dim)] hover:text-[var(--text)]";

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-[var(--text)] focus:px-4 focus:py-2 focus:text-[var(--bg)]"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b hairline bg-[var(--bg)]/95 pt-safe backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-5">
          <button
            type="button"
            onClick={() => navigate({ name: "home" })}
            className="font-display mr-2 py-3 text-[26px] leading-none tracking-tight"
            aria-label="SOMEWHERE — home"
          >
            somewhere<span className="text-[var(--accent)]">.</span>
          </button>
          <nav aria-label="Main" className="ml-2 hidden items-center gap-5 md:flex">
            <button
              type="button"
              className={`${navLink} ${navTone(isActive(["discover"]))}`}
              onClick={() => navigate({ name: "discover" })}
            >
              Discover
            </button>
            <button
              type="button"
              className={`${navLink} ${navTone(isActive(["moods", "mood"]))}`}
              onClick={() => navigate({ name: "moods" })}
            >
              Moods
            </button>
            <button
              type="button"
              className={`${navLink} ${navTone(isActive(["collections", "collection"]))}`}
              onClick={() => navigate({ name: "collections" })}
            >
              Collections
            </button>
            <button
              type="button"
              className={`${navLink} ${navTone(isActive(["map"]))}`}
              onClick={() => navigate({ name: "map" })}
            >
              Explore Map
            </button>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              aria-label="Search places"
              onClick={() => navigate({ name: "discover" })}
              className="flex h-11 w-11 items-center justify-center text-[var(--dim)] hover:text-[var(--text)]"
            >
              <Search size={19} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Saved places"
              onClick={() => navigate({ name: "saved" })}
              className="flex h-11 w-11 items-center justify-center text-[var(--dim)] hover:text-[var(--text)]"
            >
              <Bookmark size={19} aria-hidden />
            </button>
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="flex h-11 w-11 items-center justify-center text-[var(--text)]"
            >
              {menuOpen ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
            </button>
          </div>
        </div>
        {menuOpen ? (
          <nav
            aria-label="All sections"
            className="border-t hairline bg-[var(--bg)] px-5 py-4"
          >
            <div className="mx-auto grid max-w-7xl gap-1 sm:grid-cols-2">
              <MenuLink
                icon={<Compass size={16} aria-hidden />}
                label="Discover"
                hint="Search, filters, Surprise Me"
                onClick={() => navigate({ name: "discover" })}
              />
              <MenuLink
                icon={<Sparkles size={16} aria-hidden />}
                label="Moods"
                hint="Eight ways to begin"
                onClick={() => navigate({ name: "moods" })}
              />
              <MenuLink
                icon={<Library size={16} aria-hidden />}
                label="Collections"
                hint="Editorial itineraries"
                onClick={() => navigate({ name: "collections" })}
              />
              <MenuLink
                icon={<MapIcon size={16} aria-hidden />}
                label="Explore Map"
                hint="The guide, geographically"
                onClick={() => navigate({ name: "map" })}
              />
              <MenuLink
                icon={<HomeIcon size={16} aria-hidden />}
                label="Jakarta guide"
                hint="Neighbourhoods and stories"
                onClick={() => navigate({ name: "city" })}
              />
              <MenuLink
                icon={<Bookmark size={16} aria-hidden />}
                label="Saved places"
                hint="Your bookmarks"
                onClick={() => navigate({ name: "saved" })}
              />
              <MenuLink
                icon={<Library size={16} aria-hidden />}
                label="My collections"
                hint="Your own itineraries"
                onClick={() => navigate({ name: "myCollections" })}
              />
              <MenuLink
                icon={<NotebookPen size={16} aria-hidden />}
                label="Journal"
                hint="Private notes on visits"
                onClick={() => navigate({ name: "journal" })}
              />
              <MenuLink
                icon={<HistoryIcon size={16} aria-hidden />}
                label="History"
                hint="Where you've wandered"
                onClick={() => navigate({ name: "history" })}
              />
              {viewer.data?.isOwner ? (
                <MenuLink
                  icon={<ShieldCheck size={16} aria-hidden />}
                  label="Editor's desk"
                  hint="Admin and submissions"
                  onClick={() => navigate({ name: "admin" })}
                />
              ) : null}
            </div>
            <p className="mx-auto max-w-7xl pt-3 text-[13px] text-[var(--dim)]">
              Signed in as {viewer.data?.name ?? "a reader of the guide"} —
              your saved places, collections, journal, and history are bound
              to this account and stay private.
            </p>
          </nav>
        ) : null}
      </header>

      <main id="main">
        {route.name === "home" && <Home navigate={navigate} />}
        {route.name === "discover" && (
          <Discover
            key={`${route.mood ?? ""}|${route.query ?? ""}`}
            navigate={navigate}
            initialMood={route.mood}
            initialQuery={route.query}
          />
        )}
        {route.name === "moods" && <Moods navigate={navigate} />}
        {route.name === "mood" && (
          <MoodDetail key={route.slug} slug={route.slug} navigate={navigate} />
        )}
        {route.name === "place" && (
          <PlaceDetail key={route.slug} slug={route.slug} navigate={navigate} />
        )}
        {route.name === "collections" && <Collections navigate={navigate} />}
        {route.name === "collection" && (
          <CollectionDetail
            key={route.slug}
            slug={route.slug}
            navigate={navigate}
          />
        )}
        {route.name === "neighborhood" && (
          <NeighborhoodGuide
            key={route.slug}
            slug={route.slug}
            navigate={navigate}
          />
        )}
        {route.name === "city" && <CityGuide navigate={navigate} />}
        {route.name === "story" && (
          <StoryView key={route.slug} slug={route.slug} navigate={navigate} />
        )}
        {route.name === "map" && <MapExplore navigate={navigate} />}
        {route.name === "saved" && <Saved navigate={navigate} />}
        {route.name === "myCollections" && <MyCollections navigate={navigate} />}
        {route.name === "journal" && <Journal navigate={navigate} />}
        {route.name === "history" && <History navigate={navigate} />}
        {route.name === "submit" && <Submit navigate={navigate} />}
        {route.name === "about" && <About navigate={navigate} />}
        {route.name === "admin" && <Admin />}
      </main>

      <footer className="bg-[var(--text)] text-[var(--bg)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-3xl">
              somewhere<span className="text-[var(--accent)]">.</span>
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed opacity-75">
              Find places that feel like you. An independent editorial guide
              to Jakarta — verified facts, honest descriptions, and discovery
              that starts with a mood.
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 md:col-span-7">
            <div>
              <p className="meta-label !text-[var(--bg)]/60">Explore</p>
              <FooterLink label="Discover" onClick={() => navigate({ name: "discover" })} />
              <FooterLink label="Moods" onClick={() => navigate({ name: "moods" })} />
              <FooterLink label="Collections" onClick={() => navigate({ name: "collections" })} />
              <FooterLink label="Explore Map" onClick={() => navigate({ name: "map" })} />
              <FooterLink label="Jakarta guide" onClick={() => navigate({ name: "city" })} />
            </div>
            <div>
              <p className="meta-label !text-[var(--bg)]/60">The guide</p>
              <FooterLink label="About" onClick={() => navigate({ name: "about" })} />
              <FooterLink label="Submit a place" onClick={() => navigate({ name: "submit" })} />
              <FooterLink label="Saved places" onClick={() => navigate({ name: "saved" })} />
              <FooterLink label="Journal" onClick={() => navigate({ name: "journal" })} />
            </div>
          </nav>
        </div>
        <div className="border-t border-white/15">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-5 py-5 text-[13px] opacity-70">
            <p>© 2026 SOMEWHERE — an independent publication.</p>
            <p>Place facts verified against source records; last verification shown on every place page.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function MenuLink({
  icon,
  label,
  hint,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  hint: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[52px] cursor-pointer items-center gap-3 px-2 text-left hover:bg-[var(--surface)]"
    >
      <span className="text-[var(--accent-ink)]">{icon}</span>
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-[var(--dim)]">{hint}</span>
      </span>
    </button>
  );
}

function FooterLink({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="block min-h-[36px] cursor-pointer py-1 text-left text-sm opacity-85 hover:opacity-100"
    >
      {label}
    </button>
  );
}
