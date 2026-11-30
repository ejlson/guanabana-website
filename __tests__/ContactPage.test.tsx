import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ContactPage, { metadata } from "@/app/contact/page";
import { partyMailto } from "@/components/PartyForm";
import { SITE } from "@/lib/site";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Contact page", () => {
  it("is titled Contact us with a canonical URL", () => {
    expect(metadata.title).toBe("Contact us");
    expect(metadata.alternates?.canonical).toBe("/contact");
    expect(String(metadata.description)).toContain(SITE.address.postcode);
  });

  it("has a banner, one main with the skip-link id, a footer and one h1", () => {
    render(<ContactPage />);
    expect(screen.getAllByRole("banner")).toHaveLength(1);
    expect(screen.getAllByRole("contentinfo")).toHaveLength(1);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Get in touch");
  });

  it("marks Contact us as the current page in the header", () => {
    render(<ContactPage />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "Contact us" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).queryByRole("link", { name: "Visit" })).toBeNull();
  });

  it("lists the ways to reach us", () => {
    render(<ContactPage />);
    const ways = screen.getByRole("region", { name: "Ways to reach us" });
    expect(within(ways).getByRole("link", { name: "Book a table on OpenTable" })).toHaveAttribute("href", SITE.bookingUrl);
    expect(within(ways).getByRole("link", { name: SITE.phone.display })).toHaveAttribute("href", `tel:${SITE.phone.tel}`);
    expect(within(ways).getByRole("link", { name: SITE.email.bookings })).toHaveAttribute("href", `mailto:${SITE.email.bookings}`);
    expect(within(ways).getByRole("link", { name: SITE.email.info })).toHaveAttribute("href", `mailto:${SITE.email.info}`);
    expect(within(ways).getByRole("link", { name: SITE.instagram.handle })).toHaveAttribute("href", SITE.instagram.url);
  });

  it("gives the address, directions and stations", () => {
    render(<ContactPage />);
    const find = screen.getByRole("region", { name: "Find us" });
    expect(find).toHaveTextContent("85 Kentish Town Road");
    expect(find).toHaveTextContent(SITE.address.postcode);
    expect(within(find).getByRole("link", { name: /get directions/i })).toHaveAttribute("href", SITE.mapsUrl);
    for (const st of SITE.stations) expect(within(find).getByText(st)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /open in google maps/i })).toHaveAttribute("href", SITE.mapsUrl);
  });

  it("shows every day's hours and marks today", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    // Friday 27 November 2026, 19:00 in London (GMT).
    vi.setSystemTime(new Date("2026-11-27T19:00:00Z"));
    render(<ContactPage />);
    await act(async () => {});
    const hours = screen.getByRole("region", { name: "Opening hours" });
    expect(hours.querySelectorAll("dt")).toHaveLength(7);
    const today = hours.querySelectorAll("[data-today]");
    expect(today).toHaveLength(1);
    expect(today[0]).toHaveTextContent(/Friday\s*Today/);
    expect(today[0]).toHaveTextContent("17:00 – 22:00");
  });
});

describe("Party form", () => {
  it("has labelled fields, with name and email required", () => {
    render(<ContactPage />);
    expect(screen.getByLabelText("Your name")).toBeRequired();
    expect(screen.getByLabelText("Email")).toBeRequired();
    for (const l of ["Date", "How many guests", "Anything we should know"]) {
      expect(screen.getByLabelText(l)).not.toBeRequired();
    }
  });

  it("writes the enquiry out as an email to the bookings address", () => {
    const url = partyMailto({ name: "Ana", email: "ana@example.com", date: "Sat 13 Dec", guests: "14", notes: "Birthday" });
    expect(url.startsWith(`mailto:${SITE.email.bookings}?`)).toBe(true);
    const q = new URLSearchParams(url.split("?")[1]);
    expect(q.get("subject")).toBe("Party enquiry · Sat 13 Dec · 14 guests");
    expect(q.get("body")).toContain("Name: Ana");
    expect(q.get("body")).toContain("Guests: 14");
    expect(q.get("body")).toContain("Birthday");
  });

  it("opens the email on send and says what happened", () => {
    const loc = { href: "" };
    vi.stubGlobal("location", loc);
    render(<ContactPage />);
    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Ana" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ana@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Send enquiry" }));
    expect(loc.href).toMatch(/^mailto:/);
    expect(screen.getByRole("status")).toHaveTextContent(/email app should open/i);
  });
});
