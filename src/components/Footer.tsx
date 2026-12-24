import { Link } from "react-router";
import { clubToday } from "@/lib/events";
import { CONSTITUTION_URL, SOCIAL_LINKS } from "@/lib/links";
import { useNow } from "@/lib/useNow";

const linkClass =
  "inline-flex min-h-11 items-center transition-colors hover:text-foreground";

/** The pages the menu leaves out, and where else to find the club. */
export default function Footer() {
  // The year in Ottawa on the page's clock, so the prerendered footer and
  // the browser's first render agree, whatever the visitor's time zone.
  const year = clubToday(useNow()).slice(0, 4);
  return (
    <footer className="mt-auto pt-16">
      <div className="mx-auto w-full max-w-5xl px-4 pb-8 text-sm text-muted-foreground sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-border pt-5">
          <nav aria-label="More" className="flex flex-wrap gap-x-6">
            <Link to="/governance" className={linkClass}>
              Governance
            </Link>
            <Link to="/team/past" className={linkClass}>
              Past teams
            </Link>
            <a href={CONSTITUTION_URL} className={linkClass}>
              Constitution
            </a>
          </nav>
          <ul className="-mx-3 flex flex-wrap" aria-label="CAIS elsewhere">
            {SOCIAL_LINKS.map(({ label, url, icon: Icon }) => {
              const external = !url.startsWith("mailto:");
              return (
                <li key={label}>
                  <a
                    href={url}
                    {...(external && {
                      target: "_blank",
                      rel: "noopener noreferrer",
                    })}
                    className={`${linkClass} size-11 justify-center`}
                  >
                    <Icon aria-hidden="true" className="size-5" />
                    <span className="sr-only">
                      {label}
                      {external && " (opens in a new tab)"}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
        <p className="mt-3">
          © {year} Carleton Artificial Intelligence Society
        </p>
      </div>
    </footer>
  );
}
