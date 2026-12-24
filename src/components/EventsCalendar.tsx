import { useId, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  type CalendarEntry,
  CalendarEntryDialog,
} from "@/components/CalendarEntryDialog";
import { rowsClass } from "@/components/brand/Section";
import { cn } from "@/lib/utils";
import {
  type Break,
  type ClubEvent,
  type Meeting,
  LONG_MONTHS,
  MONTHS,
  byWeekday,
  clubToday,
  duringBreak,
  eventDate,
  formatDateRange,
  formatEventDate,
  formatTimeRange,
  meetsOn,
  upcomingEvents,
} from "@/lib/events";
import { holidaysInMonth } from "@/lib/holidays";
import {
  useClockSettled,
  useLiveRegions,
  useNow,
  useOpenedAt,
} from "@/lib/useNow";

const WEEKDAYS = [
  ["Sun", "Sunday"],
  ["Mon", "Monday"],
  ["Tue", "Tuesday"],
  ["Wed", "Wednesday"],
  ["Thu", "Thursday"],
  ["Fri", "Friday"],
  ["Sat", "Saturday"],
] as const;

// Fixed English names rather than Intl: the build prerenders this calendar,
// and its text has to match what every browser renders from it.
const monthName = (month: Date) =>
  `${LONG_MONTHS[month.getMonth()]} ${month.getFullYear()}`;

/** A local-midnight grid date as YYYY-MM-DD, to compare with clubToday(). */
const isoDay = (day: Date) =>
  [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, "0"),
    String(day.getDate()).padStart(2, "0"),
  ].join("-");

/** Opens on the next event's month, so the grid leads with something to
 *  attend, or on this month in Ottawa when nothing is coming up. */
const openingMonth = (events: readonly ClubEvent[], now: Date) => {
  const next = upcomingEvents(events, now)[0];
  const date = eventDate(next ?? { date: clubToday(now) });
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

/** The last day an event runs, as a local-midnight date. */
const lastDay = (event: ClubEvent) =>
  eventDate({
    date:
      event.endDate && event.endDate > event.date ? event.endDate : event.date,
  });

/** Every day of the month, as local-midnight dates. */
const daysOf = (month: Date) => {
  const count = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();

  return Array.from(
    { length: count },
    (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1),
  );
};

/** Sunday-first weeks, padded with nulls at both ends. */
const weeksOf = (days: Date[]) => {
  const cells: (Date | null)[] = [
    ...Array<null>(days[0].getDay()).fill(null),
    ...days,
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return Array.from({ length: cells.length / 7 }, (_, week) =>
    cells.slice(week * 7, week * 7 + 7),
  );
};

type EventsCalendarProps = {
  events: readonly ClubEvent[];
  /** Calendar-only entries: shown in the grid, never listed as events. */
  meetings: readonly Meeting[];
  /** Marked on each of their days; weekly meetings skip them, except exams. */
  breaks?: readonly Break[];
};

/**
 * A month at a time: the club's events, its meetings, and the days it is off.
 * Titles only fit in the cells from `md` up; below that each entry is a dot,
 * and the list under the grid says what they are. Any entry opens its details.
 */
export function EventsCalendar({
  events,
  meetings,
  breaks = [],
}: EventsCalendarProps) {
  const now = useNow();
  // Until someone picks a month, the month as of when the page was opened:
  // the prerendered page opens where the build did and moves on once, as it
  // loads, if an event has finished since; it never moves under a reader.
  const openedAt = useOpenedAt();
  const [picked, setMonth] = useState<Date | null>(null);
  const month = picked ?? openingMonth(events, openedAt);
  // The heading announces months the reader moves to, not that catch-up.
  const live = useLiveRegions();
  const settled = useClockSettled();
  const [selected, setSelected] = useState<CalendarEntry | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const headingId = useId();

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const days = daysOf(month);
  // Today in Ottawa, the same at build time and in any browser's time zone.
  const today = clubToday(now);

  // Every event on any day of the month: a multi-day one (a hackathon, a
  // competition) runs from its first day through its last.
  const monthStart = days[0];
  const monthEnd = days[days.length - 1];
  const monthEvents = events
    .filter(
      (event) => eventDate(event) <= monthEnd && lastDay(event) >= monthStart,
    )
    .sort((a, b) => eventDate(a).getTime() - eventDate(b).getTime());

  const monthMeetings = meetings
    .filter((meeting) => days.some((day) => meetsOn(meeting, day, breaks)))
    .sort(byWeekday);

  // A weekly meeting that misses some of the month's weeks, because it starts
  // or stops partway through, says so in the list ("Mondays from Nov 30",
  // "Tuesdays until Dec 1") rather than reading as if it met every week. One
  // that starts on the month's first such weekday, or stops on its last,
  // misses none and says nothing.
  const shortDay = (day: Date) => `${MONTHS[day.getMonth()]} ${day.getDate()}`;
  const weeksInMonth = (meeting: Meeting) => {
    const first = eventDate(meeting);
    const last = meeting.until ? eventDate({ date: meeting.until }) : null;
    const startsLate = first > monthStart && first.getDate() > 7;
    const stopsEarly =
      last !== null &&
      last < monthEnd &&
      last.getDate() + 7 <= monthEnd.getDate();
    return [
      startsLate ? ` from ${shortDay(first)}` : "",
      stopsEarly ? ` until ${shortDay(last)}` : "",
    ].join("");
  };
  const monthHolidays = holidaysInMonth(year, monthIndex + 1);
  const monthBreaks = breaks.filter((termBreak) =>
    days.some((day) => duringBreak(termBreak, day)),
  );

  const entriesOn = (
    day: Date,
  ): { key: string; title: string; entry: CalendarEntry }[] => [
    ...monthEvents
      .filter((event) => eventDate(event) <= day && day <= lastDay(event))
      .map((event) => ({
        key: `event-${event.id}`,
        title: event.title,
        entry: { kind: "event" as const, event },
      })),
    ...monthMeetings
      .filter((meeting) => meetsOn(meeting, day, breaks))
      .map((meeting) => ({
        key: `meeting-${meeting.id}`,
        title: meeting.title,
        entry: { kind: "meeting" as const, meeting, date: day },
      })),
    ...monthHolidays
      .filter((holiday) => eventDate(holiday).getTime() === day.getTime())
      .map((holiday) => ({
        key: `holiday-${holiday.id}`,
        title: holiday.name,
        entry: { kind: "holiday" as const, holiday },
      })),
    ...monthBreaks
      .filter((termBreak) => duringBreak(termBreak, day))
      .map((termBreak) => ({
        key: `break-${termBreak.id}`,
        title: termBreak.name,
        entry: { kind: "break" as const, termBreak },
      })),
  ];

  // Marked once the clock has caught up: the prerendered grid marks no day,
  // rather than the day it was built on.
  const isToday = (day: Date) => settled && isoDay(day) === today;

  const showMonth = (offset: number) =>
    setMonth(new Date(year, monthIndex + offset, 1));

  const showDetails = (entry: CalendarEntry) => {
    setSelected(entry);
    setDetailsOpen(true);
  };

  // The list is for what is left of this month; other months list everything.
  const isThisMonth = today.startsWith(isoDay(month).slice(0, 7));
  const agenda = (
    [
      ...monthEvents.map((event) => ({
        key: `event-${event.id}`,
        title: event.title,
        when: formatDateRange(event),
        detail: [formatTimeRange(event.time), event.location ?? ""],
        last: event.endDate ?? event.date,
        entry: { kind: "event" as const, event },
      })),
      ...monthMeetings.map((meeting) => ({
        key: `meeting-${meeting.id}`,
        title: meeting.title,
        when: meeting.weekly
          ? `${WEEKDAYS[eventDate(meeting).getDay()][1]}s${weeksInMonth(meeting)}`
          : formatEventDate(meeting.date),
        detail: [formatTimeRange(meeting.time), meeting.location],
        last: meeting.weekly ? meeting.until : meeting.date,
        entry: { kind: "meeting" as const, meeting },
      })),
      ...monthHolidays.map((holiday) => ({
        key: `holiday-${holiday.id}`,
        title: holiday.name,
        when: formatEventDate(holiday.date),
        detail: [],
        last: holiday.date,
        entry: { kind: "holiday" as const, holiday },
      })),
      ...monthBreaks.map((termBreak) => ({
        key: `break-${termBreak.id}`,
        title: termBreak.name,
        when: formatDateRange(termBreak),
        detail: [],
        last: termBreak.endDate,
        entry: { kind: "break" as const, termBreak },
      })),
    ] satisfies {
      key: string;
      title: string;
      when: string;
      detail: string[];
      /** Its last day; none for a weekly meeting with no end set. */
      last: string | undefined;
      entry: CalendarEntry;
    }[]
  ).filter(({ last }) => !isThisMonth || !last || last >= today);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-2">
        <h2
          id={headingId}
          aria-live={live ? "polite" : undefined}
          className="text-3xl sm:text-4xl"
        >
          {monthName(month)}
        </h2>
        <div className="-mr-2 flex">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous month"
            onClick={() => showMonth(-1)}
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next month"
            onClick={() => showMonth(1)}
          >
            <ChevronRightIcon />
          </Button>
        </div>
      </div>

      <table
        aria-labelledby={headingId}
        className="w-full table-fixed border-collapse"
      >
        <thead>
          <tr>
            {WEEKDAYS.map(([short, full]) => (
              <th
                key={short}
                scope="col"
                className="pb-2 text-left text-sm font-normal text-muted-foreground md:pl-2.5"
              >
                <abbr title={full} className="no-underline">
                  {short}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeksOf(days).map((week, weekIndex) => (
            <tr key={weekIndex}>
              {week.map((day, dayIndex) => {
                const entries = day ? entriesOn(day) : [];
                const hasEvent = entries.some(
                  ({ entry }) => entry.kind === "event",
                );

                return (
                  <td
                    key={dayIndex}
                    className="h-14 border-t border-border py-1.5 align-top md:h-24 md:px-1"
                  >
                    {day && (
                      <>
                        <span
                          className={cn(
                            "inline-flex h-7 w-7 items-center justify-center rounded-full text-sm",
                            isToday(day)
                              ? "bg-foreground font-semibold text-background"
                              : "md:justify-start md:pl-1.5",
                            !isToday(day) &&
                              (hasEvent
                                ? "font-semibold text-foreground"
                                : "text-muted-foreground"),
                          )}
                        >
                          {day.getDate()}
                        </span>
                        {isToday(day) && (
                          <span className="sr-only">(today)</span>
                        )}
                        {entries.length > 0 && (
                          <ul className="mt-0.5 space-y-0.5 md:mt-1 md:space-y-1">
                            {entries.map(({ key, title, entry }) => (
                              <li key={key}>
                                <button
                                  type="button"
                                  // Exams and meetings repeat all month, so
                                  // each button also says its day.
                                  aria-label={`${title}, ${shortDay(day)}`}
                                  onClick={() => showDetails(entry)}
                                  className={cn(
                                    "flex h-6 w-7 items-center justify-center rounded focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring md:block md:h-auto md:min-h-6 md:w-full md:px-1.5 md:py-0.5 md:text-left md:text-xs md:leading-snug",
                                    entry.kind === "event"
                                      ? "md:bg-brand md:font-medium md:text-brand-foreground md:hover:bg-brand-hover"
                                      : "md:text-muted-foreground md:hover:text-foreground",
                                  )}
                                >
                                  <span
                                    aria-hidden="true"
                                    className={cn(
                                      "block size-1.5 rounded-full md:hidden",
                                      entry.kind === "event"
                                        ? "bg-primary"
                                        : "bg-muted-foreground",
                                    )}
                                  />
                                  <span className="sr-only md:not-sr-only md:line-clamp-3">
                                    {title}
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* The cells name everything from `md` up; on a phone they hold dots. */}
      <div className="mt-6 md:hidden">
        {monthEvents.length === 0 && (
          <p className="mb-4 text-muted-foreground">
            No events in {monthName(month)}.
          </p>
        )}
        {agenda.length > 0 && (
          <ul aria-label="This month" className={rowsClass}>
            {agenda.map(({ key, title, when, detail, entry }) => (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => showDetails(entry)}
                  className="block w-full py-3 text-left"
                >
                  <span className="block font-medium">{title}</span>
                  <span className="block text-sm text-muted-foreground">
                    {[when, ...detail].filter(Boolean).join(" · ")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <CalendarEntryDialog
        entry={selected}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />
    </div>
  );
}
