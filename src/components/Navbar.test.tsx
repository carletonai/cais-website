import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { BrowserRouter } from "react-router";
import Navbar from "./Navbar";

const renderNavbar = () => {
  return render(
    <BrowserRouter>
      <Navbar />
    </BrowserRouter>,
  );
};

describe("Navbar Component", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/");
  });

  it("renders the logo", () => {
    renderNavbar();
    const logo = screen.getByAltText("CAIS Logo") as HTMLImageElement;
    expect(logo).toBeInTheDocument();
    expect(logo.src).toContain("logo.svg");
  });

  it("links the four main pages and nothing else", () => {
    renderNavbar();
    const pages = ["Events", "Projects", "Team", "Contact"];
    expect(
      screen
        .getAllByRole("link")
        .map((link) => link.textContent)
        .filter((text) => text !== "Carleton AI Society"),
    ).toEqual(pages);
  });

  it("shows mobile menu when hamburger button is clicked", () => {
    renderNavbar();
    const menuButton = screen.getByRole("button", { name: /open main menu/i });

    expect(
      screen.queryByRole("navigation", { name: /mobile/i }),
    ).not.toBeInTheDocument();

    fireEvent.click(menuButton);

    const mobileMenu = screen.getByTestId("mobile-menu");
    expect(mobileMenu).toBeInTheDocument();

    fireEvent.click(menuButton);
    expect(
      screen.queryByRole("navigation", { name: /mobile/i }),
    ).not.toBeInTheDocument();
  });

  it("marks the section the current page is in", () => {
    window.history.pushState({}, "", "/team/past");
    renderNavbar();
    expect(screen.getByRole("link", { name: "Team" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(screen.getByRole("link", { name: "Events" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("closes mobile menu when a link is clicked", () => {
    renderNavbar();
    const menuButton = screen.getByRole("button", { name: /open main menu/i });

    fireEvent.click(menuButton);

    const contactLink = screen.getAllByText("Contact")[1];
    fireEvent.click(contactLink);

    expect(
      screen.queryByRole("navigation", { name: /mobile/i }),
    ).not.toBeInTheDocument();
  });
});
