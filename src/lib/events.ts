import eventsData from "@/data/events.json";
import {
  CLUB_TIME_ZONE,
  eventWindow,
  formatDateRange,
  formatEnd,
  formatEventDate,
  formatStart,
  idFromSlug,
  parseClockTimes,
} from "@/lib/shared/event-time.js";

export {
  DAYS,
  LONG_MONTHS,
  MONTHS,
  eventPath,
  eventSlug,
  eventWindow,
  formatDateRange,
  formatEventDate,
  formatShortDate,
  formatTimeRange,
  formatWhen,
  weekdayOf,
} from "@/lib/shared/event-time.js";

/**
 * A photo taken at an event: a JPEG under public/ with a 600px copy beside
 * it, like a poster, and its pixel size so the page can reserve the space.
 */
export interface EventPhoto {
  src: string;
  width: number;
  height: number;
  /** What the photo shows, for anyone who cannot see it. */
  alt: string;
}

/** One entry in src/data/events.json. */
export interface ClubEvent {
  id: string;
  title: string;
  /** YYYY-MM-DD, Ottawa time. */
  date: string;
  /** "6:00 PM - 7:00 PM", a start time alone, or free text for odd cases. */
  time: string;
  location: string;
  description: string;
  type: string;
  tags: string[];
  /** Under public/, with its pixel size so the page can reserve the space. */
  poster?: string;
  posterWidth?: number;
  posterHeight?: number;
  rsvpLink?: string;
  materials?: string;
  recording?: string;
  page?: string;
  /** The Instagram post it was announced in; set by scripts/instagram-sync.mjs. */
  instagram?: string;
  /** Pictures from the event itself, shown under its page. */
  photos?: EventPhoto[];
  /** The "New event" issue it was drafted from; set by scripts/event-from-issue.mjs. */
  issue?: string;
  /** YYYY-MM-DD, the last day of an event that runs over several days. */
  endDate?: string;
  /** The academic year it counts toward ("2026–27") when that is not the one
   *  its date falls in: a summer event that belongs with the year it opens. */
  season?: string;
}

export const allEvents: readonly ClubEvent[] = eventsData.events;

/**
 * `new Date("2026-01-23")` is parsed as UTC midnight, which lands on the
 * previous day everywhere behind UTC — enough to render an Ottawa event a day
 * early. Build the date in local time; for calendar grids only.
 */
export const eventDate = (event: Pick<ClubEvent, "date">) => {
  const [year, month, day] = event.date.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const FOUNDED = Math.min(
  ...allEvents.map((event) => Number(event.date.slice(0, 4))),
);

/**
 * The academic year an event falls in, September to August: "2025–26", or
 * the one its `season` names instead. The club's first events, in the spring
 * of its founding year, are simply that year: there was no 2018–19 season,
 * and the site says "since 2019".
 */
export const academicYear = (event: Pick<ClubEvent, "date" | "season">) => {
  if (event.season) return event.season;
  const date = eventDate(event);
  const start =
    date.getMonth() >= 8 ? date.getFullYear() : date.getFullYear() - 1;
  if (start < FOUNDED) return String(date.getFullYear());
  return `${start}–${String(start + 1).slice(2)}`;
};

/** An event stays upcoming until it is over, not just until its day starts. */
export const isUpcoming = (event: ClubEvent, now: Date = new Date()) =>
  eventWindow(event).end.getTime() > now.getTime();

export const isLive = (event: ClubEvent, now: Date = new Date()) => {
  const { start, end } = eventWindow(event);
  return start.getTime() <= now.getTime() && now.getTime() < end.getTime();
};

/** Soonest first: the next event should lead. */
export const upcomingEvents = (
  events: readonly ClubEvent[],
  now: Date = new Date(),
) =>
  events
    .filter((event) => isUpcoming(event, now))
    .sort(
      (a, b) => eventWindow(a).start.getTime() - eventWindow(b).start.getTime(),
    );

/** Most recent first, so 2026 sits above 2025. */
export const pastEvents = (
  events: readonly ClubEvent[],
  now: Date = new Date(),
) =>
  events
    .filter((event) => !isUpcoming(event, now))
    .sort(
      (a, b) => eventWindow(b).start.getTime() - eventWindow(a).start.getTime(),
    );

export const nextEvent = (
  events: readonly ClubEvent[],
  now: Date = new Date(),
): ClubEvent | undefined => upcomingEvents(events, now)[0];

/** The event a /events/<slug> URL names, by the id at its front. */
export const findEventBySlug = (
  slug: string,
  events: readonly ClubEvent[] = allEvents,
) => {
  const id = idFromSlug(slug);
  return id ? events.find((event) => event.id === id) : undefined;
};

const CLUB_DATE = new Intl.DateTimeFormat("en-CA", {
  timeZone: CLUB_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Today's date in Ottawa, YYYY-MM-DD. Built from the parts, not format():
 *  some browsers' en-CA data has formatted dates as MM/DD/YYYY. */
export const clubToday = (now: Date) => {
  const part = Object.fromEntries(
    CLUB_DATE.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  return `${part.year}-${part.month}-${part.day}`;
};

/** The academic year it is now in Ottawa: "This year" on /events and the cards.
 *  Not the UTC date, which is already tomorrow for four hours each evening. */
export const seasonNow = (now: Date = new Date()) =>
  academicYear({ date: clubToday(now) });

const dayNumber = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
};

export type EventPhase =
  "live" | "today" | "tomorrow" | "soon" | "later" | "past";

export interface EventStatus {
  phase: EventPhase;
  /** "Happening now · until 7:00 PM", "Tomorrow · 6:00 PM", "In 9 days". */
  label: string;
  /** Milliseconds until it starts; 0 once it has. */
  startsIn: number;
}

/**
 * Where an event stands relative to `now`, in words. With `relative: false`
 * an upcoming or live event's label is its date instead ("Fri, Nov 27"):
 * what the prerendered page says, since "In 3 days" or "Happening now" in
 * HTML built days ago would be wrong by the time anyone reads it.
 */
export const eventStatus = (
  event: ClubEvent,
  now: Date = new Date(),
  { relative = true }: { relative?: boolean } = {},
): EventStatus => {
  const status = relativeStatus(event, now);
  return relative || status.phase === "past"
    ? status
    : { ...status, label: formatDateRange(event) };
};

const relativeStatus = (event: ClubEvent, now: Date): EventStatus => {
  const window = eventWindow(event);
  const startsIn = Math.max(0, window.start.getTime() - now.getTime());
  const start = formatStart(event);

  if (now.getTime() >= window.end.getTime()) {
    return { phase: "past", label: "Past event", startsIn };
  }
  if (now.getTime() >= window.start.getTime()) {
    const until = window.allDay ? null : formatEnd(event);
    return {
      phase: "live",
      label: window.multiDay
        ? `On now · until ${formatEventDate(event.endDate!)}`
        : window.allDay
          ? "Happening today"
          : until
            ? `Happening now · until ${until}`
            : `Happening now · started ${start}`,
      startsIn,
    };
  }

  const days = dayNumber(event.date) - dayNumber(clubToday(now));
  if (days <= 0) {
    const minutesAway = Math.round(startsIn / 60_000);
    return {
      phase: "today",
      label: window.allDay
        ? "Today"
        : minutesAway < 60
          ? `Starts in ${minutesAway} min`
          : `Today · ${start}`,
      startsIn,
    };
  }
  if (days === 1) {
    return {
      phase: "tomorrow",
      label: start ? `Tomorrow · ${start}` : "Tomorrow",
      startsIn,
    };
  }
  if (days < 14) {
    return { phase: "soon", label: `In ${days} days`, startsIn };
  }
  return { phase: "later", label: formatEventDate(event.date), startsIn };
};

const isLuma = (href: string) =>
  /^https:\/\/(www\.)?lu(ma)?\.(com|ma)\//.test(href);

/** The RSVP for an upcoming event that takes them, or null. */
export const rsvpFor = (event: ClubEvent, now: Date = new Date()) =>
  isUpcoming(event, now) && event.rsvpLink && event.rsvpLink !== "#"
    ? {
        href: event.rsvpLink,
        label: isLuma(event.rsvpLink) ? "Register on Luma" : "RSVP",
      }
    : null;

export type ResourceKind = "materials" | "recording" | "page" | "post";

export interface ResourceLink {
  kind: ResourceKind;
  href: string;
  label: string;
}

/**
 * The 600px-wide copy of a poster kept beside it for cards, where the full
 * file (over 1,000px wide, 100-200 KB) would be shown at about 160px.
 */
export const posterThumb = (poster: string) =>
  poster.replace(/\.jpe?g$/i, (ext) => `-600${ext}`);

/** Slide decks are linked as PDFs; they are not code. */
export const isPdf = (href: string) => /\.pdf($|[?#])/i.test(href);

const host = (href: string) => {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

/** An event's links worth showing on its card, labelled by where they go. */
export const resourceLinks = (event: ClubEvent): ResourceLink[] => {
  const links: ResourceLink[] = [];
  if (event.materials) {
    const where = host(event.materials);
    links.push({
      kind: "materials",
      href: event.materials,
      label:
        where === "github.com"
          ? "Code on GitHub"
          : where === "kaggle.com"
            ? "Notebook on Kaggle"
            : isPdf(event.materials)
              ? "Slides (PDF)"
              : "Workshop materials",
    });
  }
  if (event.recording) {
    links.push({
      kind: "recording",
      href: event.recording,
      label:
        host(event.recording) === "youtube.com"
          ? "Watch on YouTube"
          : "Watch the recording",
    });
  }
  if (event.page) {
    links.push({ kind: "page", href: event.page, label: "Event page" });
  }
  return links;
};

/**
 * The Instagram post an event was announced in. Only its own page links it:
 * on cards it would crowd out the code and recordings people come back for.
 */
export const postLink = (event: ClubEvent): ResourceLink | null =>
  event.instagram
    ? { kind: "post", href: event.instagram, label: "Instagram post" }
    : null;

/** Past events whose code or recording is online, newest first. */
export const eventsWithResources = (
  events: readonly ClubEvent[],
  now: Date = new Date(),
) =>
  pastEvents(events, now).filter((event) => event.materials || event.recording);

/** Numbers the data can back, for the home page and the terminal. */
export const clubNumbers = (events: readonly ClubEvent[] = allEvents) => ({
  events: events.length,
  since: Math.min(...events.map((event) => Number(event.date.slice(0, 4)))),
  workshops: events.filter((event) => event.type === "Workshop").length,
  withResources: events.filter((event) => event.materials || event.recording)
    .length,
});

/**
 * Calendar-only entries from meetings.json, like the exec meeting and the
 * weekly project meetings: they show on the events calendar but never as an
 * event card, on the home page, or in the resources terminal.
 */
export type Meeting = {
  id: string;
  title: string;
  /** The first (or only) meeting, YYYY-MM-DD. */
  date: string;
  time: string;
  location: string;
  /** Repeats every week on the weekday of `date`. */
  weekly?: boolean;
  /** Last day a weekly meeting can fall on, YYYY-MM-DD. Open-ended if unset. */
  until?: string;
  /** A project meeting's code, linked from its details. */
  link?: string;
};

/**
 * University breaks the events calendar marks, like reading week, from
 * breaks.json: Carleton sets their dates each year, so no rule computes them.
 */
export type Break = {
  id: string;
  name: string;
  /** First day, YYYY-MM-DD. */
  date: string;
  /** Last day, YYYY-MM-DD. */
  endDate: string;
  /**
   * An exam period rather than a break: marked on the calendar the same way,
   * but weekly meetings do not skip it. Each meeting that stops for exams
   * says so with its own `until`, since some keep going into them.
   */
  exams?: boolean;
};

/** Whether `day`, a local-midnight date, falls within the break. */
export const duringBreak = (termBreak: Break, day: Date) =>
  eventDate(termBreak) <= day && day <= eventDate({ date: termBreak.endDate });

/**
 * Whether the meeting takes place on `day`, a local-midnight date. A weekly
 * meeting skips the days of `breaks`, except exam periods; a one-off meeting
 * keeps its date.
 */
export const meetsOn = (
  meeting: Meeting,
  day: Date,
  breaks: readonly Break[] = [],
) => {
  const first = eventDate(meeting);
  if (day < first) return false;
  if (meeting.until && day > eventDate({ date: meeting.until })) return false;

  return meeting.weekly
    ? day.getDay() === first.getDay() &&
        !breaks.some(
          (termBreak) => !termBreak.exams && duringBreak(termBreak, day),
        )
    : day.getTime() === first.getTime();
};

/**
 * Orders meetings through the week, Sunday first, then by start time, so a
 * day with two reads in the order they happen and the list under the
 * calendar reads like the week.
 */
export const byWeekday = (a: Meeting, b: Meeting) =>
  eventDate(a).getDay() - eventDate(b).getDay() ||
  (parseClockTimes(a.time)?.startMin ?? 0) -
    (parseClockTimes(b.time)?.startMin ?? 0);
