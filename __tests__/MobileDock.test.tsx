import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MobileDock } from "@/components/MobileDock";
import { NAV, SITE } from "@/lib/site";

// rAF and the clock are stubbed so each test decides exactly when the spring moves.
let frames = new Map<number, FrameRequestCallback>();
let nextId = 1;
let clock = 0;

function flushFrame(ms = 1000 / 60) {
  act(() => {
    clock += ms;
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach((cb) => cb(clock));
  });
}

/** Run frames until the spring settles (it stops requesting frames). */
function settle(max = 600) {
  for (let i = 0; i < max && frames.size; i++) flushFrame();
}

const SHEET_HEIGHT = 400;
const offsetHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetHeight");

beforeEach(() => {
  frames = new Map();
  nextId = 1;
  clock = 1000;
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    const id = nextId++;
    frames.set(id, cb);
    return id;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  vi.spyOn(performance, "now").mockImplementation(() => clock);
  // jsdom lays nothing out; give the sheet a real height so drags have room.
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", { configurable: true, get: () => SHEET_HEIGHT });
  document.body.style.overflow = "";
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  if (offsetHeight) Object.defineProperty(HTMLElement.prototype, "offsetHeight", offsetHeight);
  document.body.style.overflow = "";
});

/** The sheet's vertical offset in px, read back from its transform. */
const sheetY = (el: HTMLElement) => Number(el.style.transform.match(/translate3d\([^,]+,\s*(-?[\d.]+)px/)![1]);
const dockToggle = () => document.querySelector<HTMLButtonElement>('button[aria-controls="site-sheet"]')!;

function openSheet(current?: string) {
  const utils = render(<MobileDock current={current} />);
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  settle();
  return { ...utils, dialog: screen.getByRole("dialog", { name: "Site menu" }) };
}

describe("MobileDock", () => {
  it("renders the toggle, Menu and Book a table with the right targets, and no sheet", () => {
    render(<MobileDock />);
    const btn = screen.getByRole("button", { name: "Open menu" });
    expect(btn).toHaveAttribute("aria-expanded", "false");
    expect(btn).toHaveAttribute("aria-controls", "site-sheet");
    expect(screen.getByRole("link", { name: "Menu" })).toHaveAttribute("href", "/menu");
    expect(screen.getByRole("link", { name: "Book a table" })).toHaveAttribute("href", SITE.bookingUrl);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.getElementById("site-sheet")).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });

  it("marks the dock's Menu link only on /menu", () => {
    const { unmount } = render(<MobileDock current="/menu" />);
    expect(screen.getByRole("link", { name: "Menu" })).toHaveAttribute("aria-current", "page");
    unmount();
    render(<MobileDock current="/blog" />);
    expect(screen.getByRole("link", { name: "Menu" })).not.toHaveAttribute("aria-current");
  });

  it("opens a modal sheet with every page, locks scrolling and focuses the first link", () => {
    const { dialog } = openSheet();
    expect(dialog).toHaveAttribute("id", "site-sheet");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).not.toHaveAttribute("inert");
    expect(dockToggle()).toHaveAttribute("aria-expanded", "true");
    expect(dockToggle()).toHaveAccessibleName("Close menu");
    expect(document.body.style.overflow).toBe("hidden");

    const nav = within(dialog).getByRole("navigation", { name: "Site" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual(NAV.map((l) => l.href));
    for (const l of NAV) {
      expect(within(nav).getByRole("link", { name: new RegExp(`^${l.label}`) })).toHaveAttribute("href", l.href);
    }
    expect(links[0]).toHaveFocus();
  });

  it("tags Christmas as now booking in the sheet", () => {
    const { dialog } = openSheet();
    const nav = within(dialog).getByRole("navigation", { name: "Site" });
    expect(within(nav).getByRole("link", { name: /Christmas/ })).toHaveTextContent("Now booking");
  });

  it("shows hours, phone and directions tiles", () => {
    const { dialog } = openSheet();
    expect(within(dialog).getByRole("link", { name: /Call/ })).toHaveAttribute("href", `tel:${SITE.phone.tel}`);
    expect(within(dialog).getByRole("link", { name: /Directions/ })).toHaveAttribute("href", SITE.mapsUrl);
    const hours = within(dialog).getByRole("link", { name: /Open now|Closing soon|Closed/ });
    expect(hours).toHaveAttribute("href", "/contact");
  });

  it("marks the current page in both the dock and the sheet", () => {
    const { dialog } = openSheet("/menu");
    const marked = [...document.querySelectorAll("[aria-current]")];
    expect(marked).toHaveLength(2);
    marked.forEach((el) => expect(el).toHaveAttribute("href", "/menu"));
    expect(dialog).toContainElement(marked.find((el) => dialog.contains(el)) as HTMLElement);
  });

  it("marks only the sheet's link for a page the dock doesn't carry", () => {
    const { dialog } = openSheet("/gallery");
    const marked = [...document.querySelectorAll("[aria-current]")];
    expect(marked).toHaveLength(1);
    expect(dialog).toContainElement(marked[0] as HTMLElement);
    expect(marked[0]).toHaveAttribute("href", "/gallery");
  });

  it("closes on Escape, refocuses the toggle, and unmounts the sheet once the spring settles", () => {
    const { dialog } = openSheet();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(dockToggle()).toHaveAttribute("aria-expanded", "false");
    expect(dockToggle()).toHaveAccessibleName("Open menu");
    expect(dockToggle()).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
    // Still on screen, sliding away, and inert while it goes.
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("inert");
    flushFrame();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    settle();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(frames.size).toBe(0);
  });

  it("restores whatever body overflow was there before", () => {
    document.body.style.overflow = "clip";
    openSheet();
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.body.style.overflow).toBe("clip");
  });

  it("closes from the sheet's Close button and refocuses the toggle", () => {
    const { dialog } = openSheet();
    fireEvent.click(within(dialog).getByRole("button", { name: "Close menu" }));
    expect(dockToggle()).toHaveAttribute("aria-expanded", "false");
    expect(dockToggle()).toHaveFocus();
    settle();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });

  it("closes when the scrim is tapped", () => {
    const { dialog } = openSheet();
    const scrim = dialog.previousElementSibling as HTMLElement;
    expect(scrim).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(scrim);
    expect(dockToggle()).toHaveAttribute("aria-expanded", "false");
    settle();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes when the toggle is pressed again", () => {
    openSheet();
    fireEvent.click(dockToggle());
    expect(dockToggle()).toHaveAttribute("aria-expanded", "false");
    settle();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("can be caught while closing and opened again without remounting", () => {
    const { dialog } = openSheet();
    fireEvent.keyDown(document, { key: "Escape" });
    flushFrame();
    fireEvent.click(dockToggle());
    expect(dockToggle()).toHaveAttribute("aria-expanded", "true");
    settle();
    // Same node: the old onRest (unmount) was dropped by the retarget.
    expect(screen.getByRole("dialog")).toBe(dialog);
    expect(sheetY(dialog)).toBe(0);
  });

  it("slides the sheet up from below the screen and paints the open fraction", () => {
    render(<MobileDock />);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const sheet = screen.getByRole("dialog");
    const root = sheet.parentElement!;
    // First frame: fully below (height + 24 for the shadow), nothing open.
    expect(sheetY(sheet)).toBe(SHEET_HEIGHT + 24);
    expect(root.style.getPropertyValue("--p")).toBe("0.0000");
    flushFrame();
    const p = Number(root.style.getPropertyValue("--p"));
    expect(p).toBeGreaterThan(0);
    expect(p).toBeLessThan(1);
    settle();
    expect(root.style.getPropertyValue("--p")).toBe("1.0000");
    expect(root).toHaveAttribute("data-open", "true");
  });

  it("traps Tab inside the sheet", () => {
    const { dialog } = openSheet();
    const focusable = [...dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    last.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(first).toHaveFocus();
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(last).toHaveFocus();
    // Focus that has escaped the sheet is pulled back in.
    dockToggle().focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(first).toHaveFocus();
  });

  it("closes when dragged down far enough, and swallows the click that ends the drag", () => {
    const { dialog } = openSheet();
    const link = within(dialog).getAllByRole("link")[0];
    fireEvent.pointerDown(link, { pointerId: 1, button: 0, clientY: 100 });
    fireEvent.pointerMove(link, { pointerId: 1, clientY: 104 }); // under the slop: not a drag
    expect(sheetY(dialog)).toBe(0);
    fireEvent.pointerMove(link, { pointerId: 1, clientY: 120 }); // becomes a drag here
    fireEvent.pointerMove(link, { pointerId: 1, clientY: 420 });
    expect(sheetY(dialog)).toBe(300); // follows 1:1
    fireEvent.pointerUp(link, { pointerId: 1, clientY: 420 });
    expect(dockToggle()).toHaveAttribute("aria-expanded", "false");
    expect(fireEvent.click(link, { detail: 1 })).toBe(false); // a tap's click: default prevented
    settle();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("springs back when let go short of closing, and rubberbands when pulled up", () => {
    const { dialog } = openSheet();
    fireEvent.pointerDown(dialog, { pointerId: 1, button: 0, clientY: 300 });
    fireEvent.pointerMove(dialog, { pointerId: 1, clientY: 250 }); // activates the drag upward
    fireEvent.pointerMove(dialog, { pointerId: 1, clientY: 150 });
    const y = sheetY(dialog);
    expect(y).toBeLessThan(0);
    expect(y).toBeGreaterThan(-100); // resisted, not 1:1
    fireEvent.pointerUp(dialog, { pointerId: 1, clientY: 150 });
    expect(dockToggle()).toHaveAttribute("aria-expanded", "true");
    settle();
    expect(screen.getByRole("dialog")).toBe(dialog);
    expect(sheetY(dialog)).toBe(0);
  });

  it("springs back after a cancelled drag, whatever the distance", () => {
    const { dialog } = openSheet();
    fireEvent.pointerDown(dialog, { pointerId: 1, button: 0, clientY: 0 });
    fireEvent.pointerMove(dialog, { pointerId: 1, clientY: 20 });
    fireEvent.pointerMove(dialog, { pointerId: 1, clientY: 380 });
    fireEvent.pointerCancel(dialog, { pointerId: 1 });
    expect(dockToggle()).toHaveAttribute("aria-expanded", "true");
    settle();
    expect(screen.getByRole("dialog")).toBe(dialog);
  });

  it("fades in place instead of sliding with reduced motion", () => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("reduce"), media: q }));
    render(<MobileDock />);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const sheet = screen.getByRole("dialog");
    flushFrame();
    expect(sheet.style.transform).toBe("none");
    expect(Number(sheet.style.opacity)).toBeGreaterThan(0);
    settle();
    expect(sheet.style.opacity).toBe("1");
  });

  it("hands focus back to the toggle when a scrim tap closes it", () => {
    const { container } = openSheet();
    expect(document.activeElement?.closest('[role="dialog"]')).not.toBeNull();
    fireEvent.click(container.querySelector('[aria-hidden="true"][class*="scrim"]')!);
    expect(document.activeElement).toBe(dockToggle());
  });

  it("lets a keyboard click through after a drag (only a tap's click is swallowed)", () => {
    const { dialog } = openSheet();
    const link = within(dialog).getAllByRole("link")[0];
    fireEvent.pointerDown(link, { pointerId: 2, button: 0, clientY: 300 });
    fireEvent.pointerMove(link, { pointerId: 2, clientY: 316 });
    fireEvent.pointerUp(link, { pointerId: 2, clientY: 316 });
    expect(fireEvent.click(link, { detail: 0 })).toBe(true);
  });

  it("closes at once when the window widens past the dock's breakpoint", () => {
    let onChange: (() => void) | undefined;
    const narrow = { matches: true, media: "", addEventListener: (_: string, cb: () => void) => (onChange = cb), removeEventListener: () => {} };
    vi.stubGlobal("matchMedia", (q: string) => (q.includes("1060") ? narrow : { matches: false, media: q }));
    openSheet();
    expect(document.body.style.overflow).toBe("hidden");
    narrow.matches = false;
    act(() => onChange!());
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(dockToggle()).toHaveAttribute("aria-expanded", "false");
    expect(document.body.style.overflow).toBe("");
  });

  it("ignores a finger that is still down once the sheet is closing", () => {
    const { dialog } = openSheet();
    fireEvent.pointerDown(dialog, { pointerId: 3, button: 0, clientY: 300 });
    fireEvent.pointerMove(dialog, { pointerId: 3, clientY: 330 });
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.pointerMove(dialog, { pointerId: 3, clientY: 200 });
    fireEvent.pointerUp(dialog, { pointerId: 3, clientY: 200 });
    settle();
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
