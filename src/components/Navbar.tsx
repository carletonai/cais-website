import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { MenuIcon, SearchIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DISCORD_URL } from "@/lib/links";
import { cn } from "@/lib/utils";

/** Every page a visitor goes looking for. The rest are in the footer. */
const NAV_ITEMS = [
  { label: "Events", path: "/events" },
  { label: "Projects", path: "/projects" },
  { label: "Team", path: "/team" },
  { label: "Contact", path: "/contact" },
] as const;

/** The current page's link, or that of the section it is in: an event's page
 *  counts as Events, past teams as Team. */
const current = (path: string, pathname: string) =>
  pathname === path
    ? "page"
    : pathname.startsWith(`${path}/`)
      ? "true"
      : undefined;

const openSearch = () => window.dispatchEvent(new Event("cais:open-search"));

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // "/events/" is served the "/events" page: match the links the same way,
  // and the way the build rendered them.
  const pathname = useLocation().pathname.replace(/\/+$/, "") || "/";
  const menuButton = useRef<HTMLButtonElement>(null);

  // Any navigation (a link, search, back) closes the menu.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setIsMobileMenuOpen(false);
  }

  // Escape closes the mobile menu and returns focus to its button.
  // While the sheet is open: Escape closes it, and the page behind it is
  // neither scrollable nor reachable with the keyboard.
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    // Turned sideways, a phone can be wide enough for the full bar, which
    // hides the sheet and its button: close it rather than leave the page
    // locked behind nothing.
    const wide = window.matchMedia?.("(min-width: 48rem)");
    const close = () => setIsMobileMenuOpen(false);
    wide?.addEventListener("change", close);
    const behind = [
      document.getElementById("main-content"),
      document.querySelector("footer"),
    ].filter((el): el is HTMLElement => el !== null);
    behind.forEach((el) => el.setAttribute("inert", ""));
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      wide?.removeEventListener("change", close);
      behind.forEach((el) => el.removeAttribute("inert"));
      document.body.style.overflow = overflow;
    };
  }, [isMobileMenuOpen]);

  return (
    <nav aria-label="Main" className="fixed inset-x-0 top-0 z-50">
      {/* The blur is on the bar, not the <nav>: a backdrop-filter makes its
          element the containing block for fixed descendants, which pinned the
          sheet below to the bar's own 64px and left it 1px tall. */}
      <div className="border-b border-border bg-background/90 backdrop-blur-lg">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/"
            aria-label="Carleton AI Society — home"
            className="flex min-h-11 items-center gap-3"
          >
            <img src="/logo.svg" alt="CAIS Logo" className="h-9 w-auto" />
            <span className="hidden font-heading font-semibold sm:inline">
              Carleton AI Society
            </span>
          </Link>

          <div className="flex items-center">
            <div className="hidden items-center md:flex">
              {NAV_ITEMS.map(({ label, path }) => (
                <Link
                  key={path}
                  to={path}
                  aria-current={current(path, pathname)}
                  className={cn(
                    "inline-flex min-h-11 items-center px-4 text-sm font-medium transition-colors hover:text-foreground",
                    current(path, pathname)
                      ? "text-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {label}
                </Link>
              ))}
            </div>
            <button
              type="button"
              onClick={openSearch}
              className="inline-flex size-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
            >
              <SearchIcon aria-hidden="true" className="size-5" />
              <span className="sr-only">Search</span>
            </button>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              className="-mr-2.5 inline-flex size-11 items-center justify-center md:hidden"
              aria-controls="mobile-menu"
              aria-expanded={isMobileMenuOpen}
            >
              <span className="sr-only">
                {isMobileMenuOpen ? "Close main menu" : "Open main menu"}
              </span>
              {isMobileMenuOpen ? (
                <XIcon aria-hidden="true" className="size-6" />
              ) : (
                <MenuIcon aria-hidden="true" className="size-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div
          id="mobile-menu"
          data-testid="mobile-menu"
          role="navigation"
          aria-label="Mobile navigation"
          // A sheet below the bar that scrolls on its own, so every link is
          // reachable on short screens and at high zoom.
          className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto border-t border-border bg-background md:hidden"
        >
          <ul className="px-4 py-4">
            {NAV_ITEMS.map(({ label, path }) => (
              <li key={path}>
                <Link
                  to={path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-current={current(path, pathname)}
                  className={cn(
                    "flex min-h-14 items-center font-heading text-2xl font-semibold",
                    current(path, pathname)
                      ? "text-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="px-4 py-4">
            <Button asChild className="w-full">
              <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer">
                Join the Discord
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
          </div>
        </div>
      )}
    </nav>
  );
}
