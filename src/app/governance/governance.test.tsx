import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import Governance from "./governance";

const renderGovernance = () =>
  render(
    <MemoryRouter>
      <Governance />
    </MemoryRouter>,
  );

describe("Governance", () => {
  it("renders governance page", () => {
    renderGovernance();
    expect(
      screen.getByRole("heading", { level: 1, name: "Governance" }),
    ).toBeInTheDocument();
  });

  it("says what each executive does, and links the constitution", () => {
    renderGovernance();
    expect(screen.getAllByRole("term")).toHaveLength(6);
    expect(
      screen.getByRole("link", { name: /Read the constitution/ }),
    ).toHaveAttribute("href", "/constitution.pdf");
  });
});
