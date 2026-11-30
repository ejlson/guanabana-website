import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AutoHideHeader } from "@/components/AutoHideHeader";

// rAF is stubbed so each test decides exactly when a frame runs.
let frames = new Map<number, FrameRequestCallback>();
let nextId = 1;
const raf = vi.fn((cb: FrameRequestCallback) => {
  const id = nextId++;
  frames.set(id, cb);
  return id;
});
const caf = vi.fn((id: number) => {
  frames.delete(id);
});

function flushFrames() {
  act(() => {
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach((cb) => cb(performance.now()));
  });
}

function setScrollY(y: number) {
  Object.defineProperty(window, "scrollY", { configurable: true, writable: true, value: y });
}

/** Move to `y`, fire a scroll event and run the frame it requested. */
function scrollTo(y: number) {
  setScrollY(y);
  fireEvent.scroll(window);
  flushFrames();
}

function renderHeader(startY = 0) {
  setScrollY(startY);
  render(
    <AutoHideHeader className="site-header">
      <nav aria-label="Main">
        <a href="/menu">Menu</a>
      </nav>
    </AutoHideHeader>,
  );
  return screen.getByRole("banner");
}

beforeEach(() => {
  frames = new Map();
  nextId = 1;
  raf.mockClear();
  caf.mockClear();
  vi.stubGlobal("requestAnimationFrame", raf);
  vi.stubGlobal("cancelAnimationFrame", caf);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  setScrollY(0);
});

describe("AutoHideHeader", () => {
  it("renders a banner header with its className and children, shown at first", () => {
    const header = renderHeader();
    expect(header.tagName).toBe("HEADER");
    expect(header).toHaveClass("site-header");
    expect(header).toContainElement(screen.getByRole("navigation", { name: "Main" }));
    expect(header).not.toHaveAttribute("data-hidden");
  });

  it("starts shown even when mounted part-way down the page", () => {
    expect(renderHeader(1200)).not.toHaveAttribute("data-hidden");
  });

  it("hides when scrolling down past the top zone", () => {
    const header = renderHeader(200);
    scrollTo(300);
    expect(header).toHaveAttribute("data-hidden", "true");
  });

  it("shows again when scrolling up by more than 6px", () => {
    const header = renderHeader(200);
    scrollTo(500);
    expect(header).toHaveAttribute("data-hidden", "true");
    scrollTo(493);
    expect(header).not.toHaveAttribute("data-hidden");
  });

  describe("near the top", () => {
    it("stays shown at exactly 80px, even after a big scroll down from 0", () => {
      const header = renderHeader(0);
      scrollTo(80);
      expect(header).not.toHaveAttribute("data-hidden");
    });

    it("hides at 81px, just past the top zone", () => {
      const header = renderHeader(0);
      scrollTo(81);
      expect(header).toHaveAttribute("data-hidden", "true");
    });

    it("shows on returning to the top zone", () => {
      const header = renderHeader(200);
      scrollTo(400);
      expect(header).toHaveAttribute("data-hidden", "true");
      scrollTo(40);
      expect(header).not.toHaveAttribute("data-hidden");
    });

    it("measures from the top zone, so a small move just past 80 does not hide", () => {
      const header = renderHeader(0);
      scrollTo(80); // reacts (shown), so this becomes the reference point
      scrollTo(86);
      expect(header).not.toHaveAttribute("data-hidden");
      scrollTo(87);
      expect(header).toHaveAttribute("data-hidden", "true");
    });
  });

  describe("the 6px nudge", () => {
    it("ignores a downward move of exactly 6px", () => {
      const header = renderHeader(200);
      scrollTo(206);
      expect(header).not.toHaveAttribute("data-hidden");
    });

    it("ignores an upward move of exactly 6px while hidden", () => {
      const header = renderHeader(200);
      scrollTo(300);
      scrollTo(294);
      expect(header).toHaveAttribute("data-hidden", "true");
    });

    it("adds up small moves from the last point it reacted to", () => {
      const header = renderHeader(200);
      scrollTo(204);
      expect(header).not.toHaveAttribute("data-hidden");
      scrollTo(207); // 7px past 200, though only 3px past the last event
      expect(header).toHaveAttribute("data-hidden", "true");
    });

    it("adds up small upward moves from the point it hid at", () => {
      const header = renderHeader(200);
      scrollTo(300);
      scrollTo(296);
      expect(header).toHaveAttribute("data-hidden", "true");
      scrollTo(293);
      expect(header).not.toHaveAttribute("data-hidden");
    });

    it("measures the next move from where it last reacted", () => {
      const header = renderHeader(200);
      scrollTo(300); // hides, reference becomes 300
      scrollTo(250); // shows, reference becomes 250
      expect(header).not.toHaveAttribute("data-hidden");
      scrollTo(256);
      expect(header).not.toHaveAttribute("data-hidden");
      scrollTo(257);
      expect(header).toHaveAttribute("data-hidden", "true");
    });
  });

  describe("focus", () => {
    it("shows as soon as focus moves inside", () => {
      const header = renderHeader(200);
      scrollTo(400);
      expect(header).toHaveAttribute("data-hidden", "true");
      act(() => screen.getByRole("link", { name: "Menu" }).focus());
      expect(header).not.toHaveAttribute("data-hidden");
    });

    it("stays shown while scrolling down with focus inside", () => {
      const header = renderHeader(200);
      act(() => screen.getByRole("link", { name: "Menu" }).focus());
      scrollTo(400);
      expect(header).not.toHaveAttribute("data-hidden");
      scrollTo(800);
      expect(header).not.toHaveAttribute("data-hidden");
    });

    it("hides again on scrolling down after focus leaves", () => {
      const header = renderHeader(200);
      const link = screen.getByRole("link", { name: "Menu" });
      act(() => link.focus());
      scrollTo(400); // shown because of focus; reference becomes 400
      act(() => link.blur());
      scrollTo(407);
      expect(header).toHaveAttribute("data-hidden", "true");
    });
  });

  describe("scroll handling", () => {
    it("listens passively on window for scroll", () => {
      const add = vi.spyOn(window, "addEventListener");
      renderHeader();
      expect(add).toHaveBeenCalledWith("scroll", expect.any(Function), { passive: true });
    });

    it("does nothing until the animation frame runs", () => {
      const header = renderHeader(200);
      setScrollY(400);
      fireEvent.scroll(window);
      expect(header).not.toHaveAttribute("data-hidden");
      flushFrames();
      expect(header).toHaveAttribute("data-hidden", "true");
    });

    it("requests one frame for a burst of scroll events and reads scrollY when it runs", () => {
      const header = renderHeader(200);
      for (const y of [210, 260, 320]) {
        setScrollY(y);
        fireEvent.scroll(window);
      }
      expect(raf).toHaveBeenCalledTimes(1);
      setScrollY(203); // where the page actually is when the frame runs
      flushFrames();
      expect(header).not.toHaveAttribute("data-hidden");
    });

    it("requests a new frame once the previous one has run", () => {
      renderHeader(200);
      scrollTo(300);
      scrollTo(400);
      expect(raf).toHaveBeenCalledTimes(2);
    });

    it("removes the same listener and cancels a pending frame on unmount", () => {
      const add = vi.spyOn(window, "addEventListener");
      const remove = vi.spyOn(window, "removeEventListener");
      setScrollY(200);
      const { unmount } = render(<AutoHideHeader>x</AutoHideHeader>);
      const onScroll = add.mock.calls.find(([type]) => type === "scroll")?.[1];
      expect(onScroll).toBeTypeOf("function");

      setScrollY(400);
      fireEvent.scroll(window);
      const pending = raf.mock.results[0]?.value as number;
      unmount();

      expect(remove).toHaveBeenCalledWith("scroll", onScroll);
      expect(caf).toHaveBeenCalledWith(pending);
      expect(frames.size).toBe(0);

      raf.mockClear();
      fireEvent.scroll(window);
      expect(raf).not.toHaveBeenCalled();
    });
  });
});
