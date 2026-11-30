import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import NotFound, { metadata } from "@/app/not-found";
import { SITE } from "@/lib/site";

describe("404 page", () => {
  it("has a single h1 inside the skip-link target", () => {
    render(<NotFound />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { name: /still on the stove/i })).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
  });

  it("links home and to OpenTable", () => {
    render(<NotFound />);
    expect(screen.getByRole("link", { name: "Go to the home page" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Book a table" })).toHaveAttribute("href", SITE.bookingUrl);
  });

  it("offers the phone number as a tel: link", () => {
    render(<NotFound />);
    expect(screen.getByRole("link", { name: SITE.phone.display })).toHaveAttribute("href", `tel:${SITE.phone.tel}`);
  });

  it("asks search engines not to index it", () => {
    expect(metadata.robots).toEqual({ index: false });
    expect(metadata.title).toBe("Page not found");
  });
});
