import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ReservationsPage, { metadata } from "@/app/reservations/page";
import { ALLERGY_PDF, AT_A_GLANCE, BOOKING_TERMS, RESERVATION_HOURS } from "@/lib/reservations";
import { SITE } from "@/lib/site";

describe("Reservations page", () => {
  it("is titled Reservations with a canonical URL", () => {
    expect(metadata.title).toBe("Reservations");
    expect(metadata.alternates?.canonical).toBe("/reservations");
  });

  it("has a banner, one main with the skip-link id, a footer and one h1", () => {
    render(<ReservationsPage />);
    expect(screen.getAllByRole("banner")).toHaveLength(1);
    expect(screen.getAllByRole("contentinfo")).toHaveLength(1);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Reservations");
  });

  it("has no Reservations tab: the header's Book a table leads here", () => {
    expect(SITE.bookPage).toBe("/reservations");
    render(<ReservationsPage />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).queryByRole("link", { name: "Reservations" })).toBeNull();
    expect(within(nav).getByRole("link", { name: "Book a table" })).toHaveAttribute("href", "/reservations");
  });

  it("books on OpenTable and gives the phone and both emails", () => {
    render(<ReservationsPage />);
    const main = screen.getByRole("main");
    const book = within(main).getAllByRole("link", { name: "Book a table on OpenTable" });
    expect(book.length).toBeGreaterThan(0);
    for (const a of book) expect(a).toHaveAttribute("href", SITE.bookingUrl);
    expect(within(main).getAllByRole("link", { name: SITE.phone.display })[0]).toHaveAttribute("href", `tel:${SITE.phone.tel}`);
    expect(within(main).getAllByRole("link", { name: SITE.email.bookings })[0]).toHaveAttribute("href", `mailto:${SITE.email.bookings}`);
    expect(within(main).getByRole("link", { name: SITE.email.info })).toHaveAttribute("href", `mailto:${SITE.email.info}`);
  });

  it("lists the bookings page's opening hours", () => {
    render(<ReservationsPage />);
    const hours = screen.getByRole("region", { name: "Opening hours" });
    expect(hours.querySelectorAll("dt")).toHaveLength(RESERVATION_HOURS.length);
    expect(hours).toHaveTextContent("Bank holiday Monday");
    expect(hours).toHaveTextContent("12:30 – 20:00 (last orders)");
  });

  it("has the travel note and the allergen disclaimer with the allergy PDF", () => {
    render(<ReservationsPage />);
    expect(screen.getByRole("region", { name: "Plan your journey" })).toHaveTextContent(/engineering works/);
    const allergen = screen.getByRole("region", { name: "Allergen disclaimer" });
    expect(allergen).toHaveTextContent("We cannot accommodate guests with severe allergies.");
    expect(within(allergen).getByRole("link", { name: /allergy information/i })).toHaveAttribute("href", ALLERGY_PDF);
  });

  it("shows the key numbers and every booking term, with a contents link to each", () => {
    render(<ReservationsPage />);
    const glance = screen.getByRole("region", { name: "At a glance" });
    expect(within(glance).getAllByRole("listitem")).toHaveLength(AT_A_GLANCE.length);

    const terms = screen.getByRole("region", { name: "Booking terms & conditions" });
    const contents = within(terms).getByRole("navigation", { name: "Booking terms" });
    for (const t of BOOKING_TERMS) {
      expect(within(terms).getByRole("heading", { level: 3, name: t.title })).toBeInTheDocument();
      expect(within(contents).getByRole("link", { name: new RegExp(t.title) })).toHaveAttribute("href", `#${t.id}`);
      expect(document.getElementById(t.id)).not.toBeNull();
      for (const p of t.points) expect(within(terms).getByText(p)).toBeInTheDocument();
    }
  });

  it("keeps the facts from the old bookings page", () => {
    const all = BOOKING_TERMS.flatMap((t) => t.points).join(" ");
    for (const fact of ["no longer BYOB", "up to 6 people", "1 hour 30 minutes", "2 hours", "15 minutes late", "6 hours' notice", "3 to 4 weeks", "£25 a person", "£30 a person", "12.5%", "£25 for each missing guest", "£20 cake fee", "sparklers", "American Express", "refused service"]) {
      expect(all).toContain(fact);
    }
  });

  it("serves the allergy PDF from this site and redirects the old PDF address to it", () => {
    expect(ALLERGY_PDF.startsWith("/")).toBe(true);
    const pdf = readFileSync(join(process.cwd(), "public", ALLERGY_PDF));
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    const redirects = readFileSync(join(process.cwd(), "public/_redirects"), "utf8");
    expect(redirects).toContain(`/s/Guanabana-Dishes.pdf ${ALLERGY_PDF} 301`);
  });

  it("redirects the old /bookings address here", () => {
    const redirects = readFileSync(join(process.cwd(), "public/_redirects"), "utf8");
    expect(redirects).toMatch(/^\/bookings \/reservations 301$/m);
  });
});
