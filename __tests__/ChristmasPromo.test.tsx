import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ChristmasPromo } from "@/components/ChristmasPromo";
import s from "@/components/ChristmasPromo.module.css";
import { CHRISTMAS } from "@/lib/christmas";
import { CHRISTMAS_PHOTO, CHRISTMAS_PROMO_KEY, isPromoLive, PROMO_DELAY_MS } from "@/lib/christmasPromo";
import { SITE } from "@/lib/site";

const IN_SEASON = new Date("2026-12-01T12:00:00Z");
const OUT_OF_SEASON = new Date("2026-12-27T12:00:00Z");

const MINI_NAME = `${CHRISTMAS.title}, ${CHRISTMAS.price} a head: see the offer`;
const mini = () => screen.getByRole("button", { name: MINI_NAME });
const queryMini = () => screen.queryByRole("button", { name: MINI_NAME });
const dialog = () => screen.getByRole("dialog", { name: CHRISTMAS.title });
const queryDialog = () => screen.queryByRole("dialog");
const closeButton = () => within(dialog()).getByRole("button", { name: "Close" });
const veil = () => document.body.querySelector(`.${s.veil}`) as HTMLElement;

const advance = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

/** The visitor's "reduce motion" setting, read through matchMedia (jsdom has none). */
let reduceMotion = false;

/** Render in season and let the mount effect decide the date. */
async function renderLive() {
  const view = render(<ChristmasPromo />);
  await advance(0);
  return view;
}

/** Render in season with the pop-up opened by itself. */
async function renderOpen() {
  await renderLive();
  await advance(PROMO_DELAY_MS);
  expect(dialog()).toBeInTheDocument();
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
  vi.setSystemTime(IN_SEASON);
  reduceMotion = false;
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => ({ matches: query.includes("reduce") && reduceMotion, media: query }),
  });
  sessionStorage.clear();
  document.body.style.overflow = "";
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  sessionStorage.clear();
  document.body.style.overflow = "";
});

describe("isPromoLive", () => {
  it.each([
    ["2026-10-31T12:00:00Z", false],
    ["2026-11-01T12:00:00Z", true],
    ["2026-12-26T22:00:00Z", true],
    ["2026-12-27T00:30:00Z", false],
    ["2027-01-10T12:00:00Z", false],
  ])("%s → %s (London time, 1 Nov to 26 Dec)", (iso, live) => {
    expect(isPromoLive(new Date(iso).getTime())).toBe(live);
  });
});

describe("ChristmasPromo: season", () => {
  it("renders nothing out of season, and never opens", async () => {
    vi.setSystemTime(OUT_OF_SEASON);
    const { container } = render(<ChristmasPromo />);
    await advance(PROMO_DELAY_MS * 3);
    expect(container).toBeEmptyDOMElement();
    expect(queryMini()).toBeNull();
    expect(queryDialog()).toBeNull();
  });
});

describe("ChristmasPromo: corner sticker", () => {
  it("is a dialog-opening button whose name comes from its aria-label", async () => {
    await renderLive();
    expect(mini()).toHaveAttribute("aria-haspopup", "dialog");
    expect(mini()).toHaveAttribute("type", "button");
    expect(mini().firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(queryDialog()).toBeNull();
  });

  it("opens the pop-up on click and records the visit", async () => {
    await renderLive();
    fireEvent.click(mini());
    expect(dialog()).toBeInTheDocument();
    expect(sessionStorage.getItem(CHRISTMAS_PROMO_KEY)).toBe("1");
  });

  it("doesn't reopen by itself after being opened and closed before the delay ran out", async () => {
    await renderLive();
    fireEvent.click(mini());
    fireEvent.click(closeButton());
    await advance(PROMO_DELAY_MS + 2000);
    expect(queryDialog()).toBeNull();
  });
});

describe("ChristmasPromo: the sticker's palm", () => {
  const palm = () => mini().querySelector(`.${s.palm}`) as SVGGElement;
  const frondOutlines = () =>
    Array.from(palm().querySelectorAll<SVGPathElement>('path[fill^="var(--brand-"]'));
  const midribs = () =>
    Array.from(palm().querySelectorAll<SVGPathElement>('path[stroke="var(--brand-cream)"]'));

  it("draws 6 fronds (2 sage behind, 4 leaf in front), each with a midrib, inside the swaying group", async () => {
    await renderLive();
    expect(palm()).not.toBeNull();
    expect(frondOutlines().map((p) => p.getAttribute("fill"))).toEqual([
      "var(--brand-sage)",
      "var(--brand-sage)",
      "var(--brand-leaf)",
      "var(--brand-leaf)",
      "var(--brand-leaf)",
      "var(--brand-leaf)",
    ]);
    expect(midribs()).toHaveLength(6);
    for (const rib of midribs()) {
      expect(rib).toHaveAttribute("fill", "none");
      expect(rib.getAttribute("d")).toMatch(/^M45 31 Q -?[\d.]+ -?[\d.]+ -?[\d.]+ -?[\d.]+$/);
    }
  });

  it("gives every frond a well-formed closed outline: 25 + 25 edge points plus 3 notches", async () => {
    await renderLive();
    const ds = frondOutlines().map((p) => p.getAttribute("d") ?? "");
    expect(new Set(ds).size).toBe(6);
    for (const d of ds) {
      expect(d).toMatch(/^M/);
      expect(d).toMatch(/Z$/);
      expect(d).not.toMatch(/NaN|undefined|Infinity/);
      const points = d.slice(1, -1).split(" L");
      expect(points).toHaveLength(53);
      for (const pt of points) expect(pt).toMatch(/^-?\d+(\.\d)? -?\d+(\.\d)?$/);
      // Both edges start and end on the midrib, so the outline starts at the crown.
      expect(points[0]).toBe("45 31");
    }
  });

  it("hangs three coconuts and keeps the 7 fairy-light bulbs", async () => {
    await renderLive();
    const bulbs = palm().querySelectorAll(`.${s.lights} circle.${s.bulb}`);
    expect(bulbs).toHaveLength(7);
    const coconuts = Array.from(palm().querySelectorAll("circle")).filter(
      (c) => !c.classList.contains(s.bulb),
    );
    expect(coconuts).toHaveLength(3);
    for (const c of coconuts) expect(c.parentElement).toHaveAttribute("fill", "#7a4a32");
  });
});

describe("ChristmasPromo: opening by itself", () => {
  it("opens PROMO_DELAY_MS after load, portalled to <body>, and records the visit", async () => {
    await renderLive();
    await advance(PROMO_DELAY_MS - 1);
    expect(queryDialog()).toBeNull();
    expect(sessionStorage.getItem(CHRISTMAS_PROMO_KEY)).toBeNull();
    await advance(1);
    expect(dialog()).toHaveAttribute("aria-modal", "true");
    expect(dialog().parentElement).toBe(document.body);
    expect(sessionStorage.getItem(CHRISTMAS_PROMO_KEY)).toBe("1");
  });

  it("does not open by itself again in the same visit, but the sticker still opens it", async () => {
    sessionStorage.setItem(CHRISTMAS_PROMO_KEY, "1");
    await renderLive();
    await advance(10_000);
    expect(queryDialog()).toBeNull();
    fireEvent.click(mini());
    expect(dialog()).toBeInTheDocument();
  });

  it("opens only once: a later remount in the same visit stays closed", async () => {
    const first = await renderLive();
    await advance(PROMO_DELAY_MS);
    fireEvent.click(closeButton());
    await advance(1000);
    first.unmount();
    await renderLive();
    await advance(10_000);
    expect(queryDialog()).toBeNull();
  });

  it("waits while another dialog is open, then opens once it closes", async () => {
    const other = document.createElement("div");
    other.setAttribute("aria-modal", "true");
    document.body.append(other);
    await renderLive();
    await advance(PROMO_DELAY_MS + 3000);
    expect(queryDialog()).toBeNull();
    other.remove();
    await advance(600);
    expect(dialog()).toBeInTheDocument();
  });

  it.each(["play", "out"])(
    "waits while the first-visit loader is showing (data-intro=%s), then opens once it is removed",
    async (state) => {
      const html = document.documentElement;
      html.setAttribute("data-intro", state);
      try {
        await renderLive();
        await advance(PROMO_DELAY_MS + 3000);
        expect(queryDialog()).toBeNull();
        expect(sessionStorage.getItem(CHRISTMAS_PROMO_KEY)).toBeNull();
        html.removeAttribute("data-intro");
        await advance(600);
        expect(dialog()).toBeInTheDocument();
        expect(sessionStorage.getItem(CHRISTMAS_PROMO_KEY)).toBe("1");
      } finally {
        html.removeAttribute("data-intro");
      }
    },
  );

  it("does not open by itself when sessionStorage can't be read", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    await renderLive();
    await advance(10_000);
    expect(queryDialog()).toBeNull();
    fireEvent.click(mini());
    expect(dialog()).toBeInTheDocument();
  });

  it("still opens once if only writing the key fails", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    await renderOpen();
  });

  it("cancels the pending open on unmount", async () => {
    const { unmount } = await renderLive();
    unmount();
    await advance(PROMO_DELAY_MS * 2);
    expect(queryDialog()).toBeNull();
    expect(sessionStorage.getItem(CHRISTMAS_PROMO_KEY)).toBeNull();
  });
});

describe("ChristmasPromo: the dialog", () => {
  it("moves focus to × on open and locks page scroll until it closes", async () => {
    document.body.style.overflow = "auto";
    await renderOpen();
    expect(closeButton()).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.click(closeButton());
    expect(document.body.style.overflow).toBe("auto");
  });

  it.each([
    ["×", () => fireEvent.click(closeButton())],
    ["Esc", () => fireEvent.keyDown(document, { key: "Escape" })],
    ["a click on the veil", () => fireEvent.click(veil())],
  ])("closes on %s and returns focus to the sticker", async (_, doClose) => {
    await renderOpen();
    doClose();
    expect(queryDialog()).toBeNull();
    expect(mini()).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });

  it("does not close on a click inside the card", async () => {
    await renderOpen();
    fireEvent.click(within(dialog()).getByText("Christmas at Guanabana"));
    expect(dialog()).toBeInTheDocument();
  });

  it("fades out inert and hidden, then unmounts (at once with reduced motion)", async () => {
    await renderOpen();
    const root = dialog();
    fireEvent.click(closeButton());
    expect(root).toBeInTheDocument();
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(root).toHaveAttribute("inert");
    expect(root).toHaveClass(s.leaving);
    await advance(200);
    expect(root).not.toBeInTheDocument();

    reduceMotion = true;
    fireEvent.click(mini());
    const again = dialog();
    fireEvent.click(closeButton());
    expect(again).not.toBeInTheDocument();
  });

  it("traps Tab inside the dialog, both ways", async () => {
    await renderOpen();
    const focusables = Array.from(dialog().querySelectorAll<HTMLElement>("a[href], button"));
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    expect(last).toBe(closeButton());

    expect(fireEvent.keyDown(document.activeElement!, { key: "Tab" })).toBe(false);
    expect(first).toHaveFocus();
    expect(fireEvent.keyDown(document.activeElement!, { key: "Tab", shiftKey: true })).toBe(false);
    expect(last).toHaveFocus();
    focusables[1].focus();
    expect(fireEvent.keyDown(document.activeElement!, { key: "Tab" })).toBe(true);
  });

  it("shows the real offer: title, price, booking on OpenTable, the Christmas page and contact links", async () => {
    await renderOpen();
    const d = dialog();
    expect(within(d).getByRole("heading", { level: 2, name: CHRISTMAS.title })).toBeInTheDocument();
    expect(d).toHaveTextContent(`${CHRISTMAS.price} a head · welcome drink included`);
    expect(d).toHaveTextContent("Pre-order only.");
    expect(within(d).getByRole("img", { name: CHRISTMAS_PHOTO.alt })).toHaveAttribute("src", CHRISTMAS_PHOTO.src);

    const book = within(d).getByRole("link", { name: "Book a table on OpenTable (opens in a new tab)" });
    expect(book).toHaveAttribute("href", SITE.bookingUrl);
    expect(book).toHaveAttribute("target", "_blank");
    expect(book).toHaveAttribute("rel", "noopener noreferrer");

    expect(within(d).getByRole("link", { name: "See the Christmas menu" })).toHaveAttribute("href", "/christmas");
    expect(within(d).getByRole("link", { name: SITE.email.bookings })).toHaveAttribute(
      "href",
      `mailto:${SITE.email.bookings}`,
    );
    expect(within(d).getByRole("link", { name: SITE.phone.display })).toHaveAttribute("href", `tel:${SITE.phone.tel}`);
  });
});
