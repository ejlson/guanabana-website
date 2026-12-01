import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HERO_NAV_LEFT, HERO_NAV_RIGHT, Hero } from "@/components/Hero";
import { HERO_PLANTS } from "@/lib/heroPlants";
import { SITE } from "@/lib/site";

/** Drop links that live in the phone dock (the root holding the "Open menu" toggle). */
function withoutDock(els: HTMLElement[]) {
  const toggle = screen.getByRole("button", { name: "Open menu" });
  const dock = [...document.body.firstElementChild!.children].find((el) => el.contains(toggle))!;
  return els.filter((el) => !dock.contains(el));
}

describe("Hero", () => {
  it("has one heading and the tagline", () => {
    render(<Hero />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { name: /island comfort food/i })).toBeInTheDocument();
    expect(screen.getByText(/smoked over oak on Kentish Town Road since 2007/i)).toBeInTheDocument();
  });

  it("sends both booking buttons to OpenTable", () => {
    render(<Hero />);
    const all = screen.getAllByRole("link", { name: /book a table/i });
    // Header and hero CTA, plus the phone dock's plain link outside both.
    expect(all).toHaveLength(3);
    for (const link of all) expect(link).toHaveAttribute("href", SITE.bookingUrl);
    const book = withoutDock(all);
    expect(book).toHaveLength(2);
    expect(screen.getByRole("banner")).toContainElement(book[0]);
    expect(screen.getByRole("main")).toContainElement(book[1]);
  });

  it("reads each button label once, not twice", () => {
    render(<Hero />);
    expect(screen.getByRole("link", { name: "See the menu" })).toHaveAttribute("href", "/menu");
  });

  it("labels the navigation and the home link", () => {
    render(<Hero />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    for (const label of ["Menu", "Christmas", "Blog", "Gallery", "Contact us"]) {
      expect(within(nav).getByRole("link", { name: label })).toBeInTheDocument();
    }
    expect(within(nav).getByRole("link", { name: "Guanabana home" })).toHaveAttribute("href", "/");
  });

  it("keeps the painted plants out of the accessibility tree", () => {
    render(<Hero />);
    const stage = screen.getByTestId("hero-stage");
    expect(stage).toHaveAttribute("aria-hidden", "true");
    const imgs = stage.querySelectorAll("img");
    expect(imgs).toHaveLength(HERO_PLANTS.length);
    imgs.forEach((img) => expect(img).toHaveAttribute("alt", ""));
  });

  it("gives the background photo real alt text", () => {
    render(<Hero />);
    expect(screen.getByRole("img", { name: /steak searing over open flames/i })).toBeInTheDocument();
  });

  it("names the hero section after its heading", () => {
    render(<Hero />);
    expect(screen.getByRole("region", { name: "Island comfort food" })).toBeInTheDocument();
  });

  it("states the year the restaurant opened from SITE", () => {
    render(<Hero />);
    expect(screen.getByText(new RegExp(`since ${SITE.since}$`))).toBeInTheDocument();
  });

  it("reads the booking label once and hides the rolled copy", () => {
    render(<Hero />);
    // The dock's booking link is plain text with no rolled copy; the two rolled buttons are checked here.
    const book = withoutDock(screen.getAllByRole("link", { name: "Book a table" }));
    expect(book).toHaveLength(2);
    for (const link of [...book, screen.getByRole("link", { name: "See the menu" })]) {
      const hidden = link.querySelectorAll('[aria-hidden="true"]');
      const copies = [...hidden].filter((el) => el.tagName === "SPAN");
      expect(copies, link.textContent ?? "").toHaveLength(1);
      // the seed icon is decorative too
      link.querySelectorAll("svg").forEach((svg) => expect(svg).toHaveAttribute("aria-hidden", "true"));
    }
  });

  it("points each nav link at its page, in order either side of the wordmark", () => {
    render(<Hero />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    const expected = [...HERO_NAV_LEFT, { href: "/", label: "Guanabana home" }, ...HERO_NAV_RIGHT];
    for (const { href, label } of expected) {
      expect(within(nav).getByRole("link", { name: label })).toHaveAttribute("href", href);
    }
    const links = within(nav).getAllByRole("link");
    const names = links.slice(0, -1).map((a) => a.getAttribute("aria-label") ?? a.textContent?.trim());
    expect(names).toEqual(["Menu", "Christmas", "Blog", "Reservations", "Guanabana home", "Gallery", "Contact us"]);
    expect(links.at(-1)).toHaveAccessibleName("Book a table");
  });

  it("gives the wordmark an empty alt so the link name comes from aria-label", () => {
    render(<Hero />);
    const home = screen.getByRole("link", { name: "Guanabana home" });
    const img = home.querySelector("img");
    expect(img).toHaveAttribute("alt", "");
    expect(img).toHaveAttribute("width");
    expect(img).toHaveAttribute("height");
  });

  it("uses the cream outline wordmark (no fill), sized to its viewBox", () => {
    render(<Hero />);
    const img = screen.getByRole("link", { name: "Guanabana home" }).querySelector("img");
    expect(img).toHaveAttribute("src", "/brand/guanabana-wordmark-boxed-outline-cream.svg");
    expect(img).toHaveAttribute("width", "346");
    expect(img).toHaveAttribute("height", "71");
    expect(existsSync(join(process.cwd(), "public/brand/guanabana-wordmark-boxed-outline-cream.svg"))).toBe(true);
  });

  it("matches the wordmark's width/height to the SVG viewBox and keeps the link image-only", () => {
    render(<Hero />);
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

  it("positions each plant on the stage with percentage left/top/width and its z-index", () => {
    render(<Hero />);
    const boxes = [...screen.getByTestId("hero-stage").children] as HTMLElement[];
    expect(boxes).toHaveLength(HERO_PLANTS.length);
    boxes.forEach((box, i) => {
      const p = HERO_PLANTS[i];
      expect(box.style.left, p.src).toBe(`${p.left}%`);
      expect(box.style.top, p.src).toBe(`${p.top}%`);
      expect(box.style.width, p.src).toBe(`${p.size}%`);
      expect(box.style.zIndex, p.src).toBe(String(p.z));
      expect(box.querySelector("img"), p.src).toHaveAttribute("src", p.src);
    });
  });

  it("gives every image intrinsic width and height so layout does not shift", () => {
    render(<Hero />);
    const imgs = document.querySelectorAll("img");
    expect(imgs.length).toBeGreaterThan(HERO_PLANTS.length);
    imgs.forEach((img) => {
      const src = img.getAttribute("src") ?? "";
      expect(Number(img.getAttribute("width")), src).toBeGreaterThan(0);
      expect(Number(img.getAttribute("height")), src).toBeGreaterThan(0);
    });
  });

  it("prioritises the background photo and decodes the plants off the main thread", () => {
    render(<Hero />);
    const photo = screen.getByRole("img", { name: /steak searing/i });
    expect(photo).toHaveAttribute("fetchpriority", "high");
    expect(photo).toHaveAttribute("src", "/hero/grill.webp");
    screen
      .getByTestId("hero-stage")
      .querySelectorAll("img")
      .forEach((img) => expect(img).toHaveAttribute("decoding", "async"));
  });
});

describe("Hero landmarks", () => {
  it("keeps the navigation outside main, so the skip link jumps past it", () => {
    render(<Hero />);
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "main");
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(main.contains(nav)).toBe(false);
    expect(screen.getByRole("banner")).toContainElement(nav);
    expect(main).toContainElement(screen.getByRole("heading", { level: 1 }));
  });

  it("renders the header before the hero, outside it, shown on first paint", () => {
    const { container } = render(<Hero />);
    const banner = screen.getByRole("banner");
    expect(screen.getAllByRole("banner")).toHaveLength(1);
    expect(banner.tagName).toBe("HEADER");
    expect(container.firstElementChild).toBe(banner);
    expect(banner.contains(screen.getByRole("main"))).toBe(false);
    // The hero wrapper (holding main) follows the header as a sibling; only the phone
    // dock, which is fixed and must stay outside the transformed header, sits between.
    const main = screen.getByRole("main");
    const siblings = [...container.children];
    const hero = siblings.find((el) => el.contains(main))!;
    expect(hero).toBeDefined();
    expect(siblings.indexOf(hero)).toBeGreaterThan(siblings.indexOf(banner));
    const between = siblings.slice(siblings.indexOf(banner) + 1, siblings.indexOf(hero));
    expect(between).toHaveLength(1);
    expect(between[0]).toContainElement(screen.getByRole("button", { name: "Open menu" }));
    expect(between[0].contains(main)).toBe(false);
    expect(banner).not.toHaveAttribute("data-hidden");
  });
});

describe("HERO_PLANTS", () => {
  it("has the 21 plants exported from the canvas", () => {
    expect(HERO_PLANTS).toHaveLength(21);
  });

  it("uses whole-pixel intrinsic sizes and integer z-indexes", () => {
    for (const p of HERO_PLANTS) {
      expect(Number.isInteger(p.width) && Number.isInteger(p.height), p.src).toBe(true);
      expect(Number.isInteger(p.z) && p.z > 0, p.src).toBe(true);
    }
  });
  it("points every plant at an image that exists in public/", () => {
    for (const p of HERO_PLANTS) {
      expect(existsSync(join(process.cwd(), "public", p.src)), p.src).toBe(true);
    }
  });

  it("places plants on the 1440 x 900 stage with sane numbers", () => {
    for (const p of HERO_PLANTS) {
      expect(p.size, p.src).toBeGreaterThan(0);
      expect(p.size, p.src).toBeLessThanOrEqual(100);
      expect(Number.isFinite(p.left) && Number.isFinite(p.top), p.src).toBe(true);
      expect(p.width > 0 && p.height > 0, p.src).toBe(true);
    }
  });
});
