import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { type Break, type Meeting } from "@/lib/events";
import { NowProvider } from "@/lib/useNow";
import { EventsCalendar } from "./EventsCalendar";

const icebreaker = {
  id: "13",
  title: "CAIS Icebreaker",
  date: "2026-09-24",
  time: "6:00 PM - 8:00 PM",
  location: "Southam Hall 402",
  description: "Come find out who we are and what we actually do.",
  type: "Social",
  tags: ["social"],
};

const workshop = {
  ...icebreaker,
  id: "12",
  title: "Training an AI Model!",
  date: "2026-02-26",
  time: "6:00 PM - 7:00 PM",
  location: "Tory Building 210",
  description: "Train your first machine learning model.",
  type: "Workshop",
  rsvpLink: "https://forms.google.com/example",
};

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 8, 22) });
});

afterEach(() => {
  jest.useRealTimers();
});

const execMeeting: Meeting = {
  id: "exec-meeting",
  title: "Exec Meeting",
  date: "2026-09-22",
  time: "5:30 PM - 6:00 PM",
  location: "MacOdrum Library",
  weekly: true,
};

const readingWeek: Break = {
  id: "fall-break-2026",
  name: "Reading Week",
  date: "2026-10-26",
  endDate: "2026-10-30",
};

const setup = (meetings: Meeting[] = [], breaks: Break[] = []) => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(
    <MemoryRouter>
      <EventsCalendar
        events={[workshop, icebreaker]}
        meetings={meetings}
        breaks={breaks}
      />
    </MemoryRouter>,
  );
  return user;
};

const dayCell = (day: number) =>
  screen
    .getAllByRole("cell")
    .find((cell) => cell.firstElementChild?.textContent === String(day))!;

test("opens on the next event's month with the event on its day", () => {
  setup();

  expect(
    screen.getByRole("table", { name: "September 2026" }),
  ).toBeInTheDocument();
  expect(within(dayCell(24)).getByText("CAIS Icebreaker")).toBeInTheDocument();
  expect(within(dayCell(23)).queryByRole("listitem")).not.toBeInTheDocument();
});

test("marks today", () => {
  setup();

  expect(dayCell(22)).toHaveTextContent("(today)");
  expect(dayCell(24)).not.toHaveTextContent("(today)");
});

test("lists the month's events with their time and place", () => {
  setup();

  const agenda = screen.getByText("6:00–8:00 PM").closest("li")!;
  expect(agenda).toHaveTextContent("CAIS Icebreaker");
  expect(agenda).toHaveTextContent("Southam Hall 402");
  expect(screen.queryByText("Training an AI Model!")).not.toBeInTheDocument();
});

test("pages between months", async () => {
  const user = setup();

  await user.click(screen.getByRole("button", { name: "Next month" }));
  expect(screen.getByRole("heading", { name: "October 2026" })).toBeVisible();
  expect(
    screen.getByText("No events scheduled in October 2026."),
  ).toBeInTheDocument();

  for (let i = 0; i < 8; i++) {
    await user.click(screen.getByRole("button", { name: "Previous month" }));
  }
  expect(screen.getByRole("heading", { name: "February 2026" })).toBeVisible();
  expect(
    within(dayCell(26)).getByText("Training an AI Model!"),
  ).toBeInTheDocument();
});

test("repeats a weekly meeting from its first date on", async () => {
  const user = setup([execMeeting]);

  expect(within(dayCell(22)).getByText("Exec Meeting")).toBeInTheDocument();
  expect(within(dayCell(29)).getByText("Exec Meeting")).toBeInTheDocument();
  expect(within(dayCell(15)).queryByText("Exec Meeting")).toBeNull();
  expect(within(dayCell(23)).queryByText("Exec Meeting")).toBeNull();

  await user.click(screen.getByRole("button", { name: "Next month" }));
  for (const tuesday of [6, 13, 20, 27]) {
    expect(
      within(dayCell(tuesday)).getByText("Exec Meeting"),
    ).toBeInTheDocument();
  }
});

test("lists weekly meetings through the week, Sunday first, earliest first", async () => {
  // Listed out of order, as a data file might have them.
  const projectMeetings: Meeting[] = [
    {
      ...execMeeting,
      id: "late-sunday",
      title: "BBUAV Meeting",
      date: "2026-09-27",
      time: "2:00 PM - 2:30 PM",
    },
    {
      ...execMeeting,
      id: "thursday",
      title: "AI NFL GM Meeting",
      date: "2026-09-24",
      time: "6:00 PM - 7:00 PM",
    },
    {
      ...execMeeting,
      id: "monday",
      title: "RL Pokemon Meeting",
      date: "2026-09-28",
      time: "7:00 PM - 7:30 PM",
    },
    {
      ...execMeeting,
      id: "early-sunday",
      title: "AI Notetaker Meeting",
      date: "2026-09-27",
      time: "12:00 PM - 12:30 PM",
    },
  ];
  const user = setup([execMeeting, ...projectMeetings]);
  await user.click(screen.getByRole("button", { name: "Next month" }));

  const titles = (within: HTMLElement) =>
    [...within.querySelectorAll("li")].map((li) =>
      li.textContent?.replace(/(Meeting).*/, "$1"),
    );
  const agenda = screen.getByText("Tuesdays").closest("ul")!;
  expect(titles(agenda)).toEqual([
    "AI Notetaker Meeting",
    "BBUAV Meeting",
    "RL Pokemon Meeting",
    "Exec Meeting",
    "AI NFL GM Meeting",
  ]);
  // A Sunday with two shows them in the order they happen.
  expect(titles(dayCell(4))).toEqual(["AI Notetaker Meeting", "BBUAV Meeting"]);
});

test("stops a weekly meeting after its last date", async () => {
  const user = setup([{ ...execMeeting, until: "2026-10-13" }]);

  await user.click(screen.getByRole("button", { name: "Next month" }));
  expect(within(dayCell(13)).getByText("Exec Meeting")).toBeInTheDocument();
  expect(within(dayCell(20)).queryByText("Exec Meeting")).toBeNull();
  // The list says it stops partway through the month.
  expect(
    screen.getByText("Tuesdays until Oct 13").closest("li"),
  ).toHaveTextContent("Exec Meeting");
});

test("marks reading week on each of its days, and the weekly meeting skips it", async () => {
  const user = setup([execMeeting], [readingWeek]);

  await user.click(screen.getByRole("button", { name: "Next month" }));
  for (const day of [26, 27, 28, 29, 30]) {
    expect(within(dayCell(day)).getByText("Reading Week")).toBeInTheDocument();
  }
  expect(within(dayCell(25)).queryByText("Reading Week")).toBeNull();
  expect(within(dayCell(31)).queryByText("Reading Week")).toBeNull();
  // The exec meeting meets the Tuesday before, not the one in reading week.
  expect(within(dayCell(20)).getByText("Exec Meeting")).toBeInTheDocument();
  expect(within(dayCell(27)).queryByText("Exec Meeting")).toBeNull();

  const breaks = screen.getByRole("list", { name: "Breaks" });
  expect(breaks).toHaveTextContent("Reading Week");
  expect(breaks).toHaveTextContent("Mon, Oct 26 – Fri, Oct 30");

  await user.click(within(breaks).getByRole("button"));
  const details = screen.getByRole("dialog", { name: "Reading Week" });
  expect(details).toHaveTextContent("Mon, Oct 26 – Fri, Oct 30, 2026");
  expect(details).toHaveTextContent("No classes at Carleton");
});

test("marks exams on each of their days, without skipping meetings that run into them", async () => {
  const exams: Break = {
    id: "fall-exams-2026",
    name: "Final Exams",
    date: "2026-12-12",
    endDate: "2026-12-23",
    exams: true,
  };
  // A Sunday meeting that runs into exams and stops on the 13th.
  const sunday: Meeting = {
    ...execMeeting,
    id: "bbuav",
    title: "BBUAV Meeting",
    date: "2026-09-27",
    until: "2026-12-13",
  };
  const user = setup([sunday], [exams]);

  for (let i = 0; i < 3; i++) {
    await user.click(screen.getByRole("button", { name: "Next month" }));
  }
  for (const day of [12, 13, 18, 23]) {
    expect(within(dayCell(day)).getByText("Final Exams")).toBeInTheDocument();
  }
  expect(within(dayCell(24)).queryByText("Final Exams")).toBeNull();
  expect(within(dayCell(13)).getByText("BBUAV Meeting")).toBeInTheDocument();
  expect(within(dayCell(20)).queryByText("BBUAV Meeting")).toBeNull();

  const list = screen.getByRole("list", { name: "Breaks and exams" });
  expect(list).toHaveTextContent("Final Exams");
  expect(list).toHaveTextContent("Sat, Dec 12 – Wed, Dec 23");
  expect(list).not.toHaveTextContent("meetings take the week off");
  await user.click(within(list).getByRole("button"));
  const details = screen.getByRole("dialog", { name: "Final Exams" });
  expect(details).toHaveTextContent("Sat, Dec 12 – Wed, Dec 23, 2026");
  expect(details).toHaveTextContent("Final exams at Carleton.");
});

test("summarises a meeting once rather than listing it as an event", async () => {
  const user = setup([execMeeting]);

  // It starts this month, and says from when.
  expect(
    screen.getByText("Tuesdays from Sep 22").closest("li"),
  ).toHaveTextContent("Exec Meeting");

  // October has meetings but no events, and says so.
  await user.click(screen.getByRole("button", { name: "Next month" }));
  expect(
    screen.getByText("No events scheduled in October 2026."),
  ).toBeInTheDocument();
  expect(screen.getAllByText("Tuesdays")).toHaveLength(1);
});

test("jumps straight to any month that has events", async () => {
  const user = setup();

  const shortcuts = screen.getByRole("navigation", {
    name: "Months with events",
  });
  expect(
    within(shortcuts).getByRole("button", { name: "Sep 2026, 1 event" }),
  ).toHaveAttribute("aria-current", "true");

  await user.click(
    within(shortcuts).getByRole("button", { name: "Feb 2026, 1 event" }),
  );
  expect(screen.getByRole("heading", { name: "February 2026" })).toBeVisible();
  expect(
    within(dayCell(26)).getByText("Training an AI Model!"),
  ).toBeInTheDocument();
});

test("opens an event's details from its day in the grid", async () => {
  const user = setup();

  await user.click(
    within(dayCell(24)).getByRole("button", { name: "CAIS Icebreaker" }),
  );

  const details = screen.getByRole("dialog", { name: "CAIS Icebreaker" });
  expect(details).toHaveTextContent("Thu, Sep 24, 2026");
  expect(details).toHaveTextContent("6:00–8:00 PM");
  expect(details).toHaveTextContent("Southam Hall 402");
  expect(details).toHaveTextContent("In 2 days");
  expect(
    within(details).getByRole("link", { name: /Full details/ }),
  ).toHaveAttribute("href", "/events/13-cais-icebreaker");
  expect(details).toHaveAccessibleDescription(
    "Come find out who we are and what we actually do.",
  );

  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(
    within(dayCell(24)).getByRole("button", { name: "CAIS Icebreaker" }),
  ).toHaveFocus();
});

test("opens a past event's details from the agenda, without an RSVP", async () => {
  const user = setup();

  await user.click(screen.getByRole("button", { name: "Feb 2026, 1 event" }));
  const agendaRow = screen
    .getByText("Tory Building 210")
    .closest("button") as HTMLElement;
  await user.click(agendaRow);

  const details = screen.getByRole("dialog", { name: "Training an AI Model!" });
  expect(details).toHaveTextContent("Thu, Feb 26, 2026");
  expect(details).toHaveTextContent("Past event");
  expect(
    within(details).queryByRole("link", { name: /RSVP/ }),
  ).not.toBeInTheDocument();
});

test("opens a meeting's details for the day that was clicked", async () => {
  const user = setup([execMeeting]);

  await user.click(
    within(dayCell(29)).getByRole("button", { name: "Exec Meeting" }),
  );

  const details = screen.getByRole("dialog", { name: "Exec Meeting" });
  expect(details).toHaveTextContent("Tuesday, September 29, 2026");
  expect(details).toHaveTextContent("Every Tuesday");
  expect(details).toHaveTextContent("5:30–6:00 PM");
  expect(details).toHaveTextContent("MacOdrum Library");
  // The exec meeting has no project, so no code to link.
  expect(within(details).queryByRole("link")).toBeNull();
});

test("links a project meeting's code from its details", async () => {
  const user = setup([
    {
      ...execMeeting,
      id: "rl-pokemon",
      title: "RL Pokemon Meeting",
      date: "2026-09-28",
      location: "Online",
      link: "https://github.com/carletonai/pokemon-battle-trainer",
    },
  ]);

  await user.click(
    within(dayCell(28)).getByRole("button", { name: "RL Pokemon Meeting" }),
  );
  const details = screen.getByRole("dialog", { name: "RL Pokemon Meeting" });
  expect(
    within(details).getByRole("link", { name: /^Code on GitHub/ }),
  ).toHaveAttribute(
    "href",
    "https://github.com/carletonai/pokemon-battle-trainer",
  );
});

test("shows a meeting that changed room and time as it was that week", async () => {
  const user = setup([
    {
      ...execMeeting,
      id: "exec-meeting-2026-09",
      time: "7:30 PM - 8:00 PM",
      location: "Richcraft Hall 3228",
      until: "2026-09-29",
    },
    { ...execMeeting, id: "exec-meeting-2026-10", date: "2026-10-06" },
  ]);

  // September: once a week at 7:30 in Richcraft, and its details say when
  // that ended.
  expect(screen.getAllByText(/^Tuesdays/)).toHaveLength(1);
  // It started on the 22nd and stopped on the month's last Tuesday.
  const septemberRow = screen.getByText("Tuesdays from Sep 22").closest("li");
  expect(septemberRow).toHaveTextContent("7:30–8:00 PM");
  expect(septemberRow).toHaveTextContent("Richcraft Hall 3228");
  await user.click(
    within(dayCell(29)).getByRole("button", { name: "Exec Meeting" }),
  );
  const september = screen.getByRole("dialog", { name: "Exec Meeting" });
  expect(september).toHaveTextContent("7:30–8:00 PM");
  expect(september).toHaveTextContent("Richcraft Hall 3228");
  expect(september).toHaveTextContent(
    "Every Tuesday, until Tuesday, September 29, 2026",
  );
  await user.keyboard("{Escape}");

  // October: once a week at 5:30 in MacOdrum Library, never both at once.
  await user.click(screen.getByRole("button", { name: "Next month" }));
  expect(screen.getAllByText(/^Tuesdays/)).toHaveLength(1);
  // From October's first Tuesday on: every week of the month, so no "from".
  const octoberRow = screen.getByText("Tuesdays").closest("li");
  expect(octoberRow).toHaveTextContent("5:30–6:00 PM");
  expect(octoberRow).toHaveTextContent("MacOdrum Library");
  expect(within(dayCell(6)).getAllByText("Exec Meeting")).toHaveLength(1);
  await user.click(
    within(dayCell(6)).getByRole("button", { name: "Exec Meeting" }),
  );
  const october = screen.getByRole("dialog", { name: "Exec Meeting" });
  expect(october).toHaveTextContent("5:30–6:00 PM");
  expect(october).toHaveTextContent("MacOdrum Library");
});

test("marks public holidays on their days and lists them under the month", async () => {
  const user = setup();

  // September 2026: Labour Day on the 7th, Truth and Reconciliation on the 30th.
  expect(
    within(dayCell(7)).getByRole("button", { name: "Labour Day" }),
  ).toBeInTheDocument();
  expect(
    within(dayCell(30)).getByRole("button", {
      name: "National Day for Truth and Reconciliation",
    }),
  ).toBeInTheDocument();
  expect(within(dayCell(8)).queryByRole("listitem")).not.toBeInTheDocument();
  expect(
    within(screen.getByRole("list", { name: "Holidays" })).getAllByRole(
      "listitem",
    ),
  ).toHaveLength(2);

  // A holiday is not an event: October still says it has none.
  await user.click(screen.getByRole("button", { name: "Next month" }));
  expect(
    within(dayCell(12)).getByRole("button", { name: "Thanksgiving" }),
  ).toBeInTheDocument();
  expect(
    screen.getByText("No events scheduled in October 2026."),
  ).toBeInTheDocument();
  const row = screen.getByText("Federal holiday").closest("button")!;
  expect(row).toHaveTextContent("Thanksgiving");
  expect(row).toHaveTextContent("Mon, Oct 12");
});

test("opens a holiday's details, saying where it is a holiday", async () => {
  const user = setup();

  await user.click(
    within(dayCell(7)).getByRole("button", { name: "Labour Day" }),
  );
  const details = screen.getByRole("dialog", { name: "Labour Day" });
  expect(details).toHaveTextContent("Monday, September 7, 2026");
  expect(details).toHaveAccessibleDescription("A federal statutory holiday.");
  await user.keyboard("{Escape}");

  // Family Day is Ontario's, and February 2026 has nothing else.
  for (let i = 0; i < 7; i++) {
    await user.click(screen.getByRole("button", { name: "Previous month" }));
  }
  await user.click(
    within(dayCell(16)).getByRole("button", { name: "Family Day" }),
  );
  expect(
    screen.getByRole("dialog", { name: "Family Day" }),
  ).toHaveAccessibleDescription("An Ontario statutory holiday.");
});

test("picks a year, then a month, to reach events from other years", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const older = {
    ...workshop,
    id: "3",
    title: "Linear Regression",
    date: "2021-10-13",
  };
  render(
    <MemoryRouter>
      <EventsCalendar events={[older, workshop, icebreaker]} meetings={[]} />
    </MemoryRouter>,
  );

  const shortcuts = screen.getByRole("navigation", {
    name: "Months with events",
  });
  await user.click(
    within(shortcuts).getByRole("button", { name: "2021, 1 event" }),
  );

  expect(screen.getByRole("heading", { name: "October 2021" })).toBeVisible();
  expect(
    within(dayCell(13)).getByText("Linear Regression"),
  ).toBeInTheDocument();
  expect(
    within(shortcuts).getByRole("button", { name: "Oct 2021, 1 event" }),
  ).toHaveAttribute("aria-current", "true");
});

test("shows a multi-day event on every day it runs, with its dates", () => {
  const hackathon = {
    ...icebreaker,
    id: "57",
    title: "CAIS Hackathon",
    date: "2026-09-26",
    endDate: "2026-09-27",
    time: "",
    type: "Competition",
  };
  render(
    <MemoryRouter>
      <EventsCalendar events={[hackathon]} meetings={[]} />
    </MemoryRouter>,
  );

  expect(within(dayCell(26)).getByText("CAIS Hackathon")).toBeInTheDocument();
  expect(within(dayCell(27)).getByText("CAIS Hackathon")).toBeInTheDocument();
  expect(within(dayCell(25)).queryByText("CAIS Hackathon")).toBeNull();
  expect(screen.getByText("Sat, Sep 26 – Sun, Sep 27")).toBeInTheDocument();
});

test("opens on the current month when it opens after the page did", () => {
  // The page opens at 7:59 PM in Ottawa on Sep 24, during the icebreaker; the
  // calendar opens (a navigation to /events) after it has ended.
  jest.setSystemTime(new Date("2026-09-24T23:59:00Z"));
  const october = {
    ...icebreaker,
    id: "14",
    title: "Fall Social",
    date: "2026-10-02",
  };
  const calendar = (
    <EventsCalendar events={[icebreaker, october]} meetings={[]} />
  );
  const { rerender } = render(
    <MemoryRouter>
      <NowProvider>{null}</NowProvider>
    </MemoryRouter>,
  );
  act(() => jest.advanceTimersByTime(5 * 60_000));
  rerender(
    <MemoryRouter>
      <NowProvider>{calendar}</NowProvider>
    </MemoryRouter>,
  );
  expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent(
    "October 2026",
  );
});

test("the prerendered calendar marks no day as today", () => {
  const html = renderToString(
    <MemoryRouter>
      <NowProvider initial={new Date("2026-09-24T16:00:00Z")}>
        <EventsCalendar events={[icebreaker]} meetings={[]} />
      </NowProvider>
    </MemoryRouter>,
  );
  expect(html).toContain("September 2026");
  expect(html).not.toContain("(today)");
});

test("keeps the month it opened on when the next event ends during the visit", () => {
  // 7:59 PM in Ottawa on Sep 24: the icebreaker ends at 8, and the next
  // event after it is in October.
  jest.setSystemTime(new Date("2026-09-24T23:59:00Z"));
  const october = {
    ...icebreaker,
    id: "14",
    title: "Fall Social",
    date: "2026-10-02",
  };
  render(
    <MemoryRouter>
      <NowProvider>
        <EventsCalendar events={[icebreaker, october]} meetings={[]} />
      </NowProvider>
    </MemoryRouter>,
  );
  const heading = () => screen.getByRole("heading", { level: 3 });
  expect(heading()).toHaveTextContent("September 2026");
  act(() => jest.advanceTimersByTime(2 * 60_000));
  expect(heading()).toHaveTextContent("September 2026");
});
