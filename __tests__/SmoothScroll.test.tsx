import { act, render } from "@testing-library/react";
import type { LenisOptions } from "lenis";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Lenis drives real scrolling and rAF; stand in for it so we can watch it being made and torn down.
const { LenisSpy, destroySpy, stopSpy, startSpy } = vi.hoisted(() => {
  const destroySpy = vi.fn();
  const stopSpy = vi.fn();
  const startSpy = vi.fn();
  const LenisSpy = vi.fn(function (this: { destroy: () => void; stop: () => void; start: () => void }, _options?: unknown) {
    this.destroy = destroySpy;
    this.stop = stopSpy;
    this.start = startSpy;
  });
  return { LenisSpy, destroySpy, stopSpy, startSpy };
});
vi.mock("lenis", () => ({ default: LenisSpy }));

const { SmoothScroll } = await import("@/components/SmoothScroll");

const QUERY = "(prefers-reduced-motion: reduce)";

/** The visitor's "reduce motion" setting, read through matchMedia (jsdom has none). */
let reduceMotion = false;
let listeners = new Set<() => void>();
const addSpy = vi.fn((_type: string, fn: () => void) => listeners.add(fn));
const removeSpy = vi.fn((_type: string, fn: () => void) => listeners.delete(fn));
const matchMediaSpy = vi.fn((query: string) => ({
  media: query,
  get matches() {
    return query === QUERY && reduceMotion;
  },
  addEventListener: addSpy,
  removeEventListener: removeSpy,
}));

/** Flip the setting and fire the media query's change event, as the browser would. */
function setReduceMotion(on: boolean) {
  reduceMotion = on;
  act(() => listeners.forEach((fn) => fn()));
}

const lastOptions = () => LenisSpy.mock.calls.at(-1)![0] as LenisOptions;

beforeEach(() => {
  reduceMotion = false;
  listeners = new Set();
  vi.stubGlobal("matchMedia", matchMediaSpy);
  vi.clearAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("SmoothScroll", () => {
  it("renders nothing", () => {
    const { container } = render(<SmoothScroll />);
    expect(container).toBeEmptyDOMElement();
  });

  it("creates Lenis once, with the site's options, when motion is allowed", () => {
    render(<SmoothScroll />);
    expect(matchMediaSpy).toHaveBeenCalledWith(QUERY);
    expect(LenisSpy).toHaveBeenCalledTimes(1);
    expect(LenisSpy.mock.instances).toHaveLength(1);
    expect(lastOptions()).toEqual({
      autoRaf: true,
      lerp: 0.1,
      stopInertiaOnNavigate: true,
      prevent: expect.any(Function),
    });
    expect(destroySpy).not.toHaveBeenCalled();
  });

  it("never creates Lenis when the visitor asks for reduced motion", () => {
    reduceMotion = true;
    const { unmount } = render(<SmoothScroll />);
    expect(LenisSpy).not.toHaveBeenCalled();
    unmount();
    expect(LenisSpy).not.toHaveBeenCalled();
    expect(destroySpy).not.toHaveBeenCalled();
  });

  it("follows the setting: reduced motion destroys it, and turning it off again makes a new one", () => {
    render(<SmoothScroll />);
    expect(LenisSpy).toHaveBeenCalledTimes(1);

    setReduceMotion(true);
    expect(destroySpy).toHaveBeenCalledTimes(1);
    expect(LenisSpy).toHaveBeenCalledTimes(1);

    // A repeated change while still reduced does nothing more.
    setReduceMotion(true);
    expect(destroySpy).toHaveBeenCalledTimes(1);

    setReduceMotion(false);
    expect(LenisSpy).toHaveBeenCalledTimes(2);
    expect(LenisSpy.mock.instances[1]).not.toBe(LenisSpy.mock.instances[0]);

    // A repeated change while still allowed doesn't stack a second instance.
    setReduceMotion(false);
    expect(LenisSpy).toHaveBeenCalledTimes(2);
    expect(destroySpy).toHaveBeenCalledTimes(1);
  });

  it("starts smooth scrolling if reduced motion is switched off after load", () => {
    reduceMotion = true;
    render(<SmoothScroll />);
    expect(LenisSpy).not.toHaveBeenCalled();
    setReduceMotion(false);
    expect(LenisSpy).toHaveBeenCalledTimes(1);
  });

  it("on unmount, destroys the instance and stops listening", () => {
    const { unmount } = render(<SmoothScroll />);
    expect(addSpy).toHaveBeenCalledWith("change", expect.any(Function));
    const listener = addSpy.mock.calls[0][1];

    unmount();
    expect(destroySpy).toHaveBeenCalledTimes(1);
    expect(removeSpy).toHaveBeenCalledWith("change", listener);
    expect(listeners.size).toBe(0);

    // Later setting changes can't resurrect it.
    setReduceMotion(true);
    setReduceMotion(false);
    expect(LenisSpy).toHaveBeenCalledTimes(1);
    expect(destroySpy).toHaveBeenCalledTimes(1);
  });

  it("on unmount after switching to reduced motion, doesn't destroy twice", () => {
    const { unmount } = render(<SmoothScroll />);
    setReduceMotion(true);
    unmount();
    expect(destroySpy).toHaveBeenCalledTimes(1);
  });

  describe("prevent", () => {
    const prevent = () => {
      render(<SmoothScroll />);
      return lastOptions().prevent!;
    };

    it("leaves scrolling inside a dialog to the browser", () => {
      document.body.insertAdjacentHTML(
        "beforeend",
        '<div role="dialog"><div class="scroller"><p id="inner">Offer</p></div></div>',
      );
      const fn = prevent();
      expect(fn(document.getElementById("inner")!)).toBe(true);
      expect(fn(document.querySelector('[role="dialog"]')!)).toBe(true);
    });

    it("leaves scrolling inside [data-lenis-prevent] to the browser", () => {
      document.body.insertAdjacentHTML(
        "beforeend",
        '<ul data-lenis-prevent><li><span id="card">Jerk chicken</span></li></ul>',
      );
      const fn = prevent();
      expect(fn(document.getElementById("card")!)).toBe(true);
      expect(fn(document.querySelector("[data-lenis-prevent]")!)).toBe(true);
    });

    it("smooths everything else", () => {
      document.body.insertAdjacentHTML(
        "beforeend",
        '<main><section role="region"><p id="plain">Menu</p></section></main>',
      );
      const fn = prevent();
      expect(fn(document.getElementById("plain")!)).toBe(false);
      expect(fn(document.body)).toBe(false);
    });

    it("also leaves native <dialog> and aria-modal elements to the browser", () => {
      const fn = prevent();
      const dialog = document.createElement("dialog");
      dialog.setAttribute("open", "");
      const inDialog = dialog.appendChild(document.createElement("p"));
      const modal = document.createElement("div");
      modal.setAttribute("aria-modal", "true");
      const inModal = modal.appendChild(document.createElement("p"));
      document.body.append(dialog, modal);
      expect(fn(inDialog)).toBe(true);
      expect(fn(inModal)).toBe(true);
    });
  });

  describe("a jump wins over a glide in flight", () => {
    const cancelled = () => stopSpy.mock.calls.length > 0 && startSpy.mock.calls.length > 0;

    it("cancels the glide when a same-page hash link is clicked", () => {
      render(<SmoothScroll />);
      const a = document.createElement("a");
      a.href = "#drinks";
      a.textContent = "See the drinks";
      document.body.append(a);
      a.addEventListener("click", (e) => e.preventDefault()); // jsdom: no navigation
      a.click();
      expect(cancelled()).toBe(true);
    });

    it("leaves the glide alone for links to other pages", () => {
      render(<SmoothScroll />);
      const a = document.createElement("a");
      a.href = "/gallery";
      document.body.append(a);
      a.addEventListener("click", (e) => e.preventDefault());
      a.click();
      expect(stopSpy).not.toHaveBeenCalled();
    });

    it("cancels the glide on a hashchange", () => {
      render(<SmoothScroll />);
      act(() => window.dispatchEvent(new HashChangeEvent("hashchange")));
      expect(cancelled()).toBe(true);
    });

    it("cancels the glide on a scroll key, but not while typing", () => {
      render(<SmoothScroll />);
      const input = document.createElement("input");
      document.body.append(input);
      input.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
      expect(stopSpy).not.toHaveBeenCalled();
      document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "PageDown", bubbles: true }));
      expect(cancelled()).toBe(true);
    });

    it("ignores other keys", () => {
      render(<SmoothScroll />);
      document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }));
      expect(stopSpy).not.toHaveBeenCalled();
    });
  });

  describe("page scroll locks", () => {
    afterEach(() => {
      document.body.style.overflow = "";
    });

    it("pauses while the body is locked and resumes when it is unlocked", async () => {
      render(<SmoothScroll />);
      document.body.style.overflow = "hidden";
      await act(async () => {}); // let the MutationObserver report
      expect(stopSpy).toHaveBeenCalled();
      startSpy.mockClear();
      document.body.style.overflow = "";
      await act(async () => {});
      expect(startSpy).toHaveBeenCalled();
    });

    it("stays paused through a hash jump while locked", async () => {
      render(<SmoothScroll />);
      document.body.style.overflow = "hidden";
      await act(async () => {});
      startSpy.mockClear();
      act(() => window.dispatchEvent(new HashChangeEvent("hashchange")));
      expect(startSpy).not.toHaveBeenCalled();
    });

    it("starts paused if the page is already locked when it mounts", () => {
      document.body.style.overflow = "hidden";
      render(<SmoothScroll />);
      expect(stopSpy).toHaveBeenCalled();
    });

    it("stops watching for locks after unmount", async () => {
      const { unmount } = render(<SmoothScroll />);
      unmount();
      stopSpy.mockClear();
      document.body.style.overflow = "hidden";
      await act(async () => {});
      expect(stopSpy).not.toHaveBeenCalled();
    });
  });
});
