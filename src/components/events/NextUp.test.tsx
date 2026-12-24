import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { type ClubEvent } from "@/lib/events";
import { NextUp } from "./NextUp";

const meetup: ClubEvent = {
  id: "67",
  title: "Grok Bot Meetup – Ottawa",
  date: "2026-10-17",
  time: "6:00 PM - 10:00 PM",
  location: "Nicol Building",
  description: "An evening on AI agents.",
  type: "Social",
  tags: [],
  rsvpLink: "https://luma.com/phs5tofz",
};

const withPoster: ClubEvent = {
  ...meetup,
  poster: "/assets/events/grok-bot-ottawa-2026.jpg",
  posterWidth: 1236,
  posterHeight: 1545,
};

const at = (iso: string) => jest.useFakeTimers({ now: new Date(iso) });
afterEach(() => jest.useRealTimers());

const renderTicket = (events: ClubEvent[]) =>
  render(
    <MemoryRouter>
      <NextUp events={events} />
    </MemoryRouter>,
  );

test("leads with the RSVP when the event takes them", () => {
  at("2026-10-10T12:00:00-04:00");
  renderTicket([meetup]);
  const ticket = screen.getByRole("article");
  expect(
    screen.getByRole("heading", { name: "Next event" }),
  ).toBeInTheDocument();
  expect(ticket).toHaveTextContent("Sat, Oct 17");
  expect(ticket).toHaveTextContent("6:00–10:00 PM");
  expect(ticket).toHaveTextContent("Nicol Building");
  expect(
    within(ticket).getByRole("link", { name: /Register on Luma/ }),
  ).toHaveAttribute("href", "https://luma.com/phs5tofz");
  // One thing to do, not two: registering comes before saving the date.
  expect(within(ticket).queryByRole("button")).not.toBeInTheDocument();
});

test("offers the calendar when there is nothing to register for", () => {
  at("2026-10-10T12:00:00-04:00");
  renderTicket([{ ...meetup, rsvpLink: undefined }]);
  expect(
    screen.getByRole("button", { name: "Add to calendar" }),
  ).toBeInTheDocument();
});

test("shows the poster's card copy when the event has one", () => {
  at("2026-10-10T12:00:00-04:00");
  renderTicket([withPoster]);
  const ticket = screen.getByRole("article");
  const poster = ticket.querySelector("img");
  expect(poster).toHaveAttribute(
    "src",
    "/assets/events/grok-bot-ottawa-2026-600.jpg",
  );
  expect(poster).toHaveAttribute("width", "1236");
  expect(poster).toHaveAttribute("height", "1545");
  // Decorative: the title already links to the event, so the poster adds
  // neither a second named link nor a tab stop.
  expect(poster?.closest("a")).toHaveAttribute("aria-hidden", "true");
  expect(poster?.closest("a")).toHaveAttribute("tabindex", "-1");
  expect(
    within(ticket).getAllByRole("link", { name: "Grok Bot Meetup – Ottawa" }),
  ).toHaveLength(1);
});

test("draws no poster when the event has none", () => {
  at("2026-10-10T12:00:00-04:00");
  renderTicket([meetup]);
  expect(screen.getByRole("article").querySelector("img")).toBeNull();
});

test("says when an event is happening now", () => {
  at("2026-10-17T19:00:00-04:00");
  renderTicket([meetup]);
  expect(
    screen.getByRole("heading", { name: "Happening now" }),
  ).toBeInTheDocument();
});

test("is gone once the event is over and nothing is next", () => {
  at("2026-10-17T22:01:00-04:00");
  const { container } = renderTicket([meetup]);
  expect(container).toBeEmptyDOMElement();
});
