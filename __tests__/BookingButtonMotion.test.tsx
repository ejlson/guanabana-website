import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BookingButtonMotion, currentLean, FIELD, pull } from "@/components/BookingButtonMotion";
import { btn, Roll } from "@/components/Buttons";
import b from "@/components/Buttons.module.css";

const FINE = "(hover: hover) and (pointer: fine)";
const REDUCE = "(prefers-reduced-motion: reduce)";

/** The visitor's pointer and motion settings, read through matchMedia (jsdom has none). */
let finePointer = true;
let reduceMotion = false;
let listeners = new Map<string, Set<() => void>>();
const addSpy = vi.fn();
const removeSpy = vi.fn();
const matchMediaSpy = vi.fn((query: string) => ({
  media: query,
  get matches() {
    return query === FINE ? finePointer : query === REDUCE ? reduceMotion : false;
  },
  addEventListener: (type: string, fn: () => void) => {
    addSpy(query, type, fn);
    if (!listeners.has(query)) listeners.set(query, new Set());
    listeners.get(query)!.add(fn);
  },
  removeEventListener: (type: string, fn: () => void) => {
    removeSpy(query, type, fn);
    listeners.get(query)?.delete(fn);
  },
}));

/** Change a setting and fire that query's change event, as the browser would. */
function setPref(query: string, on: boolean) {
  if (query === FINE) finePointer = on;
  else reduceMotion = on;
  act(() => listeners.get(query)?.forEach((fn) => fn()));
}

/** rAF that only runs when the test says so. */
let frames = new Map<number, FrameRequestCallback>();
let nextFrame = 1;
const rafSpy = vi.fn((cb: FrameRequestCallback) => {
  const id = nextFrame++;
  frames.set(id, cb);
  return id;
});
const cafSpy = vi.fn((id: number) => frames.delete(id));
function flushFrames() {
  const pending = [...frames.values()];
  frames.clear();
  act(() => pending.forEach((cb) => cb(0)));
}

/** The button sits at (100, 100), 200 x 56. Its box follows its own `translate`, as in a browser. */
const BOX = { left: 100, top: 100, width: 200, height: 56 };
const CENTRE = { x: BOX.left + BOX.width / 2, y: BOX.top + BOX.height / 2 };
function stubBox(el: HTMLElement, box = BOX) {
  el.getBoundingClientRect = () => {
    const [tx = 0, ty = 0] = (el.style.translate || "").split(" ").map((v) => parseFloat(v) || 0);
    const left = box.left + tx;
    const top = box.top + ty;
    return {
      left,
      top,
      x: left,
      y: top,
      width: box.width,
      height: box.height,
      right: left + box.width,
      bottom: top + box.height,
      toJSON: () => ({}),
    } as DOMRect;
  };
}

function renderButton() {
  const view = render(
    <>
      <a href="/book" className={btn.seed} data-testid="book">
        <Roll>Book a table</Roll>
      </a>
      <p data-testid="elsewhere">Menu</p>
      <BookingButtonMotion />
    </>,
  );
  const button = view.getByTestId("book");
  const label = button.querySelector<HTMLElement>(`.${b.roll}`)!;
  stubBox(button);
  return { ...view, button, label };
}

const move = (x: number, y: number, pointerType = "mouse") =>
  fireEvent.pointerMove(document, { clientX: x, clientY: y, pointerType });

const isMagnet = (el: HTMLElement) => el.hasAttribute("data-magnet");

/** The element's `translate` as numbers (jsdom normalises the string, e.g. "8px 0px" -> "8px"). */
const lean = (el: HTMLElement) => {
  const [x = 0, y = 0] = el.style.translate.split(" ").map(parseFloat);
  return { x, y };
};
const expectLean = (el: HTMLElement, to: { x: number; y: number }) => {
  const got = lean(el);
  expect(got.x).toBeCloseTo(to.x);
  expect(got.y).toBeCloseTo(to.y);
};

beforeEach(() => {
  finePointer = true;
  reduceMotion = false;
  listeners = new Map();
  frames = new Map();
  nextFrame = 1;
  vi.clearAllMocks();
  vi.stubGlobal("matchMedia", matchMediaSpy);
  vi.stubGlobal("requestAnimationFrame", rafSpy);
  vi.stubGlobal("cancelAnimationFrame", cafSpy);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("pull", () => {
  it("is still at the centre", () => {
    const p = pull(0, 0);
    expect(Math.abs(p.button.x) + Math.abs(p.button.y) + Math.abs(p.label.x) + Math.abs(p.label.y)).toBe(0);
  });

  it("follows a share of a small offset, the label less than the button", () => {
    const p = pull(10, 10);
    expect(p.button.x).toBeCloseTo(1);
    expect(p.button.y).toBeCloseTo(1.5);
    expect(p.label.x).toBeCloseTo(0.4);
    expect(p.label.y).toBeCloseTo(0.6);
  });

  it("clamps the button to ±4 x ±3 px and the label to ±2 x ±1.5 px", () => {
    expect(pull(1000, 1000)).toEqual({ button: { x: 4, y: 3 }, label: { x: 2, y: 1.5 } });
    expect(pull(-1000, -1000)).toEqual({ button: { x: -4, y: -3 }, label: { x: -2, y: -1.5 } });
  });

  it("clamps each axis on its own", () => {
    const p = pull(-1000, 5);
    expect(p.button.x).toBe(-4);
    expect(p.button.y).toBeCloseTo(0.75);
    expect(p.label.x).toBe(-2);
    expect(p.label.y).toBeCloseTo(0.3);
  });

  it("reaches the cap exactly at the edge of the button's share", () => {
    // 4 / 0.1 = 40 px: anything beyond is capped, anything before isn't.
    expect(pull(50, 0).button.x).toBe(4);
    expect(pull(30, 0).button.x).toBeCloseTo(3);
  });
});

describe("BookingButtonMotion", () => {
  it("renders nothing", () => {
    const { container } = render(<BookingButtonMotion />);
    expect(container).toBeEmptyDOMElement();
  });

  it("finds the booking button by its real CSS-module class", () => {
    const { button, label } = renderButton();
    expect(b.seedBtn).toBeTruthy();
    expect(button).toHaveClass(b.seedBtn);
    expect(label).toBeInTheDocument();
  });

  describe("ink pour (--fx / --fy)", () => {
    it("records where the pointer crosses in, as a % of the box", () => {
      const { button } = renderButton();
      fireEvent.pointerOver(button, { clientX: 100, clientY: 128, relatedTarget: document.body });
      expect(button.style.getPropertyValue("--fx")).toBe("0%");
      expect(button.style.getPropertyValue("--fy")).toBe("50%");
    });

    it("records where it crosses out, too", () => {
      const { button } = renderButton();
      fireEvent.pointerOut(button, { clientX: 250, clientY: 156, relatedTarget: document.body });
      expect(button.style.getPropertyValue("--fx")).toBe("75%");
      expect(button.style.getPropertyValue("--fy")).toBe("100%");
    });

    it("pins a point past the edge to 0–100%", () => {
      const { button } = renderButton();
      fireEvent.pointerOver(button, { clientX: 40, clientY: 400, relatedTarget: document.body });
      expect(button.style.getPropertyValue("--fx")).toBe("0%");
      expect(button.style.getPropertyValue("--fy")).toBe("100%");
      fireEvent.pointerOut(button, { clientX: 900, clientY: -50, relatedTarget: document.body });
      expect(button.style.getPropertyValue("--fx")).toBe("100%");
      expect(button.style.getPropertyValue("--fy")).toBe("0%");
    });

    it("works when the event lands on the label inside the button", () => {
      const { button, label } = renderButton();
      fireEvent.pointerOver(label, { clientX: 300, clientY: 100, relatedTarget: document.body });
      expect(button.style.getPropertyValue("--fx")).toBe("100%");
      expect(button.style.getPropertyValue("--fy")).toBe("0%");
    });

    it("ignores moves between the button's own children", () => {
      const { button, label } = renderButton();
      fireEvent.pointerOver(label, { clientX: 150, clientY: 110, relatedTarget: button });
      expect(button.style.getPropertyValue("--fx")).toBe("");
      fireEvent.pointerOut(button, { clientX: 150, clientY: 110, relatedTarget: label });
      expect(button.style.getPropertyValue("--fx")).toBe("");
    });

    it("ignores other elements and a button with no size", () => {
      const { button, getByTestId } = renderButton();
      fireEvent.pointerOver(getByTestId("elsewhere"), { clientX: 150, clientY: 110 });
      expect(button.style.getPropertyValue("--fx")).toBe("");
      stubBox(button, { ...BOX, width: 0, height: 0 });
      fireEvent.pointerOver(button, { clientX: 150, clientY: 110, relatedTarget: document.body });
      expect(button.style.getPropertyValue("--fx")).toBe("");
      expect(button.style.getPropertyValue("--fy")).toBe("");
    });

    it("pours on the flesh button and a data-ink-pour look-alike too, without the magnet", () => {
      const view = render(
        <>
          <a href="/menu" className={btn.flesh} data-testid="flesh">
            <Roll>See the menu</Roll>
          </a>
          <button type="submit" data-ink-pour data-testid="send">
            <span>Send enquiry</span>
          </button>
          <BookingButtonMotion />
        </>,
      );
      for (const id of ["flesh", "send"]) {
        const el = view.getByTestId(id);
        stubBox(el);
        fireEvent.pointerOver(el.firstElementChild!, { clientX: 300, clientY: 128, relatedTarget: document.body });
        expect(el.style.getPropertyValue("--fx")).toBe("100%");
        expect(el.style.getPropertyValue("--fy")).toBe("50%");
        move(CENTRE.x, CENTRE.y);
        flushFrames();
        expect(isMagnet(el)).toBe(false);
        expect(el.style.translate).toBe("");
      }
    });

    it("still records the crossing for touch (the ink is CSS hover, not the magnet)", () => {
      const { button } = renderButton();
      fireEvent.pointerOver(button, { clientX: 200, clientY: 100, pointerType: "touch", relatedTarget: document.body });
      expect(button.style.getPropertyValue("--fx")).toBe("50%");
    });
  });

  describe("magnetic pull", () => {
    it("leans the button and label toward a mouse inside the field, once per frame", () => {
      const { button, label } = renderButton();
      move(CENTRE.x + 10, CENTRE.y + 5);
      move(CENTRE.x + 20, CENTRE.y + 10);
      expect(rafSpy).toHaveBeenCalledTimes(1);
      expect(isMagnet(button)).toBe(false); // nothing until the frame runs

      flushFrames();
      const p = pull(20, 10); // the latest point wins
      expect(isMagnet(button)).toBe(true);
      expectLean(button, p.button);
      expectLean(label, p.label);
    });

    it("reaches FIELD px around the box, and no further", () => {
      const { button } = renderButton();
      move(BOX.left - FIELD, BOX.top - FIELD);
      flushFrames();
      expect(isMagnet(button)).toBe(true);
      expectLean(button, { x: -4, y: -3 });

      move(BOX.left + BOX.width + FIELD + 1, CENTRE.y);
      flushFrames();
      expect(isMagnet(button)).toBe(false);
      expect(button.style.translate).toBe("");
    });

    it("springs home when the pointer leaves the field", () => {
      const { button, label } = renderButton();
      move(CENTRE.x + 30, CENTRE.y);
      flushFrames();
      expect(isMagnet(button)).toBe(true);

      move(CENTRE.x + 500, CENTRE.y);
      flushFrames();
      expect(isMagnet(button)).toBe(false);
      expect(button.style.translate).toBe("");
      expect(label.style.translate).toBe("");
    });

    it("measures from the resting spot, not the leaned box", () => {
      // Lean right by 4px, then put the pointer just past the resting right edge of the field.
      // The leaned box would still contain it; the resting box doesn't.
      const { button } = renderButton();
      move(BOX.left + BOX.width + FIELD, CENTRE.y);
      flushFrames();
      expectLean(button, { x: 4, y: 0 });

      move(BOX.left + BOX.width + FIELD + 2, CENTRE.y);
      flushFrames();
      expect(isMagnet(button)).toBe(false);
    });

    it("keeps the same lean for the same pointer across frames (no drift)", () => {
      const { button } = renderButton();
      move(CENTRE.x + 20, CENTRE.y + 4);
      flushFrames();
      const first = button.style.translate;
      move(CENTRE.x + 20, CENTRE.y + 4);
      flushFrames();
      expect(button.style.translate).toBe(first);
    });

    it("releases on scroll", () => {
      const { button, label } = renderButton();
      move(CENTRE.x, CENTRE.y);
      flushFrames();
      expect(isMagnet(button)).toBe(true);
      // Browsers fire page scroll at the document (then window).
      act(() => document.dispatchEvent(new Event("scroll")));
      expect(isMagnet(button)).toBe(false);
      expect(button.style.translate).toBe("");
      expect(label.style.translate).toBe("");
    });

    it("releases when a box inside the page scrolls (the Christmas pop-up)", () => {
      const { button } = renderButton();
      move(CENTRE.x, CENTRE.y);
      flushFrames();
      expect(isMagnet(button)).toBe(true);
      const box = document.body.appendChild(document.createElement("div"));
      // Element scroll events don't bubble; only a capturing listener hears them.
      act(() => box.dispatchEvent(new Event("scroll", { bubbles: false })));
      expect(isMagnet(button)).toBe(false);
      box.remove();
    });

    it("releases when the pointer leaves the window, and a pending frame does nothing", () => {
      const { button } = renderButton();
      move(CENTRE.x, CENTRE.y);
      flushFrames();
      move(CENTRE.x + 10, CENTRE.y);
      fireEvent.pointerLeave(document.documentElement);
      expect(isMagnet(button)).toBe(false);
      flushFrames();
      expect(isMagnet(button)).toBe(false);
      expect(button.style.translate).toBe("");
    });

    it("leaves a button without a label alone apart from itself", () => {
      const view = render(
        <>
          <a href="/book" className={btn.seedSm} data-testid="bare">
            Book
          </a>
          <BookingButtonMotion />
        </>,
      );
      const bare = view.getByTestId("bare");
      stubBox(bare);
      move(CENTRE.x, CENTRE.y);
      expect(() => flushFrames()).not.toThrow();
      expect(isMagnet(bare)).toBe(true);
    });

    it("ignores a button that isn't laid out", () => {
      const { button } = renderButton();
      stubBox(button, { ...BOX, width: 0 });
      move(BOX.left, BOX.top);
      flushFrames();
      expect(isMagnet(button)).toBe(false);
    });

    it.each(["touch", "pen"])("does nothing for a %s pointer", (pointerType) => {
      const { button } = renderButton();
      move(CENTRE.x, CENTRE.y, pointerType);
      expect(rafSpy).not.toHaveBeenCalled();
      flushFrames();
      expect(isMagnet(button)).toBe(false);
      expect(button.style.translate).toBeFalsy();
    });

    it("does nothing without a fine, hovering pointer", () => {
      finePointer = false;
      const { button } = renderButton();
      move(CENTRE.x, CENTRE.y);
      expect(rafSpy).not.toHaveBeenCalled();
      expect(isMagnet(button)).toBe(false);
    });

    it("does nothing when the visitor asks for reduced motion", () => {
      reduceMotion = true;
      const { button, label } = renderButton();
      move(CENTRE.x, CENTRE.y);
      flushFrames();
      expect(rafSpy).not.toHaveBeenCalled();
      expect(isMagnet(button)).toBe(false);
      expect(button.style.translate).toBeFalsy();
      expect(label.style.translate).toBeFalsy();
    });

    it("lets go at once when reduced motion is switched on, and stays still after", () => {
      const { button, label } = renderButton();
      move(CENTRE.x + 30, CENTRE.y);
      flushFrames();
      expect(isMagnet(button)).toBe(true);

      setPref(REDUCE, true);
      expect(isMagnet(button)).toBe(false);
      expect(button.style.translate).toBe("");
      expect(label.style.translate).toBe("");

      move(CENTRE.x, CENTRE.y);
      flushFrames();
      expect(isMagnet(button)).toBe(false);
    });

    it("lets go when the pointer stops being fine, and resumes when it is again", () => {
      const { button } = renderButton();
      move(CENTRE.x, CENTRE.y);
      flushFrames();
      setPref(FINE, false);
      expect(isMagnet(button)).toBe(false);

      setPref(FINE, true);
      expect(isMagnet(button)).toBe(false); // no pointer yet
      move(CENTRE.x, CENTRE.y);
      flushFrames();
      expect(isMagnet(button)).toBe(true);
    });

    it("keeps the lean when a change still allows motion", () => {
      const { button } = renderButton();
      move(CENTRE.x, CENTRE.y);
      flushFrames();
      setPref(REDUCE, false);
      expect(isMagnet(button)).toBe(true);
    });
  });

  describe("currentLean", () => {
    it("reads the computed translate, which is the value mid-transition", () => {
      const el = document.createElement("a");
      el.style.translate = "8px 6px"; // the target
      const spy = vi.spyOn(window, "getComputedStyle").mockReturnValue({ translate: "3.5px -1px" } as CSSStyleDeclaration);
      expect(currentLean(el)).toEqual({ x: 3.5, y: -1 });
      spy.mockRestore();
    });

    it("falls back to the inline style, and treats none or one value sensibly", () => {
      const el = document.createElement("a");
      const spy = vi.spyOn(window, "getComputedStyle").mockReturnValue({ translate: "" } as CSSStyleDeclaration);
      expect(currentLean(el)).toEqual({ x: 0, y: 0 });
      el.style.translate = "4px";
      expect(currentLean(el)).toEqual({ x: 4, y: 0 });
      spy.mockReturnValue({ translate: "none" } as CSSStyleDeclaration);
      expect(currentLean(el)).toEqual({ x: 0, y: 0 });
      spy.mockRestore();
    });
  });

  describe("cleanup", () => {
    it("removes every listener it added on unmount", () => {
      const docAdd = vi.spyOn(document, "addEventListener");
      const docRemove = vi.spyOn(document, "removeEventListener");
      const rootAdd = vi.spyOn(document.documentElement, "addEventListener");
      const rootRemove = vi.spyOn(document.documentElement, "removeEventListener");

      const { unmount } = render(<BookingButtonMotion />);
      const added = (spy: typeof docAdd, type: string) => spy.mock.calls.find(([t]) => t === type)?.[1];
      const handlers = {
        move: added(docAdd, "pointermove"),
        over: added(docAdd, "pointerover"),
        out: added(docAdd, "pointerout"),
        leave: added(rootAdd, "pointerleave"),
        scroll: added(docAdd, "scroll"),
      };
      Object.values(handlers).forEach((h) => expect(h).toBeTypeOf("function"));
      expect(addSpy).toHaveBeenCalledWith(FINE, "change", expect.any(Function));
      expect(addSpy).toHaveBeenCalledWith(REDUCE, "change", expect.any(Function));

      unmount();
      expect(docRemove).toHaveBeenCalledWith("pointermove", handlers.move);
      expect(docRemove).toHaveBeenCalledWith("pointerover", handlers.over);
      expect(docRemove).toHaveBeenCalledWith("pointerout", handlers.out);
      expect(rootRemove).toHaveBeenCalledWith("pointerleave", handlers.leave);
      expect(docRemove).toHaveBeenCalledWith("scroll", handlers.scroll, { capture: true });
      expect(listeners.get(FINE)?.size ?? 0).toBe(0);
      expect(listeners.get(REDUCE)?.size ?? 0).toBe(0);
    });

    it("releases a button that outlives it", () => {
      // A booking button that isn't part of the unmounting tree, so it's still in the page.
      const host = document.body.appendChild(document.createElement("a"));
      host.className = b.seedBtn;
      host.innerHTML = `<span class="${b.roll}">Book a table</span>`;
      const label = host.firstElementChild as HTMLElement;
      stubBox(host);
      const { unmount } = render(<BookingButtonMotion />);
      move(CENTRE.x + 30, CENTRE.y);
      flushFrames();
      expect(isMagnet(host)).toBe(true);
      expect(label.style.translate).not.toBe("");

      unmount();
      expect(isMagnet(host)).toBe(false);
      expect(host.style.translate).toBe("");
      expect(label.style.translate).toBe("");
      host.remove();
    });

    it("cancels a pending frame on unmount", () => {
      const { unmount } = renderButton();
      move(CENTRE.x, CENTRE.y);
      expect(rafSpy).toHaveBeenCalledTimes(1);
      const id = rafSpy.mock.results[0].value as number;
      unmount();
      expect(cafSpy).toHaveBeenCalledWith(id);
    });

    it("reacts to nothing after unmount", () => {
      // Keep a booking button on the page that outlives the motion component.
      const host = document.body.appendChild(document.createElement("a"));
      host.className = b.seedBtn;
      stubBox(host);
      const { unmount } = render(<BookingButtonMotion />);
      unmount();

      move(CENTRE.x, CENTRE.y);
      flushFrames();
      fireEvent.pointerOver(host, { clientX: 100, clientY: 100, relatedTarget: document.body });
      expect(rafSpy).not.toHaveBeenCalled();
      expect(isMagnet(host)).toBe(false);
      expect(host.style.getPropertyValue("--fx")).toBe("");
      host.remove();
    });
  });
});
