import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import GalleryPage, { metadata } from "@/app/gallery/page";
import { CHAPTERS, TITLE_LEAVES, photo, type Tile } from "@/components/GalleryChapters";
import { GalleryStamp } from "@/components/GalleryStamp";
import { GALLERY } from "@/lib/gallery";
import { SITE } from "@/lib/site";

const publicFile = (src: string) => join(process.cwd(), "public", src);
const photoTiles = (tiles: Tile[]) => tiles.flatMap((t) => (t.kind === "photo" ? [t.photo] : []));
const ALL_PHOTOS = CHAPTERS.flatMap((c) => photoTiles(c.tiles));
const css = readFileSync(join(process.cwd(), "components/GalleryPage.module.css"), "utf8");

/** Innermost CSS rules (selector list and declarations), comments stripped. */
function cssRules(source: string) {
  const bare = source.replace(/\/\*[\s\S]*?\*\//g, "");
  return Array.from(bare.matchAll(/([^{}]+)\{([^{}]*)\}/g), (m) => ({
    selectors: m[1].split(",").map((x) => x.trim().replace(/\s+/g, " ")),
    body: m[2],
  }));
}
const REDUCED_AT = "@media (prefers-reduced-motion: reduce)";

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

  it("has the three chapters in order, each a section labelled by its heading", () => {
    render(<GalleryPage />);
    const main = screen.getByRole("main");
    expect(within(main).getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "The food",
      "The drinks",
      "The room",
    ]);
    CHAPTERS.forEach((c, i) => {
      const section = screen.getByRole("region", { name: c.title });
      expect(section).toHaveAttribute("aria-labelledby", `h-${c.id}`);
      expect(within(section).getByText(`Chapter ${i + 1}`)).toBeInTheDocument();
      expect(within(section).getByText(c.text)).toBeInTheDocument();
    });
  });

  it("puts each chapter's photos in its own section, in order, with alt text and size", () => {
    render(<GalleryPage />);
    for (const c of CHAPTERS) {
      const section = screen.getByRole("region", { name: c.title });
      const imgs = within(section).getAllByRole("img");
      expect(imgs.map((i) => i.getAttribute("src"))).toEqual(photoTiles(c.tiles).map((p) => p.src));
      photoTiles(c.tiles).forEach((p, i) => {
        expect(imgs[i]).toHaveAccessibleName(p.alt);
        expect(imgs[i]).toHaveAttribute("width", String(p.width));
        expect(imgs[i]).toHaveAttribute("height", String(p.height));
      });
    }
  });

  it("shows every photo once", () => {
    expect(ALL_PHOTOS.length).toBeGreaterThan(0);
    expect(new Set(ALL_PHOTOS.map((p) => p.src)).size).toBe(ALL_PHOTOS.length);
  });

  it("loads the first chapter's big photo first and lazy-loads the rest", () => {
    render(<GalleryPage />);
    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>("main img[src^='/gallery/']"));
    expect(imgs).toHaveLength(ALL_PHOTOS.length);
    const first = screen.getByRole("img", { name: photoTiles(CHAPTERS[0].tiles)[0].alt });
    expect(first).not.toHaveAttribute("loading");
    expect(first).toHaveAttribute("fetchpriority", "high");
    for (const img of imgs.filter((i) => i !== first)) {
      expect(img).toHaveAttribute("loading", "lazy");
      expect(img).not.toHaveAttribute("fetchpriority");
    }
  });

  it("keeps decoration out of the accessibility tree", () => {
    render(<GalleryPage />);
    const main = screen.getByRole("main");
    // Only the photos are images to assistive tech; leaves, seals, the print and the stamp's drawing are hidden.
    expect(within(main).getAllByRole("img")).toHaveLength(ALL_PHOTOS.length);
    for (const img of main.querySelectorAll("img[src^='/brand/']")) {
      expect(img).toHaveAttribute("alt", "");
      expect(img.closest("[aria-hidden='true']")).not.toBeNull();
    }
    expect(main.querySelector("svg")!.closest("[aria-hidden='true']")).not.toBeNull();
  });

  it("hides every drawing in main, and keeps the stamp's SVG out of the tab order", () => {
    render(<GalleryPage />);
    const svgs = screen.getByRole("main").querySelectorAll("svg");
    expect(svgs.length).toBeGreaterThan(0);
    for (const svg of svgs) {
      expect(svg.closest("[aria-hidden='true']")).not.toBeNull();
      expect(svg).toHaveAttribute("focusable", "false");
    }
    // The ring's words are drawing, not the link's name.
    const stamp = within(screen.getByRole("region", { name: "The food" })).getByRole("link", { name: "Book a table" });
    expect(stamp).toHaveTextContent(/KENTISH TOWN/);
    expect(stamp).toHaveAccessibleName("Book a table");
  });

  it("hides every leaf sprig, beside the title and in each chapter's words", () => {
    render(<GalleryPage />);
    const leaves = screen.getByRole("main").querySelectorAll("img[src^='/brand/leaf-']");
    const expected = TITLE_LEAVES.length + CHAPTERS.flatMap((c) => c.tiles.flatMap((t) => (t.kind === "words" ? t.leaves : []))).length;
    expect(leaves).toHaveLength(expected);
    for (const leaf of leaves) {
      expect(leaf).toHaveAttribute("alt", "");
      expect(leaf.closest("[aria-hidden='true']")).not.toBeNull();
    }
  });

  it("links the booking stamp and the closing button to the booking page", () => {
    render(<GalleryPage />);
    const main = screen.getByRole("main");
    const book = within(main).getAllByRole("link", { name: "Book a table" });
    expect(book).toHaveLength(2);
    for (const a of book) expect(a).toHaveAttribute("href", SITE.bookingUrl);
  });

  it("puts the stamp in the food chapter and the closing button in the room chapter", () => {
    render(<GalleryPage />);
    const inRegion = (name: string) =>
      within(screen.getByRole("region", { name })).queryAllByRole("link", { name: "Book a table" });
    expect(inRegion("The food")).toHaveLength(1);
    expect(inRegion("The drinks")).toHaveLength(0);
    expect(inRegion("The room")).toHaveLength(1);
    expect(inRegion("The food")[0].querySelector("textPath")).not.toBeNull();
    expect(inRegion("The room")[0].querySelector("textPath")).toBeNull();
  });

  it("gives the stamp's ring a path id that its words point at", () => {
    render(<GalleryPage />);
    const textPath = document.querySelector("main textPath")!;
    const id = textPath.getAttribute("href")!.slice(1);
    expect(document.getElementById(id)?.tagName.toLowerCase()).toBe("path");
    expect(document.querySelectorAll(`[id="${id}"]`)).toHaveLength(1);
  });

  it("gives each stamp its own ring, and every id on the page is unique", () => {
    render(<GalleryPage />);
    const textPaths = document.querySelectorAll("main textPath");
    expect(textPaths).toHaveLength(CHAPTERS.flatMap((c) => c.tiles.filter((t) => t.kind === "stamp")).length);
    const ids = Array.from(document.querySelectorAll("[id]"), (el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("keeps two stamps on one page apart when given different ring ids", () => {
    render(
      <>
        <GalleryStamp href="/a" ringId="ring-one" />
        <GalleryStamp href="/b" ringId="ring-two" />
      </>,
    );
    expect(Array.from(document.querySelectorAll("textPath"), (t) => t.getAttribute("href"))).toEqual([
      "#ring-one",
      "#ring-two",
    ]);
    expect(document.getElementById("ring-one")?.tagName.toLowerCase()).toBe("path");
    expect(document.getElementById("ring-two")?.tagName.toLowerCase()).toBe("path");
    expect(screen.getAllByRole("link", { name: "Book a table" }).map((a) => a.getAttribute("href"))).toEqual(["/a", "/b"]);
  });

  it("links the Instagram tile to Instagram", () => {
    render(<GalleryPage />);
    const drinks = screen.getByRole("region", { name: "The drinks" });
    expect(within(drinks).getByText("More pours on Instagram")).toBeInTheDocument();
    expect(within(drinks).getByRole("link", { name: SITE.instagram.handle })).toHaveAttribute("href", SITE.instagram.url);
  });

  it("splits the chapters with two hidden vine-and-seal dividers", () => {
    render(<GalleryPage />);
    const seals = screen.getByRole("main").querySelectorAll("img[src='/brand/guanabana-g-boxed-cream.svg']");
    // Two dividers plus the drinks seal tile.
    expect(seals).toHaveLength(3);
    for (const s of seals) expect(s.closest("[aria-hidden='true']")).not.toBeNull();
  });

  it("uses only images that exist in public/, including those the CSS names", () => {
    render(<GalleryPage />);
    for (const img of document.querySelectorAll("main img")) {
      const src = img.getAttribute("src")!;
      expect(existsSync(publicFile(src)), src).toBe(true);
    }
    for (const leaf of [...TITLE_LEAVES, ...CHAPTERS.flatMap((c) => c.tiles.flatMap((t) => (t.kind === "words" ? t.leaves : [])))]) {
      expect(existsSync(publicFile(`/brand/leaf-${leaf[0]}.svg`)), leaf[0]).toBe(true);
    }
    const urls = Array.from(css.matchAll(/url\("?([^")]+)"?\)/g), (m) => m[1]);
    expect(urls.length).toBeGreaterThan(0);
    for (const u of urls) expect(existsSync(publicFile(u)), u).toBe(true);
  });

  it("places every tile in the grid: each area has a rule in the CSS, and none repeats", () => {
    const areas = CHAPTERS.flatMap((c) => c.tiles.map((t) => t.area));
    expect(new Set(areas).size).toBe(areas.length);
    for (const a of areas) expect(css, a).toMatch(new RegExp(`\\.${a}\\s*\\{\\s*grid-column`));
  });

  it("has each chapter open with its one words tile, and starts the food chapter on a photo", () => {
    for (const c of CHAPTERS) {
      expect(c.tiles[0].kind, c.id).toBe("words");
      expect(c.tiles.filter((t) => t.kind === "words"), c.id).toHaveLength(1);
    }
    // The page marks tile 1 of chapter 1 as the photo to load first.
    expect(CHAPTERS[0].tiles[1].kind).toBe("photo");
    expect(new Set(CHAPTERS.map((c) => c.id)).size).toBe(CHAPTERS.length);
  });

  it("stops every animation and shortens every transition under reduced motion", () => {
    const at = css.indexOf(REDUCED_AT);
    expect(at).toBeGreaterThan(-1);
    const outside = cssRules(css.slice(0, at));
    const reduced = cssRules(css.slice(at + REDUCED_AT.length));
    const reducedWith = (decl: RegExp) => new Set(reduced.filter((r) => decl.test(r.body)).flatMap((r) => r.selectors));

    const stopped = reducedWith(/animation:\s*none/);
    const animated = outside.filter((r) => /animation(-name)?:/.test(r.body)).flatMap((r) => r.selectors);
    expect(animated.length).toBeGreaterThan(0);
    for (const sel of animated) expect(stopped, sel).toContain(sel);

    const quick = reducedWith(/transition-duration:\s*(0s?|1ms)\b/);
    const transitioned = outside.filter((r) => /transition:/.test(r.body)).flatMap((r) => r.selectors);
    expect(transitioned.length).toBeGreaterThan(0);
    for (const sel of transitioned) expect(quick, sel).toContain(sel);
  });

  it("ships no client JavaScript: none of its files is a client component", () => {
    for (const f of ["app/gallery/page.tsx", "components/GalleryChapters.ts", "components/GalleryStamp.tsx"]) {
      const src = readFileSync(join(process.cwd(), f), "utf8");
      expect(src, f).not.toMatch(/^\s*["']use client["']/m);
      expect(src, f).not.toMatch(/\buse(State|Effect|LayoutEffect|Ref)\b|\bon[A-Z]\w*=/);
    }
  });
});

describe("photo()", () => {
  it("finds a gallery photo by file name", () => {
    expect(photo("mocktail")).toBe(GALLERY.find((p) => p.src === "/gallery/mocktail.webp"));
  });

  it("throws for anything but a bare file name in the gallery", () => {
    for (const bad of ["no-such-photo", "mocktail.webp", "/gallery/mocktail.webp", ""]) {
      expect(() => photo(bad), bad).toThrow();
    }
  });
});
