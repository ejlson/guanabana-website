import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ChristmasPage, { metadata } from "@/app/christmas/page";
import { CHRISTMAS } from "@/lib/christmas";
import { GROUP_TERMS, SITE } from "@/lib/site";

const courseSection = (title: string) => document.getElementById(`xmas-${title.toLowerCase()}`)!;

describe("Christmas page", () => {
  it("is titled Christmas with a canonical URL, the price and halal in the description", () => {
    expect(metadata.title).toBe("Christmas");
    expect(metadata.alternates?.canonical).toBe("/christmas");
    expect(String(metadata.description)).toContain(CHRISTMAS.price);
    expect(String(metadata.description)).toMatch(/halal/i);
  });

  it("has a banner, one main with the skip-link id, a footer and one h1", () => {
    render(<ChristmasPage />);
    // Only a top-level <header> is a page banner (HTML-AAM); Testing Library doesn't apply that
    // scoping, so ignore any header nested in a sectioning element.
    const banners = screen.getAllByRole("banner").filter((h) => !h.closest("main, article, aside, nav, section"));
    expect(banners).toHaveLength(1);
    expect(banners[0]).toContainElement(screen.getByRole("navigation", { name: "Main" }));
    expect(screen.getAllByRole("contentinfo")).toHaveLength(1);
    const mains = screen.getAllByRole("main");
    expect(mains).toHaveLength(1);
    expect(mains[0]).toHaveAttribute("id", "main");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 }).textContent?.replace(/\s+/g, " ").trim()).toBe(CHRISTMAS.title);
  });

  it("marks Christmas as the current page and only Christmas", () => {
    render(<ChristmasPage />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "Christmas" })).toHaveAttribute("aria-current", "page");
    expect(nav.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
  });

  it("links every Book a table to OpenTable", () => {
    render(<ChristmasPage />);
    const links = screen.getAllByRole("link", { name: "Book a table" });
    // Header, gift tag and How to book at least.
    expect(links.length).toBeGreaterThanOrEqual(3);
    for (const l of links) expect(l).toHaveAttribute("href", SITE.bookingUrl);
  });

  it("shows the price and the welcome drink", () => {
    render(<ChristmasPage />);
    const main = screen.getByRole("main");
    expect(main).toHaveTextContent(`${CHRISTMAS.price} a head`);
    expect(main).toHaveTextContent("welcome drink included");
  });

  it("lists every course as an h3 with its dishes in order", () => {
    render(<ChristmasPage />);
    const titles = within(screen.getByRole("region", { name: "The set menu" }))
      .getAllByRole("heading", { level: 3 })
      .map((h) => h.textContent);
    expect(titles).toEqual(CHRISTMAS.courses.map((c) => c.title));
    for (const c of CHRISTMAS.courses) {
      const el = courseSection(c.title);
      expect(el, c.title).not.toBeNull();
      expect(within(el).getByRole("heading", { level: 3 })).toHaveTextContent(c.title);
      const names = [...el.querySelectorAll("li")].map((li) => li.firstElementChild?.firstChild?.textContent);
      expect(names, c.title).toEqual(c.dishes.map((d) => d.name));
      for (const d of c.dishes) if ("description" in d) expect(el).toHaveTextContent(d.description);
    }
  });

  it("shows the roasts intro", () => {
    render(<ChristmasPage />);
    const roasts = CHRISTMAS.courses.find((c) => c.title === "Roasts")!;
    expect("intro" in roasts && roasts.intro).toBeTruthy();
    expect(courseSection("Roasts")).toHaveTextContent("intro" in roasts ? roasts.intro : "");
  });

  it("marks vegan dishes with VE, expanded to Vegan, and nothing else", () => {
    render(<ChristmasPage />);
    const vegan = CHRISTMAS.courses.flatMap((c) => c.dishes.filter((d) => "diet" in d && d.diet === "Vegan").map((d) => d.name));
    expect(vegan.length).toBeGreaterThan(0);
    const abbrs = [...screen.getByRole("region", { name: "The set menu" }).querySelectorAll("abbr")];
    expect(abbrs).toHaveLength(vegan.length);
    abbrs.forEach((a, i) => {
      expect(a.textContent).toBe("VE");
      expect(a).toHaveAttribute("title", "Vegan");
      expect(a.closest("li")?.firstElementChild?.firstChild?.textContent).toBe(vegan[i]);
    });
  });

  it("links Unwrap the menu to the set menu", () => {
    render(<ChristmasPage />);
    expect(screen.getByRole("link", { name: "Unwrap the menu" })).toHaveAttribute("href", "#set-menu");
    expect(document.getElementById("set-menu")).not.toBeNull();
  });

  it("gives an email and a phone number to book", () => {
    render(<ChristmasPage />);
    const book = screen.getByRole("region", { name: "How to book" });
    expect(within(book).getByRole("link", { name: SITE.email.bookings })).toHaveAttribute("href", `mailto:${SITE.email.bookings}`);
    expect(within(book).getByRole("link", { name: "Email us" })).toHaveAttribute("href", `mailto:${SITE.email.bookings}`);
    expect(within(book).getByRole("link", { name: SITE.phone.display })).toHaveAttribute("href", `tel:${SITE.phone.tel}`);
  });

  it("lists every group term", () => {
    render(<ChristmasPage />);
    const items = [...screen.getByRole("heading", { name: "Good to know" }).parentElement!.querySelectorAll("li")].map((li) => li.textContent);
    expect(items).toEqual([...GROUP_TERMS]);
  });

  it("prints the halal, allergy and menu-may-change notes", () => {
    render(<ChristmasPage />);
    const main = screen.getByRole("main");
    for (const n of CHRISTMAS.notes.filter((n) => !n.startsWith("Pre-order"))) expect(main).toHaveTextContent(n);
    expect(main).toHaveTextContent("All food is halal.");
    expect(main).toHaveTextContent(/allerg/i);
    expect(main).toHaveTextContent("The menu may change at short notice.");
  });

  it("has no duplicate ids", () => {
    const { container } = render(<ChristmasPage />);
    const ids = [...container.querySelectorAll("[id]")].map((e) => e.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it("hides the bow and decorative images from assistive tech, and their files exist", () => {
    const { container } = render(<ChristmasPage />);
    const svgs = [...screen.getByRole("main").querySelectorAll("svg")];
    expect(svgs.length).toBeGreaterThan(0);
    for (const svg of svgs) expect(svg.getAttribute("aria-hidden") === "true" || svg.closest('[aria-hidden="true"]')).toBeTruthy();

    const deco = [...container.querySelectorAll<HTMLImageElement>('img[src^="/brand/"]')].filter((i) => !i.closest("header, footer"));
    expect(deco.map((i) => i.getAttribute("src"))).toContain("/brand/guanabana-g-boxed-cream.svg");
    for (const img of deco) {
      expect(img).toHaveAttribute("alt", "");
      expect(img).toHaveAttribute("aria-hidden", "true");
    }
    const srcs = new Set([...container.querySelectorAll("img")].map((i) => i.getAttribute("src")!));
    for (const src of srcs) expect(existsSync(join(process.cwd(), "public", src)), src).toBe(true);
  });

  it("references brand assets in its CSS that exist in public/", () => {
    const urls = ["components/ChristmasPage.module.css", "components/MenuPage.module.css"].flatMap((f) =>
      [...readFileSync(join(process.cwd(), f), "utf8").matchAll(/url\("?(\/[^")]+)"?\)/g)].map((m) => m[1]),
    );
    expect(urls).toContain("/brand/palm-fronds-salmon.svg");
    expect(urls).toContain("/brand/vine-border-strip.svg");
    for (const u of urls) expect(existsSync(join(process.cwd(), "public", u)), u).toBe(true);
    for (const f of ["palm-fronds-salmon.svg", "guanabana-g-boxed-cream.svg", "vine-border-strip.svg"])
      expect(existsSync(join(process.cwd(), "public/brand", f)), f).toBe(true);
  });
});
