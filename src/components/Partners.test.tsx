import { render, screen, within } from "@testing-library/react";
import { partnerInitials, partners } from "@/lib/partners";
import { Partners } from "./Partners";

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

test("names every partner, linking the ones with a site", () => {
  render(<Partners />);
  const region = screen.getByRole("region", { name: "Partners" });
  const items = within(region).getAllByRole("listitem");
  expect(items).toHaveLength(partners.length);

  const linked = partners.filter((partner) => partner.url);
  const links = within(region).getAllByRole("link");
  expect(links).toHaveLength(linked.length);
  for (const partner of linked) {
    const link = within(region).getByRole("link", {
      name: new RegExp(`^${escapeRegExp(partner.name)}.*opens in a new tab`),
    });
    expect(link).toHaveAttribute("href", partner.url);
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
  for (const partner of partners) {
    expect(
      within(region).getByRole("img", { name: partner.name }),
    ).toBeInTheDocument();
  }
});

test("shows a logo where there is one and initials where there is not", () => {
  render(<Partners />);
  const region = screen.getByRole("region", { name: "Partners" });
  const withLogo = partners.filter((partner) => partner.logo);
  // The logo is all there is to see, so it carries the name.
  expect(region.querySelectorAll("img")).toHaveLength(withLogo.length);
  expect(region.querySelectorAll("img[alt='']")).toHaveLength(0);
  for (const partner of partners.filter((partner) => !partner.logo)) {
    expect(
      within(region).getByRole("img", { name: partner.name }),
    ).toHaveTextContent(partnerInitials(partner.name));
  }
});

test("shows a partner's own acronym in place of a logo", () => {
  expect(partnerInitials("CPA Ontario")).toBe("CPA");
  expect(
    partnerInitials("Systems and Computer Engineering Society (SCESoc)"),
  ).toBe("SCESoc");
  expect(partnerInitials("Builders Collective Ottawa")).toBe("BCO");
});
