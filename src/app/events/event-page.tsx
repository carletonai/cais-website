import { Link, Navigate, useParams } from "react-router";
import { ArrowLeftIcon } from "lucide-react";
import { Section } from "@/components/brand/Section";
import { EventPoster } from "@/components/EventPoster";
import { EventMeta } from "@/components/events/EventMeta";
import { EventPhotos } from "@/components/events/EventPhotos";
import { EventRows } from "@/components/events/EventRows";
import { ResourceLinks, RsvpButton } from "@/components/events/EventLinks";
import {
  AddToCalendarButton,
  ShareButton,
} from "@/components/events/CalendarActions";
import projectsData from "@/data/projects.json";
import { relatedEvents } from "@/lib/curriculum";
import {
  allEvents,
  eventPath,
  eventSlug,
  eventStatus,
  findEventBySlug,
  pastEvents,
  upcomingEvents,
} from "@/lib/events";
import { useClockSettled, useNow } from "@/lib/useNow";

/** /events/<id>-<title>: one event, shareable, with its own link preview. */
const EventPage = () => {
  const { slug = "" } = useParams();
  const now = useNow(15_000);
  const settled = useClockSettled();
  const event = findEventBySlug(slug);

  if (!event) return <Navigate to="/events" replace />;
  // An old or hand-typed slug still works; settle on the current one.
  if (slug !== eventSlug(event)) {
    return <Navigate to={eventPath(event)} replace />;
  }

  const status = eventStatus(event, now, { relative: settled });
  const past = status.phase === "past";
  const others = past
    ? relatedEvents(event, pastEvents(allEvents, now))
    : upcomingEvents(allEvents, now)
        .filter((e) => e.id !== event.id)
        .slice(0, 3);
  // A hackathon's page points at the projects that won it.
  const winners = projectsData.projects.some(
    (project) => "hackathon" in project && project.hackathon === event.title,
  );

  return (
    <article>
      <div className="mx-auto grid w-full max-w-5xl gap-10 px-4 pb-10 pt-8 sm:px-6 md:grid-cols-[minmax(0,1fr)_20rem] md:gap-14">
        <div>
          <Link
            to="/events"
            className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeftIcon aria-hidden="true" className="size-4" />
            Events
          </Link>
          <h1
            id="event-title"
            tabIndex={-1}
            className="mt-6 text-4xl sm:text-5xl"
          >
            {event.title}
          </h1>
          {/* On now waits for the clock, like the label (see NextUp). */}
          {status.phase === "live" && settled && (
            <p className="mt-4 font-medium text-primary">{status.label}</p>
          )}
          <EventMeta
            event={event}
            withYear
            className="mt-5 text-lg text-muted-foreground"
          />
          <p className="mt-6 text-lg">{event.description}</p>
          {winners && (
            <p className="mt-4">
              <Link
                to="/projects#hackathon-projects"
                className="relative underline decoration-input underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3 hover:decoration-foreground"
              >
                See the winning projects
              </Link>
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <RsvpButton event={event} now={now} />
            {!past && (
              <AddToCalendarButton
                event={event}
                variant={event.rsvpLink ? "outline" : "default"}
              />
            )}
            <ResourceLinks event={event} withPost className="contents" />
            <ShareButton event={event} />
          </div>
        </div>
        <div>
          <EventPoster event={event} />
        </div>
      </div>

      <EventPhotos event={event} />

      {others.length > 0 && (
        <Section
          title={past ? "More like this" : "Also coming up"}
          headingId="more-events"
        >
          <EventRows events={others} withYear={past} />
        </Section>
      )}
    </article>
  );
};

export default EventPage;
