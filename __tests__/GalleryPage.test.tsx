import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import GalleryPage, { metadata } from "@/app/gallery/page";
import { CHAPTERS, CTA_LEFT, CTA_PHONE, CTA_RIGHT, TITLE_LEAVES, photo } from "@/components/GalleryChapters";
import { GALLERY } from "@/lib/gallery";
import { SITE } from "@/lib/site";

const publicFile = (src: string) => join(process.cwd(), "public", src);

describe("Gallery page", () => {
  it("is titled Gallery with a canonical URL", () => {
    expect(metadata.title).toBe("Gallery");
    expect(metadata.alternates?.canonical).toBe("/gallery");
    expect(String(metadata.description)).toMatch(/Kentish Town/);
  });

  it("has a banner, one main with the skip-link id, a footer and one h1", () => {
    render(<GalleryPage />);
    expect(screen.getAllByRole("banner")).toHaveLength(1);
    expect(screen.getAllByRole("contentinfo")).toHaveLength(1);
    const mains = screen.getAllByRole("main");
    expect(mains).toHaveLength(1);
    expect(mains[0]).toHaveAttribute("id", "main");
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Gallery");
  });

  it("marks Gallery as the current page in the main nav", () => {
    render(<GalleryPage />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "Gallery" })).toHaveAttribute("aria-current", "page");
  });

  it("has the three chapters in order, each a labelled section", () => {
    render(<GalleryPage />);
    const h2s = within(screen.getByRole("main")).getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(h2s).toEqual(["The food", "The drinks", "The room"]);
    for (const c of CHAPTERS) {
      const section = screen.getByRole("region", { name: c.title });
      expect(within(section).getByText(c.text)).toBeInTheDocument();
    }
  });

  it("gives each chapter a Chapter N kicker above its heading, and its own photos", () => {
    render(<GalleryPage />);
    CHAPTERS.forEach((c, i) => {
      const section = screen.getByRole("region", { name: c.title });
      const kicker = within(section).getByText(`Chapter ${i + 1}`);
      const h2 = within(section).getByRole("heading", { level: 2, name: c.title });
      expect(kicker.compareDocumentPosition(h2) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(h2).toHaveAttribute("id", `h-${c.id}`);
      expect(section).toHaveAttribute("aria-labelledby", `h-${c.id}`);
      const mine = [c.lead, ...c.tiles.filter((t) => typeof t !== "string")].map((p) => p.src);
      const shown = within(section).getAllByRole("img").map((img) => img.getAttribute("src"));
      expect(shown).toEqual(mine);
    });
  });

  it("flips only the drinks chapter, with its photos before the print and seal", () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(["food", "drinks", "room"]);
    expect(CHAPTERS.filter((c) => c.flip).map((c) => c.id)).toEqual(["drinks"]);
    const drinks = CHAPTERS[1];
    expect(drinks.tiles).toEqual([photo("mocktail"), photo("fresh-juices"), "print", "seal"]);
    for (const c of [CHAPTERS[0], CHAPTERS[2]]) {
      expect(c.tiles).toHaveLength(4);
      expect(c.tiles.every((t) => typeof t !== "string")).toBe(true);
    }

    render(<GalleryPage />);
    const section = screen.getByRole("region", { name: drinks.title });
    // All four tiles are in the DOM; the print and seal ones are hidden from assistive tech.
    const items = Array.from(section.querySelectorAll("li"));
    expect(items).toHaveLength(4);
    expect(within(items[0]).getByRole("img")).toHaveAttribute("src", "/gallery/mocktail.webp");
    expect(within(items[1]).getByRole("img")).toHaveAttribute("src", "/gallery/fresh-juices.webp");
    // The print and seal tiles are decoration only.
    for (const item of items.slice(2)) {
      expect(within(item).queryByRole("img")).toBeNull();
      expect(item).toHaveAttribute("aria-hidden", "true");
    }
    expect(items[3].querySelector("img")).toHaveAttribute("src", "/brand/guanabana-g-boxed-cream.svg");
  });

  it("splits the chapters with two hidden seal dividers", () => {
    render(<GalleryPage />);
    const seals = document.querySelectorAll("main img[src='/brand/guanabana-g-boxed-cream.svg']");
    // Two dividers plus the drinks seal tile.
    expect(seals).toHaveLength(3);
    for (const seal of seals) expect(seal.closest("[aria-hidden='true']")).not.toBeNull();
  });

  it("shows every chapter photo with its alt text and size, nothing twice", () => {
    render(<GalleryPage />);
    const photos = CHAPTERS.flatMap((c) => [c.lead, ...c.tiles.filter((t) => typeof t !== "string")]);
    expect(photos).toHaveLength(13);
    expect(new Set(photos.map((p) => p.src)).size).toBe(photos.length);
    for (const p of photos) {
      const img = screen.getByRole("img", { name: p.alt });
      expect(img).toHaveAttribute("src", p.src);
      expect(img).toHaveAttribute("width", String(p.width));
      expect(img).toHaveAttribute("height", String(p.height));
    }
  });

  it("lazy-loads every photo except the first chapter's large one", () => {
    render(<GalleryPage />);
    const first = screen.getByRole("img", { name: CHAPTERS[0].lead.alt });
    expect(first).not.toHaveAttribute("loading");
    const others = Array.from(document.querySelectorAll<HTMLImageElement>("main img[src^='/gallery/']")).filter(
      (img) => img !== first,
    );
    expect(others.length).toBe(12);
    for (const img of others) expect(img).toHaveAttribute("loading", "lazy");
  });

  it("keeps decoration out of the accessibility tree", () => {
    render(<GalleryPage />);
    const main = screen.getByRole("main");
    // Only the photos are images to assistive tech; leaves, seals and prints are hidden.
    expect(within(main).getAllByRole("img")).toHaveLength(13);
    for (const img of main.querySelectorAll("img[src^='/brand/']")) {
      expect(img).toHaveAttribute("alt", "");
      expect(img.closest("[aria-hidden='true']")).not.toBeNull();
    }
  });

  it("links Book a table to the booking page and More on Instagram to Instagram", () => {
    render(<GalleryPage />);
    const main = screen.getByRole("main");
    expect(within(main).getByRole("link", { name: "Book a table" })).toHaveAttribute("href", SITE.bookingUrl);
    expect(within(main).getByRole("link", { name: "More on Instagram" })).toHaveAttribute("href", SITE.instagram.url);
  });

  it("uses only images that exist in public/", () => {
    render(<GalleryPage />);
    const srcs = Array.from(document.querySelectorAll("main img")).map((i) => i.getAttribute("src")!);
    for (const src of srcs) expect(existsSync(publicFile(src)), src).toBe(true);
    for (const leaf of [...TITLE_LEAVES, ...CTA_LEFT, ...CTA_RIGHT, ...CTA_PHONE, ...CHAPTERS.flatMap((c) => c.leaves)]) {
      expect(existsSync(publicFile(`/brand/leaf-${leaf[0]}.svg`)), leaf[0]).toBe(true);
    }
    for (const f of ["palm-fronds-salmon.svg", "vine-border-strip.svg", "guanabana-g-boxed-cream.svg"]) {
      expect(existsSync(publicFile(`/brand/${f}`)), f).toBe(true);
    }
    // Every url() in the page's CSS points at a real file too.
    const css = readFileSync(join(process.cwd(), "components/GalleryPage.module.css"), "utf8");
    const urls = Array.from(css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g), (m) => m[1]);
    expect(urls.length).toBeGreaterThan(0);
    for (const u of urls) expect(existsSync(publicFile(u)), u).toBe(true);
  });
});

describe("photo()", () => {
  it("finds a gallery photo by file name", () => {
    expect(photo("mocktail")).toBe(GALLERY.find((p) => p.src === "/gallery/mocktail.webp"));
  });

  it("throws for a file that is not in the gallery", () => {
    expect(() => photo("no-such-photo")).toThrow(/no-such-photo/);
  });

  it("wants the bare file name, not the path or extension", () => {
    expect(() => photo("mocktail.webp")).toThrow();
    expect(() => photo("/gallery/mocktail.webp")).toThrow();
    expect(() => photo("")).toThrow();
  });
});

describe("Gallery page review fixes", () => {
  it("hides the decorative drinks tiles whole, so the list reads as two photos", () => {
    render(<GalleryPage />);
    const items = screen.getByRole("region", { name: "The drinks" }).querySelectorAll("li");
    expect(Array.from(items).map((li) => li.getAttribute("aria-hidden"))).toEqual([null, null, "true", "true"]);
    expect(within(screen.getByRole("region", { name: "The drinks" })).getAllByRole("listitem")).toHaveLength(2);
  });

  it("gives the first large photo high fetch priority", () => {
    render(<GalleryPage />);
    expect(screen.getByRole("img", { name: CHAPTERS[0].lead.alt })).toHaveAttribute("fetchpriority", "high");
  });
});
