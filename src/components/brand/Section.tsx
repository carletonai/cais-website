import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionProps = {
  id?: string;
  /** The section's heading, which also names it for assistive tech. */
  title?: string;
  /** The heading's id, for sections that a link lands on. */
  headingId?: string;
  /** One link beside the heading. */
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** A block of a page at the site's one width, under a plain heading. */
export function Section({
  id,
  title,
  headingId = title?.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  action,
  className,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={cn(
        "mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10",
        className,
      )}
    >
      {title && (
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 id={headingId} className="text-2xl">
            {title}
          </h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Lists are rows between hairlines, never boxes. */
export const rowsClass = "divide-y divide-border border-y border-border";

/** The quiet link beside a section's heading. */
export const actionClass =
  "inline-flex min-h-11 shrink-0 items-center text-sm text-muted-foreground underline decoration-input underline-offset-4 hover:text-foreground";
