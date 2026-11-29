import curriculum from "@/data/curriculum.json";
import { type ClubEvent, allEvents } from "@/lib/events";

/**
 * The club's workshop series, from src/data/curriculum.json: each names its
 * sessions by event id, in the order they ran. A session's page says which
 * series it is part of, and a past one suggests the series' other sessions
 * before anything else.
 */
export interface CurriculumSeries {
  id: string;
  title: string;
  /** "Fall 2026", "2021–22". */
  season: string;
  modules: { event: string }[];
}

/** A session of a series: its event, and its place in the series from 1. */
export interface Module {
  number: number;
  event: ClubEvent;
}

export interface Series {
  id: string;
  title: string;
  season: string;
  modules: Module[];
}

const data: { series: CurriculumSeries[] } = curriculum;

const eventById = new Map(allEvents.map((event) => [event.id, event]));

const resolve = (series: CurriculumSeries): Series => ({
  id: series.id,
  title: series.title,
  season: series.season,
  modules: series.modules.map((entry, i) => {
    const event = eventById.get(entry.event);
    // Throws on an unknown id: the tests catch it.
    if (!event)
      throw new Error(`curriculum.json: no event with id ${entry.event}`);
    return { number: i + 1, event };
  }),
});

/** Every series, newest first, as the data file lists them. */
export const allSeries: readonly Series[] = data.series.map(resolve);

/**
 * The series an event is a session of, with its place in it, or undefined
 * for an event outside every series.
 */
export const seriesOf = (eventId: string) => {
  for (const series of allSeries) {
    const module = series.modules.find((m) => m.event.id === eventId);
    if (module) return { series, module };
  }
  return undefined;
};

/**
 * Past events to suggest under a past event's page. The other sessions of
 * its series come first, nearest in the series first; then events of the
 * same type, those sharing more tags first and then those nearest in date.
 * Picking by closeness, not recency, gives each page its own suggestions:
 * the three newest workshops used to be linked from every old one.
 */
export const relatedEvents = (
  event: ClubEvent,
  past: readonly ClubEvent[],
  count = 3,
): ClubEvent[] => {
  const candidates = past.filter((e) => e.id !== event.id);
  const picked: ClubEvent[] = [];
  const place = seriesOf(event.id);
  if (place) {
    const siblings = place.series.modules
      .filter((m) => m.event.id !== event.id)
      .sort(
        (a, b) =>
          Math.abs(a.number - place.module.number) -
          Math.abs(b.number - place.module.number),
      )
      .map((m) => candidates.find((e) => e.id === m.event.id))
      .filter((e): e is ClubEvent => e !== undefined);
    picked.push(...siblings.slice(0, count));
  }
  const shared = (e: ClubEvent) =>
    e.tags.filter((tag) => event.tags.includes(tag)).length;
  const distance = (e: ClubEvent) =>
    Math.abs(Date.parse(e.date) - Date.parse(event.date));
  const rest = candidates
    .filter((e) => e.type === event.type && !picked.includes(e))
    .sort((a, b) => shared(b) - shared(a) || distance(a) - distance(b));
  return [...picked, ...rest].slice(0, count);
};

/** The ids of every event the curriculum refers to, for the tests. */
export const curriculumEventIds = () =>
  data.series.flatMap((series) => series.modules.map((entry) => entry.event));
