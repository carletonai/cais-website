import {
  type ReactNode,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigationType,
} from "react-router";
import { MotionConfig } from "framer-motion";
import HomePage from "./home/home";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import RouteMeta from "../components/RouteMeta";
import { NowProvider } from "@/lib/useNow";

// The landing page stays in the main bundle — it is the most common entry and
// shares most of its components with the shell. Every other page is split out,
// which keeps the 1,500-line resources terminal off the critical path.
const Projects = lazy(() => import("./projects/projects"));
const Events = lazy(() => import("./events/events"));
const EventPage = lazy(() => import("./events/event-page"));
const Contact = lazy(() => import("./contact/contact"));
const Team = lazy(() => import("./team/team"));
const PastTeams = lazy(() => import("./past-teams/past-teams"));
const Governance = lazy(() => import("./governance/governance"));
const Resources = lazy(() => import("./resources/resources"));
const CommandPalette = lazy(() => import("../components/CommandPalette"));

/** Holds a full screen while a route chunk arrives, so the footer does not
 *  flash up the page and jump away again. */
const RouteFallback = () => (
  <div
    className="flex min-h-[100dvh] items-start justify-center pt-[30vh]"
    role="status"
    aria-live="polite"
  >
    <span className="sr-only">Loading page…</span>
    <div className="size-8 animate-spin rounded-full border-2 border-border border-t-foreground" />
  </div>
);

const focusHeading = (el: HTMLElement) => {
  if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
  el.focus({ preventScroll: true });
};

/**
 * After a client-side navigation: start the new page at its top, move focus
 * to its heading, and say which page it is, as a full page load would. A link
 * with a hash ("/events#past-events") lands on that section
 * instead, since the router changes the hash without scrolling; keyed on the
 * navigation too, so a second link to the same hash still scrolls. Back and
 * forward keep the browser's own scroll restoration.
 */
const RouteChange = () => {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const [announcement, setAnnouncement] = useState("");
  const first = useRef(true);

  useEffect(() => {
    // A full page load scrolls and announces itself, unless it has a hash
    // whose section only exists once the page's code has run.
    const initial = first.current;
    first.current = false;
    if (initial && !hash) return;
    if (navigationType !== "POP" && !hash) window.scrollTo(0, 0);
    // RouteMeta sets the title in an effect too; read it once both have run.
    // Lazy pages may still be loading, so wait (briefly) for their heading.
    let tries = 0;
    const timer = setInterval(() => {
      const main = document.getElementById("main-content");
      const heading = main?.querySelector<HTMLElement>("h1");
      if (!heading && ++tries < 40) return;
      clearInterval(timer);
      if (!initial) setAnnouncement(document.title);
      if (hash) {
        const target = document.getElementById(hash.slice(1));
        if (!target) return;
        // A past team's year is folded until something links to it.
        if (target instanceof HTMLDetailsElement) target.open = true;
        target.scrollIntoView();
        focusHeading(target.querySelector<HTMLElement>("h2") ?? target);
        return;
      }
      if (heading) focusHeading(heading);
      else main?.focus({ preventScroll: true });
    }, 50);
    return () => clearInterval(timer);
  }, [pathname, hash, key, navigationType]);

  return (
    <p role="status" aria-live="polite" className="sr-only">
      {announcement}
    </p>
  );
};

/**
 * ⌘K / Ctrl+K or "/" opens search; the palette's code loads on first use.
 * Its state lives here, beside the page rather than above it: an update above
 * the page's Suspense while the page is still hydrating (search opened during
 * load) would make React drop the prerendered page and show its fallback.
 */
const SearchPalette = () => {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName ?? "");
      const combo =
        (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      // A bare "/" is a shortcut only on the page itself, not over a dialog
      // (Radix renders a dialog's content only while it is open).
      const inDialog = document.querySelector('[role="dialog"]') !== null;
      if (
        combo ||
        (event.key === "/" && !typing && !inDialog && !event.altKey)
      ) {
        event.preventDefault();
        setLoaded(true);
        setOpen(true);
      }
    };
    const onOpen = () => {
      setLoaded(true);
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("cais:open-search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("cais:open-search", onOpen);
    };
  }, []);

  if (!loaded) return null;
  return (
    <Suspense fallback={null}>
      <CommandPalette open={open} onOpenChange={setOpen} />
    </Suspense>
  );
};

/**
 * What wraps the app both in the browser (src/main.tsx) and when the build
 * prerenders each page (src/entry-server.tsx): the motion settings and the
 * page's clock, started at `now` so the browser's first render matches the
 * prerendered HTML.
 */
export const AppProviders = ({
  now,
  children,
}: {
  now?: Date;
  children: ReactNode;
}) => (
  // 2.3.3 Animation from Interactions — framer-motion drives these from JS,
  // so the CSS prefers-reduced-motion block cannot reach them.
  <MotionConfig reducedMotion="user">
    <NowProvider initial={now}>{children}</NowProvider>
  </MotionConfig>
);

/** The site inside a router: BrowserRouter in the browser, StaticRouter at
 *  build time. */
export const AppShell = () => (
  <>
    <RouteMeta />
    <RouteChange />
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main
        id="main-content"
        tabIndex={-1}
        className="w-full grow pt-16 focus:outline-none"
      >
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/events" element={<Events />} />
            <Route path="/events/:slug" element={<EventPage />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/team" element={<Team />} />
            <Route path="/team/past" element={<PastTeams />} />
            <Route path="/governance" element={<Governance />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <SearchPalette />
    </div>
  </>
);

const App = () => (
  <BrowserRouter>
    <AppShell />
  </BrowserRouter>
);

export default App;
