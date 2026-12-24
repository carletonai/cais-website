import { Link } from "react-router";
import { rowsClass } from "@/components/brand/Section";
import {
  type ClubEvent,
  eventPath,
  formatDateRange,
  isPdf,
  resourceLinks,
} from "@/lib/events";
import { cn } from "@/lib/utils";

/** What an event left online, in a word each: "Slides", "Code", "Video". */
const online = (event: ClubEvent) =>
  resourceLinks(event)
    .map(({ kind, label }) =>
      kind === "recording"
        ? "Video"
        : kind !== "materials"
          ? null
          : isPdf(event.materials!)
            ? "Slides"
            : /GitHub|Kaggle/.test(label)
              ? "Code"
              : "Materials",
    )
    .filter(Boolean)
    .join(", ");

/** Events as a plain list: date, title, and what is online. Each row opens
 *  the event's page. */
export function EventRows({
  events,
  withYear = false,
  className,
}: {
  events: readonly ClubEvent[];
  /** For lists with no year above them. */
  withYear?: boolean;
  className?: string;
}) {
  return (
    <ul className={cn(rowsClass, className)}>
      {events.map((event) => (
        <li key={event.id}>
          <Link
            to={eventPath(event)}
            className="group grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-3.5 sm:grid-cols-[9rem_1fr_auto]"
          >
            <time
              dateTime={event.date}
              className="col-span-2 text-sm text-muted-foreground sm:col-span-1"
            >
              {formatDateRange(event, { year: withYear })}
            </time>
            <span className="font-medium group-hover:underline group-hover:underline-offset-4">
              {event.title}
            </span>
            <span className="text-sm text-muted-foreground">
              {online(event)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
