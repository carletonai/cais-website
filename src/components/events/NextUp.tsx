import { Link } from "react-router";
import { Section } from "@/components/brand/Section";
import {
  type ClubEvent,
  allEvents,
  eventPath,
  eventStatus,
  nextEvent,
  posterThumb,
  rsvpFor,
} from "@/lib/events";
import { useClockSettled, useNow } from "@/lib/useNow";
import { AddToCalendarButton } from "./CalendarActions";
import { EventMeta } from "./EventMeta";
import { RsvpButton } from "./EventLinks";

/**
 * The next event: what, when, where, and the one thing to do about it. While
 * it runs, it says so. With nothing scheduled it is not there at all.
 */
export function NextUp({
  events = allEvents,
}: {
  events?: readonly ClubEvent[];
}) {
  const now = useNow(15_000);
  const settled = useClockSettled();
  const event = nextEvent(events, now);
  if (!event) return null;

  const status = eventStatus(event, now, { relative: settled });
  // Saying it is on now waits for the clock, like the label: a page built
  // during an event would otherwise say so until the next deploy.
  const live = status.phase === "live";
  const path = eventPath(event);

  return (
    <Section title={live && settled ? "Happening now" : "Next event"}>
      <article
        aria-labelledby="next-up-title"
        className="flex flex-wrap items-start gap-5 sm:gap-10"
      >
        <div className="min-w-0 grow basis-36">
          <h3 id="next-up-title" className="text-2xl sm:text-4xl">
            <Link
              to={path}
              className="hover:underline hover:underline-offset-4"
            >
              {event.title}
            </Link>
          </h3>
          <EventMeta event={event} className="mt-3 text-muted-foreground" />
          <div className="mt-6 flex flex-wrap gap-3">
            {rsvpFor(event, now) ? (
              <RsvpButton event={event} now={now} />
            ) : (
              !live && <AddToCalendarButton event={event} />
            )}
          </div>
        </div>
        {event.poster && (
          // The poster repeats the title's link, so it is not a second tab stop.
          <Link
            to={path}
            tabIndex={-1}
            aria-hidden="true"
            className="w-28 shrink-0 overflow-hidden rounded-lg border border-border sm:w-56"
          >
            <img
              src={posterThumb(event.poster)}
              alt=""
              width={event.posterWidth}
              height={event.posterHeight}
              decoding="async"
              className="block h-auto w-full"
            />
          </Link>
        )}
      </article>
    </Section>
  );
}
