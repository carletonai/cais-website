import { Link } from "react-router";
import { Section, actionClass } from "@/components/brand/Section";
import {
  allEvents,
  eventPath,
  formatEventDate,
  pastEvents,
  posterThumb,
} from "@/lib/events";
import { useNow } from "@/lib/useNow";

/** The last three events that had a poster, on the home page. */
export function RecentEvents() {
  const now = useNow();
  const recent = pastEvents(allEvents, now)
    .filter((event) => event.poster)
    .slice(0, 3);
  if (recent.length === 0) return null;

  return (
    <Section
      title="Recent events"
      action={
        <Link to="/events" className={actionClass}>
          All events
        </Link>
      }
    >
      <ul className="grid grid-cols-3 gap-3 sm:gap-6">
        {recent.map((event) => (
          <li key={event.id}>
            <Link to={eventPath(event)} className="group block">
              <img
                src={posterThumb(event.poster!)}
                alt=""
                width={event.posterWidth}
                height={event.posterHeight}
                loading="lazy"
                decoding="async"
                className="aspect-square w-full rounded-lg border border-border object-cover object-top"
              />
              <span className="mt-3 block text-sm font-medium wrap-break-word hyphens-auto group-hover:underline group-hover:underline-offset-4 sm:text-base">
                {event.title}
              </span>
              <time
                dateTime={event.date}
                className="mt-0.5 block text-sm text-muted-foreground"
              >
                {formatEventDate(event.date)}
              </time>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
