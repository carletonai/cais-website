import { render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router";
import ProjectsPage from "./projects";

const renderProjectsPage = () =>
  render(
    <MemoryRouter>
      <ProjectsPage />
    </MemoryRouter>,
  );

test("renders ProjectsPage correctly", () => {
  const { asFragment } = renderProjectsPage();
  expect(asFragment()).toMatchSnapshot();
});

const region = (name: string) => within(screen.getByRole("region", { name }));
const titles = (name: string) =>
  region(name)
    .getAllByRole("heading", { level: 3 })
    .map((heading) =>
      heading.textContent?.replace(" (opens in a new tab)", ""),
    );

test("puts what the club is working on first, apart from past projects", () => {
  renderProjectsPage();
  expect(
    screen
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent),
  ).toEqual(["Working on now", "Past projects", "Winners of our hackathons"]);
  expect(titles("Working on now")).toContain("AI NFL GM");
  expect(titles("Past projects")).toEqual(
    expect.arrayContaining(["CuMind", "CAIS Terminal"]),
  );
});

test("links each project from its title", () => {
  renderProjectsPage();
  const cuMind = region("Past projects").getByRole("link", { name: /CuMind/ });
  expect(cuMind).toHaveAttribute(
    "href",
    "https://github.com/carletonai/CuMind",
  );
  expect(cuMind).toHaveAttribute("target", "_blank");

  // The terminal is a page of this site.
  const terminal = region("Past projects").getByRole("link", {
    name: "CAIS Terminal",
  });
  expect(terminal).toHaveAttribute("href", "/resources");
  expect(terminal).not.toHaveAttribute("target");
});

test("says what each hackathon winner won", () => {
  renderProjectsPage();
  const winners = region("Winners of our hackathons");
  expect(winners.getByText("1st Place, March 2026")).toBeInTheDocument();
  expect(titles("Winners of our hackathons")).not.toContain("CuMind");
});
