import { Section, rowsClass } from "@/components/brand/Section";
import { EventRows } from "@/components/events/EventRows";
import { EventsCalendar } from "@/components/EventsCalendar";
import breaksData from "@/data/breaks.json";
import meetingsData from "@/data/meetings.json";
import {
  type ClubEvent,
  academicYear,
  allEvents,
  pastEvents,
  upcomingEvents,
} from "@/lib/events";
import { DISCORD_URL } from "@/lib/links";
import { useNow } from "@/lib/useNow";

/** Newest academic year first, keeping each year's events newest first. */
const byAcademicYear = (events: readonly ClubEvent[]) => {
  const years = new Map<string, ClubEvent[]>();
  for (const event of events) {
    const year = academicYear(event);
    years.set(year, [...(years.get(year) ?? []), event]);
  }
  return [...years];
};

const EventsPage = () => {
  const now = useNow();
  const upcoming = upcomingEvents(allEvents, now);
  const years = byAcademicYear(pastEvents(allEvents, now));

  return (
    <>
      {/* The month calendar is the page: it comes first, with nothing but the
          page's name above it. */}
      <section
        aria-labelledby="events-heading"
        className="mx-auto w-full max-w-5xl px-4 pb-6 pt-10 sm:px-6 sm:pt-14"
      >
        <h1 id="events-heading" className="sr-only">
          Events
        </h1>
        <EventsCalendar
          events={allEvents}
          meetings={meetingsData.meetings}
          breaks={breaksData.breaks}
        />
      </section>

      <Section title="Upcoming" headingId="upcoming-heading">
        {upcoming.length > 0 ? (
          <EventRows events={upcoming} />
        ) : (
          <p className="text-muted-foreground">
            Nothing scheduled yet. New events are announced on{" "}
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline decoration-input underline-offset-4 hover:decoration-foreground"
            >
              Discord
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
        )}
      </Section>

      <Section id="past-events" title="Past events" headingId="past-heading">
        <div className={rowsClass}>
          {years.map(([year, events], index) => (
            <details key={year} open={index === 0}>
              <summary className="min-h-14 cursor-pointer content-center text-lg font-medium marker:text-muted-foreground">
                {year}
              </summary>
              <EventRows events={events} className="mb-6 border-b-0 sm:ml-5" />
            </details>
          ))}
        </div>
      </Section>
    </>
  );
};

export default EventsPage;
