import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import eventsData from "@/data/events.json";
import { allEvents, isUpcoming, upcomingEvents } from "@/lib/events";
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

const renderEvents = () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(
    <MemoryRouter>
      <EventsPage />
    </MemoryRouter>,
  );
  return user;
};

const cardTitle = (name: string) =>
  screen.queryByRole("heading", { level: 3, name });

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

test("leads its lists with the next event, then what follows it", () => {
  renderEvents();
  const upcoming = screen.getByRole("region", { name: "Upcoming" });
  expect(
    within(upcoming).getByRole("article", { name: /Intro to Agentic AI/ }),
  ).toHaveTextContent("Next up · Tomorrow · 6:00 PM");
  // Whatever the data says comes second, so adding an event does not break
  // this; the link's target is checked against the slug rule separately.
  const second = upcomingEvents(allEvents, NOW)[1];
  expect(
    within(upcoming).getByRole("link", { name: second.title }),
  ).toHaveAttribute("href", expect.stringMatching(`^/events/${second.id}-`));
});

test("offers only the event types that have events", () => {
  renderEvents();

  const types = within(screen.getByRole("group", { name: "Filter by type" }))
    .getAllByRole("button")
    .map((button) => button.textContent)
    .filter((label) => label !== "Slides, code or video");

  expect(types[0]).toBe("All");
  for (const gone of ["Panel", "Symposium", "TBA"]) {
    expect(types).not.toContain(gone);
  }
  for (const type of types.slice(1)) {
    expect(eventsData.events.some((event) => event.type === type)).toBe(true);
  }
});

test("filters past events by tag", async () => {
  const user = renderEvents();

  const freeFood = () =>
    within(screen.getByRole("group", { name: "Filter by tag" })).getByRole(
      "button",
      { name: "free-food" },
    );
  await user.click(freeFood());

  expect(freeFood()).toHaveAttribute("aria-pressed", "true");
  const past = screen.getByRole("region", { name: "Past events" });
  const expected = eventsData.events.filter(
    (event) => event.tags.includes("free-food") && !isUpcoming(event, NOW),
  ).length;
  expect(expected).toBeGreaterThanOrEqual(2);
  expect(within(past).getByRole("status")).toHaveTextContent(
    `${expected} events match`,
  );
  expect(
    within(past).getByRole("heading", { name: "CAIS Icebreaker" }),
  ).toBeInTheDocument();
  expect(
    within(past).getByRole("heading", { name: "FED Meet & Greet" }),
  ).toBeInTheDocument();
  expect(
    within(past).queryByRole("heading", { name: "Tech Club Expo" }),
  ).not.toBeInTheDocument();
});

test("narrows to workshops whose code or video is online", async () => {
  const user = renderEvents();
  await user.click(
    screen.getByRole("button", { name: /Slides, code or video/ }),
  );

  const past = screen.getByRole("region", { name: "Past events" });
  expect(
    within(past).getByRole("link", {
      name: /Code on GitHub for Machine Learning Workshop at Hack the Hill III/,
    }),
  ).toHaveAttribute(
    "href",
    "https://github.com/carletonai/cais-workshop-hth-iii",
  );
  expect(cardTitle("Volunteer Meeting")).not.toBeInTheDocument();
});

test("says so when the filters leave nothing to show", async () => {
  const user = renderEvents();

  await user.click(screen.getByRole("button", { name: "Workshop" }));
  await user.click(screen.getByRole("button", { name: "free-food" }));

  expect(
    screen.getByText("No past events match these filters."),
  ).toBeInTheDocument();
});

test("files earlier years as rows that open each event's page", () => {
  renderEvents();

  const past = screen.getByRole("region", { name: "Past events" });
  expect(within(past).getByText("2019–20")).toBeInTheDocument();
  expect(within(past).getByText("2021–22")).toBeInTheDocument();

  // An archived workshop is a row, not a card, and links to its own page.
  expect(cardTitle("Linear Regression")).not.toBeInTheDocument();
  const row = within(past).getByRole("link", { name: /Linear Regression/ });
  expect(row.getAttribute("href")).toMatch(/^\/events\/\d+-linear-regression$/);
  expect(row).toHaveAccessibleName(/recording online/);
});

test("shows this year's past events as cards", () => {
  renderEvents();
  expect(cardTitle("Volunteer Meeting")).toBeInTheDocument();
  expect(cardTitle("Intro to AI")).toBeInTheDocument();
  expect(
    cardTitle("Machine Learning Workshop at Hack the Hill III"),
  ).toBeInTheDocument();
});
