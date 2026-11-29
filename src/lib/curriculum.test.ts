import curriculumData from "@/data/curriculum.json";
import {
  type CurriculumSeries,
  allSeries,
  curriculumEventIds,
  relatedEvents,
  seriesOf,
} from "./curriculum";
import { allEvents, pastEvents } from "./events";

const curriculum: { series: CurriculumSeries[] } = curriculumData;
const ids = new Set(allEvents.map((event) => event.id));

describe("curriculum.json", () => {
  it("refers only to events that exist, each once", () => {
    const used = curriculumEventIds();
    expect(used.length).toBeGreaterThan(0);
    for (const id of used) expect(ids.has(id)).toBe(true);
    expect(new Set(used).size).toBe(used.length);
  });

  it("lists each series' sessions in the order they ran", () => {
    for (const series of curriculum.series) {
      expect(series.modules.length).toBeGreaterThan(0);
      const dates = series.modules.map(
        (entry) => allEvents.find((e) => e.id === entry.event)!.date,
      );
      expect(dates).toEqual([...dates].sort());
    }
  });

  it("lists only workshops", () => {
    for (const id of curriculumEventIds()) {
      const event = allEvents.find((e) => e.id === id);
      expect(`${id}: ${event?.type}`).toBe(`${id}: Workshop`);
    }
  });
});

describe("allSeries", () => {
  it("numbers the sessions from 1, with their events", () => {
    const series = allSeries.find((s) => s.id === "ai-workshops-winter-2026");
    expect(series).toBeDefined();
    expect(series!.modules.map((m) => m.number)).toEqual([1, 2, 3, 4, 5]);
    expect(series!.modules[3].event.title).toBe("Building an AI Chatbot!");
  });
});

describe("seriesOf", () => {
  it("finds an event's series and its place in it", () => {
    const place = seriesOf("45");
    expect(place?.series.id).toBe("machine-learning-2021-22");
    expect(place?.module.number).toBe(3);
  });

  it("is undefined for an event outside every series", () => {
    expect(seriesOf("19")).toBeUndefined();
  });
});

describe("relatedEvents", () => {
  const byId = (id: string) => allEvents.find((event) => event.id === id)!;
  const past = pastEvents(allEvents, new Date("2027-01-01T00:00:00Z"));
  const ids = (id: string) => relatedEvents(byId(id), past).map((e) => e.id);

  it("suggests the nearest sessions of the same series first", () => {
    // Session 3 of the 2021-22 series: sessions 2 and 4, then 1 and 5 tie.
    expect(ids("45").slice(0, 2)).toEqual(["43", "47"]);
    expect(ids("45")).toHaveLength(3);
  });

  it("fills up with events of the same type, nearest in date", () => {
    // The 2019 inauguration: the next socials are the nearest ones.
    const related = relatedEvents(byId("19"), past);
    expect(related).toHaveLength(3);
    expect(related.every((e) => e.type === "Social")).toBe(true);
    expect(related.map((e) => e.id)).toContain("24");
  });

  it("gives old pages their own suggestions, not the newest three", () => {
    expect(ids("43")).not.toEqual(ids("29"));
    expect(ids("43")).not.toContain("68");
  });

  it("never suggests the event itself", () => {
    for (const event of past) {
      expect(relatedEvents(event, past).map((e) => e.id)).not.toContain(
        event.id,
      );
    }
  });
});
