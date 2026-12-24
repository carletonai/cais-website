import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import Hero from "./Hero";

test("says what the club is, then offers the Discord and the events", () => {
  render(
    <MemoryRouter>
      <Hero />
    </MemoryRouter>,
  );
  expect(
    screen.getByRole("heading", { level: 1, name: "Carleton AI Society" }),
  ).toBeInTheDocument();
  expect(
    screen.getByText(/A student club for anyone interested in AI/),
  ).toBeInTheDocument();
  expect(screen.getAllByRole("link")).toHaveLength(2);
  expect(
    screen.getByRole("link", { name: /Join the Discord/ }),
  ).toHaveAttribute("href", "https://discord.gg/gCs3v653de");
  expect(screen.getByRole("link", { name: "See events" })).toHaveAttribute(
    "href",
    "/events",
  );
});
