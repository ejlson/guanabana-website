import { act, fireEvent, render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IntroLoader } from "@/components/IntroLoader";
import { IntroLoaderController } from "@/components/IntroLoaderController";
import {
  INTRO_FAILSAFE_MS,
  INTRO_KEY,
  INTRO_MAX_MS,
  INTRO_MIN_MS,
  INTRO_OUT_MS,
} from "@/components/introLoaderData";
import { PT_KEY } from "@/components/pageTransitionData";

const REDUCE = "(prefers-reduced-motion: reduce)";
const html = document.documentElement;

/** The visitor's "reduce motion" setting, read through matchMedia (jsdom has none). */
let reduceMotion = false;
const matchMediaSpy = vi.fn((query: string) => ({
  media: query,
  matches: query === REDUCE && reduceMotion,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
}));

/** Time since the navigation started, as performance.now() reports it. */
let now = 0;

/** document.readyState, which jsdom reports as "complete" by the time tests run. */
let readyState: DocumentReadyState = "complete";

beforeEach(() => {
  reduceMotion = false;
  now = 0;
  readyState = "complete";
  sessionStorage.clear();
  html.removeAttribute("data-intro");
  vi.stubGlobal("matchMedia", matchMediaSpy);
  vi.spyOn(performance, "now").mockImplementation(() => now);
  Object.defineProperty(document, "readyState", { configurable: true, get: () => readyState });
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete (document as { readyState?: unknown }).readyState;
  sessionStorage.clear();
  html.removeAttribute("data-intro");
  document.body.innerHTML = "";
});

/** The loader's server markup, parsed. */
function markup() {
  return new DOMParser().parseFromString(renderToStaticMarkup(<IntroLoader />), "text/html");
}

/** Run the inline script exactly as the browser would, before first paint. */
function runPlayScript() {
  const scripts = markup().querySelectorAll("script");
  expect(scripts).toHaveLength(1);
  new Function(scripts[0].textContent ?? "")();
}

describe("IntroLoader markup", () => {
  it("renders one hidden-from-assistive-tech overlay with the G and its fill clip", () => {
    const doc = markup();
    const overlays = doc.querySelectorAll("#intro-loader");
    expect(overlays).toHaveLength(1);
    expect(overlays[0].getAttribute("aria-hidden")).toBe("true");
    expect(doc.querySelector("#intro-loader svg clipPath#intro-fill rect")).not.toBeNull();
    const paths = doc.querySelectorAll("#intro-loader svg path");
    expect(paths).toHaveLength(2);
    expect(paths[1].getAttribute("clip-path")).toBe("url(#intro-fill)");
  });

  it("puts the inline script before the overlay so it runs before the overlay paints", () => {
    const doc = markup();
    const script = doc.querySelector("script")!;
    const overlay = doc.getElementById("intro-loader")!;
    expect(script.compareDocumentPosition(overlay) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe("IntroLoader inline script", () => {
  it("plays on the session's first page: sets data-intro and remembers it", () => {
    runPlayScript();
    expect(html.getAttribute("data-intro")).toBe("play");
    expect(sessionStorage.getItem(INTRO_KEY)).toBe("1");
    expect(matchMediaSpy).toHaveBeenCalledWith(REDUCE);
  });

  it("takes the loader down after the failsafe if nothing else does", () => {
    runPlayScript();
    vi.advanceTimersByTime(INTRO_FAILSAFE_MS - 1);
    expect(html.getAttribute("data-intro")).toBe("play");
    vi.advanceTimersByTime(1);
    expect(html.hasAttribute("data-intro")).toBe(false);
  });

  it("does nothing when the intro has already played this session", () => {
    sessionStorage.setItem(INTRO_KEY, "1");
    runPlayScript();
    expect(html.hasAttribute("data-intro")).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("does nothing when the visitor arrived through the page curtain", () => {
    sessionStorage.setItem(PT_KEY, "1");
    runPlayScript();
    expect(html.hasAttribute("data-intro")).toBe(false);
    expect(sessionStorage.getItem(INTRO_KEY)).toBeNull();
  });

  it("does nothing when less motion is asked for, and does not use up the session's intro", () => {
    reduceMotion = true;
    runPlayScript();
    expect(html.hasAttribute("data-intro")).toBe(false);
    expect(sessionStorage.getItem(INTRO_KEY)).toBeNull();
  });

  it("fails quietly (no loader) if sessionStorage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => runPlayScript()).not.toThrow();
    expect(html.hasAttribute("data-intro")).toBe(false);
  });

  it("plays only once across two page loads in the same session", () => {
    runPlayScript();
    html.removeAttribute("data-intro");
    runPlayScript();
    expect(html.hasAttribute("data-intro")).toBe(false);
  });
});

describe("IntroLoaderController", () => {
  const play = () => html.setAttribute("data-intro", "play");
  const advance = (ms: number) => {
    act(() => {
      now += ms;
      vi.advanceTimersByTime(ms);
    });
  };

  it("renders nothing", () => {
    const { container } = render(<IntroLoaderController />);
    expect(container).toBeEmptyDOMElement();
  });

  it("does nothing when the intro is not playing", () => {
    const add = vi.spyOn(window, "addEventListener");
    render(<IntroLoaderController />);
    expect(vi.getTimerCount()).toBe(0);
    expect(add).not.toHaveBeenCalled();
    advance(INTRO_MAX_MS + INTRO_OUT_MS);
    expect(html.hasAttribute("data-intro")).toBe(false);
  });

  it("leaves an \"out\" attribute alone (only \"play\" starts it)", () => {
    html.setAttribute("data-intro", "out");
    render(<IntroLoaderController />);
    advance(INTRO_MAX_MS + INTRO_OUT_MS);
    expect(html.getAttribute("data-intro")).toBe("out");
  });

  it("closes at the maximum time even if the page has not loaded", () => {
    readyState = "loading";
    play();
    render(<IntroLoaderController />);
    advance(INTRO_MAX_MS - 1);
    expect(html.getAttribute("data-intro")).toBe("play");
    advance(1);
    expect(html.getAttribute("data-intro")).toBe("out");
  });

  it("counts the maximum from the start of the navigation, not from mount", () => {
    readyState = "loading";
    now = 1500;
    play();
    render(<IntroLoaderController />);
    advance(INTRO_MAX_MS - 1500 - 1);
    expect(html.getAttribute("data-intro")).toBe("play");
    advance(1);
    expect(html.getAttribute("data-intro")).toBe("out");
  });

  it("closes at once if mounted after the maximum has already passed", () => {
    readyState = "loading";
    now = INTRO_MAX_MS + 500;
    play();
    render(<IntroLoaderController />);
    advance(0);
    expect(html.getAttribute("data-intro")).toBe("out");
  });

  it("waits for the minimum when the page is already loaded", () => {
    play();
    now = 300;
    render(<IntroLoaderController />);
    advance(INTRO_MIN_MS - 300 - 1);
    expect(html.getAttribute("data-intro")).toBe("play");
    advance(1);
    expect(html.getAttribute("data-intro")).toBe("out");
  });

  it("closes as soon as the page loads once the minimum has passed", () => {
    readyState = "loading";
    play();
    render(<IntroLoaderController />);
    advance(INTRO_MIN_MS + 100);
    expect(html.getAttribute("data-intro")).toBe("play");
    act(() => {
      readyState = "complete";
      window.dispatchEvent(new Event("load"));
    });
    expect(html.getAttribute("data-intro")).toBe("out");
  });

  it("on an early load, still waits out the minimum", () => {
    readyState = "loading";
    play();
    render(<IntroLoaderController />);
    advance(200);
    act(() => {
      readyState = "complete";
      window.dispatchEvent(new Event("load"));
    });
    expect(html.getAttribute("data-intro")).toBe("play");
    advance(INTRO_MIN_MS - 200 - 1);
    expect(html.getAttribute("data-intro")).toBe("play");
    advance(1);
    expect(html.getAttribute("data-intro")).toBe("out");
  });

  it("removes the attribute INTRO_OUT_MS after it starts fading", () => {
    readyState = "loading";
    play();
    render(<IntroLoaderController />);
    advance(INTRO_MAX_MS);
    expect(html.getAttribute("data-intro")).toBe("out");
    advance(INTRO_OUT_MS - 1);
    expect(html.getAttribute("data-intro")).toBe("out");
    advance(1);
    expect(html.hasAttribute("data-intro")).toBe(false);
  });

  it.each([
    ["keydown", () => fireEvent.keyDown(window, { key: "Escape" })],
    ["pointerdown", () => fireEvent.pointerDown(window)],
    ["wheel", () => fireEvent.wheel(window)],
    ["touchstart", () => fireEvent.touchStart(window)],
  ])("a %s takes it down at once", (_name, fire) => {
    readyState = "loading";
    play();
    render(<IntroLoaderController />);
    advance(100);
    act(() => {
      fire();
    });
    expect(html.getAttribute("data-intro")).toBe("out");
    advance(INTRO_OUT_MS);
    expect(html.hasAttribute("data-intro")).toBe(false);
  });

  it("closes only once: later inputs and the max timer do not restart the fade", () => {
    readyState = "loading";
    play();
    render(<IntroLoaderController />);
    act(() => {
      fireEvent.keyDown(window, { key: "a" });
    });
    advance(INTRO_OUT_MS);
    expect(html.hasAttribute("data-intro")).toBe(false);
    act(() => {
      fireEvent.pointerDown(window);
    });
    advance(INTRO_MAX_MS);
    expect(html.hasAttribute("data-intro")).toBe(false);
  });

  it("stops listening and clears its timers on unmount", () => {
    readyState = "loading";
    play();
    const remove = vi.spyOn(window, "removeEventListener");
    const { unmount } = render(<IntroLoaderController />);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    const removed = remove.mock.calls.map((c) => c[0]);
    expect(removed).toEqual(expect.arrayContaining(["pointerdown", "keydown", "wheel", "touchstart", "load"]));
    act(() => {
      fireEvent.keyDown(window, { key: "a" });
    });
    expect(html.getAttribute("data-intro")).toBe("play");
  });
});
