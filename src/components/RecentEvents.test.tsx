import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { allEvents, eventPath, pastEvents } from "@/lib/events";
import { RecentEvents } from "./RecentEvents";

const NOW = new Date("2026-12-01T12:00:00-05:00");
beforeEach(() => jest.useFakeTimers({ now: NOW }));
afterEach(() => jest.useRealTimers());

test("shows the last three events with a poster, newest first", () => {
  render(
    <MemoryRouter>
      <RecentEvents />
    </MemoryRouter>,
  );
  const expected = pastEvents(allEvents, NOW)
    .filter((event) => event.poster)
    .slice(0, 3);
  const items = within(
    screen.getByRole("region", { name: "Recent events" }),
  ).getAllByRole("listitem");
  expect(items).toHaveLength(3);
  items.forEach((item, i) => {
    expect(within(item).getByRole("link")).toHaveAttribute(
      "href",
      eventPath(expected[i]),
    );
    expect(item).toHaveTextContent(expected[i].title);
  });
  expect(screen.getByRole("link", { name: "All events" })).toHaveAttribute(
    "href",
    "/events",
  );
});
