import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HERO_NAV_LEFT, HERO_NAV_RIGHT } from "@/components/Hero";
import { SiteHeader } from "@/components/SiteHeader";
import { NAV_LEFT, NAV_RIGHT, SITE } from "@/lib/site";

describe("SiteHeader", () => {
  it("lists every nav link inside the Main navigation", () => {
    render(<SiteHeader />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    for (const l of [...NAV_LEFT, ...NAV_RIGHT]) {
      expect(within(nav).getByRole("link", { name: l.label })).toHaveAttribute("href", l.href);
    }
    expect(within(nav).getByRole("link", { name: "Guanabana home" })).toHaveAttribute("href", "/");
  });

  it("renders a single banner landmark that contains the Main navigation", () => {
    render(<SiteHeader />);
    const banner = screen.getByRole("banner");
    expect(screen.getAllByRole("banner")).toHaveLength(1);
    expect(banner.tagName).toBe("HEADER");
    expect(banner).toContainElement(screen.getByRole("navigation", { name: "Main" }));
    expect(banner).not.toHaveAttribute("data-hidden");
  });

  it("uses the boxed outline wordmark with an empty alt, sized to its viewBox", () => {
    render(<SiteHeader />);
    const img = screen.getByRole("link", { name: "Guanabana home" }).querySelector("img");
    expect(img).toHaveAttribute("src", "/brand/guanabana-wordmark-boxed-outline.svg");
    expect(img).toHaveAttribute("alt", "");
    expect(img).toHaveAttribute("width", "346");
    expect(img).toHaveAttribute("height", "71");
    expect(existsSync(join(process.cwd(), "public/brand/guanabana-wordmark-boxed-outline.svg"))).toBe(true);
  });

  it("matches the wordmark's width/height to the SVG viewBox and keeps the link image-only", () => {
    render(<SiteHeader />);
    const home = screen.getByRole("link", { name: "Guanabana home" });
    expect(home.querySelectorAll("img")).toHaveLength(1);
    expect(home.textContent?.trim()).toBe("");
    const img = home.querySelector("img")!;
    const svg = readFileSync(join(process.cwd(), "public", img.getAttribute("src")!), "utf8");
    const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1].split(/\s+/).map(Number);
    expect(viewBox).toHaveLength(4);
    const [, , vw, vh] = viewBox!;
    expect(Math.abs(Number(img.getAttribute("width")) - vw)).toBeLessThan(1);
    expect(Math.abs(Number(img.getAttribute("height")) - vh)).toBeLessThan(1);
    expect(screen.getAllByRole("link", { name: "Guanabana home" })).toHaveLength(1);
  });

  it("marks only the current page's link with aria-current", () => {
    render(<SiteHeader current="/menu" />);
    expect(screen.getByRole("link", { name: "Menu" })).toHaveAttribute("aria-current", "page");
    for (const l of [...NAV_LEFT, ...NAV_RIGHT].filter((l) => l.href !== "/menu")) {
      expect(screen.getByRole("link", { name: l.label })).not.toHaveAttribute("aria-current");
    }
  });

  it("marks no link when there is no current page", () => {
    const { container } = render(<SiteHeader />);
    expect(container.querySelector("[aria-current]")).toBeNull();
  });

  it("sends Book a table to OpenTable and reads its label once", () => {
    render(<SiteHeader />);
    expect(screen.getByRole("link", { name: "Book a table" })).toHaveAttribute("href", SITE.bookingUrl);
  });

  it("keeps the Hero nav in step with the shared nav", () => {
    expect(HERO_NAV_LEFT).toBe(NAV_LEFT);
    expect(HERO_NAV_RIGHT).toBe(NAV_RIGHT);
  });
});
