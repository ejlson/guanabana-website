import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  atRest,
  project,
  releaseVelocity,
  rubberband,
  SPRING_FLICK,
  SPRING_TAP,
  SpringDriver,
  stepSpring,
} from "@/lib/spring";

/** Run a spring from rest at `from` toward `target` for `seconds`, at 60fps. */
function simulate(from: number, target: number, params = SPRING_TAP, seconds = 2) {
  let x = from;
  let v = 0;
  const xs: number[] = [];
  for (let t = 0; t < seconds; t += 1 / 60) {
    [x, v] = stepSpring(x, v, target, params, 1 / 60);
    xs.push(x);
  }
  return { x, v, xs };
}

describe("stepSpring", () => {
  it("settles on the target with no overshoot at damping 1", () => {
    const { x, v, xs } = simulate(0, 100, { damping: 1, response: 0.38 });
    expect(x).toBeCloseTo(100, 1);
    expect(Math.abs(v)).toBeLessThan(1);
    expect(Math.max(...xs)).toBeLessThanOrEqual(100 + 1e-6);
    // and approaches monotonically
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThanOrEqual(xs[i - 1] - 1e-9);
  });

  it("overshoots a little below damping 1, then still settles", () => {
    const { x, xs } = simulate(0, 100, SPRING_FLICK);
    expect(Math.max(...xs)).toBeGreaterThan(100);
    expect(Math.max(...xs)).toBeLessThan(110);
    expect(x).toBeCloseTo(100, 0);
  });

  it("gets most of the way there within `response` seconds", () => {
    const { x } = simulate(0, 100, SPRING_TAP, SPRING_TAP.response);
    expect(x).toBeGreaterThan(80);
  });

  it("gives the same result for one big step as for many small ones (substeps)", () => {
    const [a] = stepSpring(0, 0, 100, SPRING_TAP, 0.1);
    let x = 0;
    let v = 0;
    for (let i = 0; i < 24; i++) [x, v] = stepSpring(x, v, 100, SPRING_TAP, 0.1 / 24);
    expect(a).toBeCloseTo(x, 6);
  });

  it("stays put when already at rest on the target", () => {
    expect(stepSpring(50, 0, 50, SPRING_TAP, 1 / 60)).toEqual([50, 0]);
  });
});

describe("atRest", () => {
  it("needs to be both close and slow", () => {
    expect(atRest(100.2, 1, 100)).toBe(true);
    expect(atRest(101, 0, 100)).toBe(false);
    expect(atRest(100, 50, 100)).toBe(false);
  });
});

describe("project", () => {
  it("carries a flick in the direction of travel, proportional to speed", () => {
    expect(project(0)).toBe(0);
    expect(project(1000)).toBeGreaterThan(0);
    expect(project(-1000)).toBeLessThan(0);
    expect(project(-1000)).toBeCloseTo(-project(1000));
    expect(project(2000)).toBeCloseTo(2 * project(1000));
    // 1000 px/s at 0.998 carries on ~499px
    expect(project(1000)).toBeCloseTo(499, 0);
  });

  it("carries less with a faster deceleration rate", () => {
    expect(project(1000, 0.99)).toBeLessThan(project(1000));
  });
});

describe("rubberband", () => {
  it("follows less than the raw overshoot, and never past the dimension", () => {
    for (const o of [1, 10, 100, 500, 5000]) {
      const r = rubberband(o, 600);
      expect(r).toBeGreaterThan(0);
      expect(r).toBeLessThan(o);
      expect(r).toBeLessThan(600);
    }
  });

  it("is monotonic: pulling further always moves it further", () => {
    let prev = 0;
    for (let o = 1; o <= 2000; o += 7) {
      const r = rubberband(o, 600);
      expect(r).toBeGreaterThan(prev);
      prev = r;
    }
  });

  it("is zero at zero and odd in sign", () => {
    expect(rubberband(0, 600)).toBe(0);
    expect(rubberband(-80, 600)).toBeCloseTo(-rubberband(80, 600));
  });
});

describe("releaseVelocity", () => {
  it("is 0 with fewer than two samples", () => {
    expect(releaseVelocity([])).toBe(0);
    expect(releaseVelocity([{ t: 0, y: 10 }])).toBe(0);
  });

  it("measures px/s across the moves", () => {
    expect(releaseVelocity([{ t: 0, y: 0 }, { t: 50, y: 50 }])).toBeCloseTo(1000);
    expect(releaseVelocity([{ t: 0, y: 100 }, { t: 50, y: 50 }])).toBeCloseTo(-1000);
  });

  it("uses only the last 100ms, ignoring an older slow stretch", () => {
    const samples = [
      { t: 0, y: 0 },
      { t: 200, y: 2 }, // slow, outside the window
      { t: 300, y: 10 },
      { t: 350, y: 60 },
      { t: 400, y: 110 },
    ];
    // window starts at t=300 → (110 - 10) / 100ms
    expect(releaseVelocity(samples)).toBeCloseTo(1000);
  });

  it("is 0 when the samples share a timestamp", () => {
    expect(releaseVelocity([{ t: 5, y: 0 }, { t: 5, y: 40 }])).toBe(0);
  });
});

describe("SpringDriver", () => {
  let frames: Map<number, FrameRequestCallback>;
  let nextId: number;
  let clock: number;

  /** Run one pending frame at clock + ms. */
  function frame(ms = 1000 / 60) {
    clock += ms;
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach((cb) => cb(clock));
  }

  function runUntilIdle(max = 600) {
    for (let i = 0; i < max && frames.size; i++) frame();
  }

  beforeEach(() => {
    frames = new Map();
    nextId = 1;
    clock = 1000;
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn((cb: FrameRequestCallback) => {
        const id = nextId++;
        frames.set(id, cb);
        return id;
      }),
    );
    vi.stubGlobal("cancelAnimationFrame", vi.fn((id: number) => frames.delete(id)));
    vi.spyOn(performance, "now").mockImplementation(() => clock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("set jumps, paints and stops", () => {
    const paint = vi.fn();
    const d = new SpringDriver(paint);
    d.set(42);
    expect(d.value).toBe(42);
    expect(d.velocity).toBe(0);
    expect(paint).toHaveBeenLastCalledWith(42);
    expect(d.running).toBe(false);
  });

  it("springs to the target, paints the exact target last and calls onRest once", () => {
    const paint = vi.fn();
    const onRest = vi.fn();
    const d = new SpringDriver(paint);
    d.set(300);
    d.to(0, SPRING_TAP, undefined, onRest);
    expect(d.running).toBe(true);
    frame();
    expect(d.value).toBeLessThan(300);
    expect(d.value).toBeGreaterThan(0);
    expect(onRest).not.toHaveBeenCalled();
    runUntilIdle();
    expect(d.running).toBe(false);
    expect(d.value).toBe(0);
    expect(d.velocity).toBe(0);
    expect(paint).toHaveBeenLastCalledWith(0);
    expect(onRest).toHaveBeenCalledTimes(1);
    frame();
    expect(onRest).toHaveBeenCalledTimes(1);
  });

  it("retargeting mid-flight drops the old onRest and carries on from where it is", () => {
    const paint = vi.fn();
    const first = vi.fn();
    const second = vi.fn();
    const d = new SpringDriver(paint);
    d.set(0);
    d.to(400, SPRING_TAP, undefined, first);
    for (let i = 0; i < 6; i++) frame();
    const at = d.value;
    const speed = d.velocity;
    expect(at).toBeGreaterThan(0);
    expect(at).toBeLessThan(400);
    expect(speed).toBeGreaterThan(0);

    d.to(0, SPRING_TAP, undefined, second);
    // still a single frame loop, and no jump: state is untouched until the next frame
    expect(frames.size).toBe(1);
    expect(d.value).toBe(at);
    expect(d.velocity).toBe(speed);
    frame();
    // it keeps its momentum for a moment rather than snapping back
    expect(Math.abs(d.value - at)).toBeLessThan(speed / 60 + 1);

    runUntilIdle();
    expect(d.value).toBe(0);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("hands over a release velocity when given one", () => {
    const d = new SpringDriver(() => {});
    d.set(100);
    d.to(100, SPRING_FLICK, 2000);
    expect(d.velocity).toBe(2000);
    frame();
    expect(d.value).toBeGreaterThan(100);
  });

  it("stop cancels the frame and the pending onRest", () => {
    const onRest = vi.fn();
    const d = new SpringDriver(() => {});
    d.set(100);
    d.to(0, SPRING_TAP, undefined, onRest);
    frame();
    d.stop();
    expect(d.running).toBe(false);
    expect(frames.size).toBe(0);
    runUntilIdle();
    expect(onRest).not.toHaveBeenCalled();
  });

  it("caps a long stall so a background tab doesn't fling it", () => {
    const d = new SpringDriver(() => {});
    d.set(0);
    d.to(100, SPRING_FLICK);
    frame(5000);
    // a 5s gap counts as 0.1s, so it hasn't settled yet
    expect(d.running).toBe(true);
    expect(d.value).toBeLessThan(100);
  });
});
