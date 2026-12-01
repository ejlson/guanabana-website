/* Spring physics for the phone menu sheet, in Apple's two designer terms:
   `damping` (1 = settles with no overshoot, below 1 overshoots a little) and
   `response` (seconds to get most of the way there; not a fixed duration).
   Every animation starts from where the thing is on screen and keeps its speed,
   so the sheet can be grabbed or reversed at any moment without a jump. */

export type SpringParams = { damping: number; response: number };

/** A tap opens or closes the sheet: no bounce, because nothing was thrown. */
export const SPRING_TAP: SpringParams = { damping: 1, response: 0.38 };
/** A drag let go: a touch of overshoot, because the finger carried momentum. */
export const SPRING_FLICK: SpringParams = { damping: 0.82, response: 0.32 };
/** Reduced motion: a quick, plain fade (the value drives opacity, not position). */
export const SPRING_FADE: SpringParams = { damping: 1, response: 0.2 };

/** Close enough to the target, and slow enough, to call it settled (px, px/s). */
export const REST_DISTANCE = 0.5;
export const REST_SPEED = 8;

/** Advance a unit-mass spring by `dt` seconds. Fixed small substeps keep it stable
    whatever the frame rate. Returns the new position and velocity. */
export function stepSpring(
  x: number,
  v: number,
  target: number,
  { damping, response }: SpringParams,
  dt: number,
): [number, number] {
  const stiffness = (2 * Math.PI / response) ** 2;
  const friction = (4 * Math.PI * damping) / response;
  const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    const a = -stiffness * (x - target) - friction * v;
    v += a * h;
    x += v * h;
  }
  return [x, v];
}

export const atRest = (x: number, v: number, target: number) =>
  Math.abs(x - target) < REST_DISTANCE && Math.abs(v) < REST_SPEED;

/** How far a flick would carry on by itself, like scroll deceleration (Apple's
    projection from "Designing Fluid Interfaces"). Velocity in px/s, result in px. */
export function project(velocity: number, decelerationRate = 0.998): number {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/** Past an edge, follow the finger less and less the further it goes. */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

export type Sample = { t: number; y: number };

/** The finger's speed at release (px/s), from the moves in the last 100ms. */
export function releaseVelocity(samples: Sample[]): number {
  if (samples.length < 2) return 0;
  const last = samples[samples.length - 1];
  const first = samples.find((s) => last.t - s.t <= 100) ?? samples[0];
  const dt = last.t - first.t;
  return dt > 0 ? ((last.y - first.y) / dt) * 1000 : 0;
}

/** Drives one number with a spring on animation frames. `to` retargets from the
    current position and speed, so a new call mid-flight never jumps. */
export class SpringDriver {
  value = 0;
  velocity = 0;
  private target = 0;
  private params: SpringParams = SPRING_TAP;
  private frame = 0;
  private last = 0;
  private onRest: (() => void) | null = null;

  constructor(private readonly paint: (value: number) => void) {}

  get running() {
    return this.frame !== 0;
  }

  /** Jump straight to a value and stop (dragging, or the first frame). */
  set(value: number) {
    this.stop();
    this.value = value;
    this.velocity = 0;
    this.paint(value);
  }

  /** Spring to `target`. `velocity` (px/s) hands over the finger's speed; left out, the
      current speed carries on. `onRest` runs once it settles, unless retargeted first. */
  to(target: number, params: SpringParams, velocity?: number, onRest?: () => void) {
    this.target = target;
    this.params = params;
    if (velocity !== undefined) this.velocity = velocity;
    this.onRest = onRest ?? null;
    if (!this.frame) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  stop() {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.onRest = null;
  }

  private tick = (now: number) => {
    // Dropped frames still advance real time (substeps keep it stable), so a slow phone
    // finishes on time; only a long stall (a background tab) is capped.
    const dt = Math.min(Math.max(now - this.last, 0) / 1000, 0.1);
    this.last = now;
    [this.value, this.velocity] = stepSpring(this.value, this.velocity, this.target, this.params, dt);
    if (atRest(this.value, this.velocity, this.target)) {
      this.value = this.target;
      this.velocity = 0;
      this.frame = 0;
      this.paint(this.value);
      const done = this.onRest;
      this.onRest = null;
      done?.();
      return;
    }
    this.paint(this.value);
    this.frame = requestAnimationFrame(this.tick);
  };
}
