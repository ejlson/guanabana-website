import { existsSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Plant } from "@/components/Plant";
import { SiteFooter } from "@/components/SiteFooter";
import { FOOTER_PLANTS } from "@/lib/footerPlants";
import { HERO_PLANTS } from "@/lib/heroPlants";
import { hoursRows } from "@/lib/hours";
import { DELIVEROO, NAV_LEFT, NAV_RIGHT, SITE } from "@/lib/site";

describe("SiteFooter", () => {
  it("links the phone number, shows the address and links the group", () => {
    render(<SiteFooter />);
    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByRole("link", { name: SITE.phone.display })).toHaveAttribute("href", `tel:${SITE.phone.tel}`);
    expect(footer).toHaveTextContent(`${SITE.address.street}, ${SITE.address.locality} ${SITE.address.postcode}`);
    expect(within(footer).getByRole("link", { name: SITE.group.name })).toHaveAttribute("href", SITE.group.url);
    expect(footer).toHaveTextContent(`© ${SITE.name} · Part of ${SITE.group.name}`);
  });

  it("shows the cream wordmark as the only named image", () => {
    render(<SiteFooter />);
    const imgs = screen.getAllByRole("img");
    expect(imgs).toHaveLength(1);
    expect(imgs[0]).toHaveAccessibleName("Guanabana");
    expect(imgs[0]).toHaveAttribute("src", "/brand/guanabana-wordmark-cream.svg");
    expect(existsSync(join(process.cwd(), "public", "brand/guanabana-wordmark-cream.svg"))).toBe(true);
    expect(Number(imgs[0].getAttribute("width"))).toBeGreaterThan(0);
    expect(Number(imgs[0].getAttribute("height"))).toBeGreaterThan(0);
  });

  it("sends Book a table to OpenTable and reads its label once", () => {
    render(<SiteFooter />);
    const book = screen.getByRole("link", { name: "Book a table" });
    expect(book).toHaveAttribute("href", SITE.bookPage);
    const copies = [...book.querySelectorAll('[aria-hidden="true"]')].filter((el) => el.tagName === "SPAN");
    expect(copies).toHaveLength(1);
  });

  it("links email and Instagram", () => {
    render(<SiteFooter />);
    expect(screen.getByRole("link", { name: SITE.email.info })).toHaveAttribute("href", `mailto:${SITE.email.info}`);
    expect(screen.getByRole("link", { name: SITE.instagram.handle })).toHaveAttribute("href", SITE.instagram.url);
  });

  it("uses h2s only, so the page keeps a single h1", () => {
    render(<SiteFooter />);
    expect(screen.queryAllByRole("heading", { level: 1 })).toHaveLength(0);
    const h2 = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(h2).toEqual(["Find us", "Opening hours"]);
  });

  it("lists the joined opening hours as a description list", () => {
    const { container } = render(<SiteFooter />);
    const dl = container.querySelector("dl");
    expect(dl).not.toBeNull();
    const terms = [...dl!.querySelectorAll("dt")].map((n) => n.textContent);
    const defs = [...dl!.querySelectorAll("dd")].map((n) => n.textContent);
    const rows = hoursRows();
    expect(terms).toEqual(rows.map((r) => r.days));
    expect(defs).toEqual(rows.map((r) => r.hours));
    expect(terms).toEqual(["Monday", "Tue – Thu", "Friday", "Saturday", "Sunday"]);
    // every dt/dd pair sits in a div wrapper, which is valid inside a dl
    for (const child of dl!.children) expect(child.tagName).toBe("DIV");
  });

  it("lists every page link in the Footer navigation, in order", () => {
    render(<SiteFooter />);
    const nav = screen.getByRole("navigation", { name: "Footer" });
    const links = within(nav).getAllByRole("link");
    const expected = [...NAV_LEFT, ...NAV_RIGHT];
    expect(links.map((a) => a.textContent)).toEqual(expected.map((l) => l.label));
    links.forEach((a, i) => expect(a).toHaveAttribute("href", expected[i].href));
  });

  it("does not clash with the Main navigation landmark", () => {
    render(<SiteFooter />);
    expect(screen.queryByRole("navigation", { name: "Main" })).toBeNull();
  });

  it("has a Back to top link", () => {
    render(<SiteFooter />);
    expect(screen.getByRole("link", { name: /back to top/i })).toHaveAttribute("href", "#top");
  });

  it("draws the footer plants in an aria-hidden band, with empty alts", () => {
    render(<SiteFooter />);
    const footer = screen.getByRole("contentinfo");
    const band = screen.getByTestId("footer-band");
    expect(footer).toContainElement(band);
    expect(band).toHaveAttribute("aria-hidden", "true");
    const imgs = band.querySelectorAll("img");
    expect(imgs).toHaveLength(FOOTER_PLANTS.length);
    imgs.forEach((img, i) => {
      expect(img).toHaveAttribute("alt", "");
      expect(img).toHaveAttribute("src", FOOTER_PLANTS[i].src);
      expect(img).toHaveAttribute("decoding", "async");
    });
    // every plant image in the footer is inside the band (the other is the wordmark)
    expect(footer.querySelectorAll("img")).toHaveLength(FOOTER_PLANTS.length + 1);
  });

  it("stands each plant on the band's foot, placed from FOOTER_PLANTS", () => {
    render(<SiteFooter />);
    const imgs = [...screen.getByTestId("footer-band").querySelectorAll("img")] as HTMLElement[];
    expect(imgs).toHaveLength(FOOTER_PLANTS.length);
    imgs.forEach((img, i) => {
      const p = FOOTER_PLANTS[i];
      expect(img.style.left, p.src).toBe(`${p.left}%`);
      expect(img.style.width, p.src).toBe(`${p.size}%`);
      expect(img.style.zIndex, p.src).toBe(String(p.z));
      expect(img.style.transform, p.src).toContain(`translateY(${p.sink}%)`);
      expect(img.style.transform.includes("scaleX(-1)"), p.src).toBe(Boolean(p.flip));
    });
  });

  it("links to Guanabana on Deliveroo under Instagram, with its icon", () => {
    render(<SiteFooter />);
    const link = screen.getByRole("link", { name: /order on deliveroo/i });
    expect(link).toHaveAttribute("href", DELIVEROO.url);
    expect(link.querySelector('[data-testid="deliveroo-mark"] path')).toHaveAttribute("fill", "currentColor");
  });
});

describe("FOOTER_PLANTS", () => {
  it("uses the whole botanical plates, not the hero's cut-out paintings", () => {
    expect(FOOTER_PLANTS.length).toBeGreaterThan(0);
    for (const p of FOOTER_PLANTS) expect(p.src, p.src).toMatch(/^\/footer\//);
  });

  it("spans the full width: plants reach past both edges", () => {
    expect(Math.min(...FOOTER_PLANTS.map((p) => p.left))).toBeLessThan(0);
    expect(Math.max(...FOOTER_PLANTS.map((p) => p.left + p.size))).toBeGreaterThan(100);
  });

  it("sinks each plant only a little below the foot", () => {
    for (const p of FOOTER_PLANTS) {
      expect(p.sink, p.src).toBeGreaterThanOrEqual(0);
      expect(p.sink, p.src).toBeLessThan(20);
    }
  });

  it("points every plant at an image that exists in public/", () => {
    for (const p of FOOTER_PLANTS) {
      expect(existsSync(join(process.cwd(), "public", p.src)), p.src).toBe(true);
    }
  });
});

describe("Plant", () => {
  it("renders a positioned box with a decorative image", () => {
    const p = HERO_PLANTS.find((x) => x.rotate && x.imgTransform)!;
    const { container } = render(<Plant plant={p} />);
    const box = container.firstElementChild as HTMLElement;
    expect(box.style.left).toBe(`${p.left}%`);
    expect(box.style.top).toBe(`${p.top}%`);
    expect(box.style.width).toBe(`${p.size}%`);
    expect(box.style.zIndex).toBe(String(p.z));
    expect(box.style.transform).toBe(p.rotate);
    const img = box.querySelector("img")!;
    expect(img).toHaveAttribute("src", p.src);
    expect(img).toHaveAttribute("alt", "");
    expect(img).toHaveAttribute("width", String(p.width));
    expect(img).toHaveAttribute("height", String(p.height));
    expect(img).toHaveAttribute("decoding", "async");
    expect(img.style.transform).not.toBe("");
  });

  it("leaves transform unset when the plant has none", () => {
    const p = { ...HERO_PLANTS[0], rotate: undefined, imgTransform: undefined, imgMask: undefined };
    const { container } = render(<Plant plant={p} />);
    const box = container.firstElementChild as HTMLElement;
    expect(box.style.transform).toBe("");
    expect(box.querySelector("img")!.style.transform).toBe("");
  });
});
