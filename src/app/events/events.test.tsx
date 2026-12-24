import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { allEvents, eventPath, pastEvents, upcomingEvents } from "@/lib/events";
import EventsPage from "./events";

// Which events are upcoming, and where the calendar opens, depend on the date:
// Ottawa, the afternoon before Intro to Agentic AI.
const NOW = new Date("2026-10-08T16:00:00-04:00");

beforeEach(() => {
  jest.useFakeTimers({ now: NOW });
});

afterEach(() => {
  jest.useRealTimers();
});

const renderEvents = () =>
  render(
    <MemoryRouter>
      <EventsPage />
    </MemoryRouter>,
  );

test("opens with the month calendar, before any list of events", () => {
  renderEvents();
  const headings = screen.getAllByRole("heading");
  expect(headings[0]).toHaveAccessibleName("Events");
  expect(headings[0].tagName).toBe("H1");
  // The month heading comes next, on the month of the next event.
  expect(headings[1]).toHaveTextContent("October 2026");
  const calendar = screen.getByRole("table", { name: "October 2026" });
  const upcoming = screen.getByRole("region", { name: "Upcoming" });
  expect(
    calendar.compareDocumentPosition(upcoming) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
});

test("lists what is coming up, soonest first, each opening its page", () => {
  renderEvents();
  const links = within(
    screen.getByRole("region", { name: "Upcoming" }),
  ).getAllByRole("link");
  const upcoming = upcomingEvents(allEvents, NOW);
  expect(links).toHaveLength(upcoming.length);
  links.forEach((link, i) => {
    expect(link).toHaveTextContent(upcoming[i].title);
    expect(link).toHaveAttribute("href", eventPath(upcoming[i]));
  });
});

test("says so when nothing is scheduled, and where to hear first", () => {
  jest.setSystemTime(new Date("2099-01-01T12:00:00-05:00"));
  renderEvents();
  const upcoming = within(screen.getByRole("region", { name: "Upcoming" }));
  expect(upcoming.getByText(/Nothing scheduled yet/)).toBeInTheDocument();
  expect(upcoming.getByRole("link", { name: /Discord/ })).toHaveAttribute(
    "href",
    "https://discord.gg/gCs3v653de",
  );
});

test("files every past event under its year, with this year's open", () => {
  renderEvents();
  const past = screen.getByRole("region", { name: "Past events" });
  const years = [...past.querySelectorAll("details")];
  expect(years.map((year) => year.open)).toEqual(
    years.map((_, index) => index === 0),
  );
  expect(years[0].querySelector("summary")).toHaveTextContent("2026–27");
  expect(past.querySelectorAll("a")).toHaveLength(
    pastEvents(allEvents, NOW).length,
  );
});

test("says what a past event left online", () => {
  renderEvents();
  const past = screen.getByRole("region", { name: "Past events" });
  const row = (title: string) => within(past).getByText(title).closest("a")!;
  expect(
    row("Machine Learning Workshop at Hack the Hill III"),
  ).toHaveTextContent(/Code$/);
  expect(row("Linear Regression")).toHaveTextContent(/Video$/);
  expect(row("Linear Regression").getAttribute("href")).toMatch(
    /^\/events\/\d+-linear-regression$/,
  );
  expect(row("Volunteer Meeting")).toHaveTextContent(/Volunteer Meeting$/);
});

test("gives a multi-day event's range, on its last day too", () => {
  jest.setSystemTime(new Date("2026-03-22T11:00:00-04:00"));
  renderEvents();
  expect(
    within(screen.getByRole("region", { name: "Upcoming" }))
      .getByText("CAIS Hackathon 2.0")
      .closest("a"),
  ).toHaveTextContent("Sat, Mar 21 – Sun, Mar 22");
});
