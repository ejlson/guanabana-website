"use client";

import { useEffect } from "react";
import b from "./Buttons.module.css";

/** Buttons whose fill pours from where the pointer crosses: the booking button, the flesh
    button, and any one-off look-alike marked data-ink-pour. The magnet stays booking-only. */
export const POUR = `.${b.seedBtn}, .${b.fleshBtn}, [data-ink-pour]`;

/** How far around a booking button the magnet reaches, in px. */
export const FIELD = 24;
/** Share of the pointer's offset the button follows, and the most it moves (px). */
const PULL = { x: 0.1, y: 0.15, maxX: 4, maxY: 3 };
/** The label leans a little further than the button. */
const LEAN = { x: 0.04, y: 0.06, maxX: 2, maxY: 1.5 };

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

/** Where the button leans for a pointer at (dx, dy) from its centre. */
export function pull(dx: number, dy: number) {
  return {
    button: { x: clamp(dx * PULL.x, PULL.maxX), y: clamp(dy * PULL.y, PULL.maxY) },
    label: { x: clamp(dx * LEAN.x, LEAN.maxX), y: clamp(dy * LEAN.y, LEAN.maxY) },
  };
}

/** The button's lean as drawn right now. The computed `translate` gives the value
    mid-transition; the inline style is the fallback where it isn't computed (jsdom). */
export function currentLean(el: HTMLElement) {
  const raw = getComputedStyle(el).translate || el.style.translate;
  if (!raw || raw === "none") return { x: 0, y: 0 };
  const [x = 0, y = 0] = raw.split(/\s+/).map((v) => parseFloat(v) || 0);
  return { x, y };
}

/** Motion for every "Book a table" button, mounted once in the root layout.
    - Ink pour (every POUR button): on the way in and out it records where the pointer crossed the edge
      (--fx / --fy), so the CSS ink spreads from, and drains back to, that side.
    - Magnetic pull: within FIELD px the button leans toward the pointer and the label
      leans a little more; leaving the field (or scrolling) springs them home. Only for
      a mouse or trackpad, and never when the visitor asks for reduced motion.
    Listeners are delegated from the document, so pages need no changes. */
export function BookingButtonMotion() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const buttons = document.getElementsByClassName(b.seedBtn) as HTMLCollectionOf<HTMLElement>;
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;

    const labelOf = (el: HTMLElement) => el.querySelector<HTMLElement>(`.${b.roll}`);

    const release = (el: HTMLElement) => {
      if (!el.hasAttribute("data-magnet")) return;
      el.removeAttribute("data-magnet");
      el.style.translate = "";
      const label = labelOf(el);
      if (label) label.style.translate = "";
    };
    const releaseAll = () => Array.from(buttons).forEach(release);

    const track = () => {
      frame = 0;
      if (!pointer) return;
      for (const el of Array.from(buttons)) {
        // The rect includes the lean as it is right now, mid-transition too; take that off
        // to measure from the resting spot, so the field edge never flickers on and off.
        const r = el.getBoundingClientRect();
        const off = currentLean(el);
        const left = r.left - off.x;
        const top = r.top - off.y;
        const inside =
          r.width > 0 &&
          pointer.x >= left - FIELD &&
          pointer.x <= left + r.width + FIELD &&
          pointer.y >= top - FIELD &&
          pointer.y <= top + r.height + FIELD;
        if (!inside) {
          release(el);
          continue;
        }
        const { button, label } = pull(pointer.x - (left + r.width / 2), pointer.y - (top + r.height / 2));
        el.setAttribute("data-magnet", "");
        el.style.translate = `${button.x}px ${button.y}px`;
        const l = labelOf(el);
        if (l) l.style.translate = `${label.x}px ${label.y}px`;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !fine.matches || reduce.matches) return;
      pointer = { x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(track);
    };

    // Ink pour: note the crossing point when the pointer enters or leaves a button.
    const onCross = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(POUR);
      if (!el || el.contains(e.relatedTarget as Node | null)) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      // A fast pointer can report a point well past the edge; pin it to the button's box.
      const pct = (v: number) => Math.max(0, Math.min(100, v * 100));
      el.style.setProperty("--fx", `${pct((e.clientX - r.left) / r.width)}%`);
      el.style.setProperty("--fy", `${pct((e.clientY - r.top) / r.height)}%`);
    };

    const onLeaveWindow = () => {
      pointer = null;
      releaseAll();
    };
    const onPrefChange = () => {
      if (!fine.matches || reduce.matches) onLeaveWindow();
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onCross, { passive: true });
    document.addEventListener("pointerout", onCross, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeaveWindow);
    // Capture, so scrolling inside a scrollable box (the Christmas pop-up) counts too.
    document.addEventListener("scroll", onLeaveWindow, { capture: true, passive: true });
    fine.addEventListener("change", onPrefChange);
    reduce.addEventListener("change", onPrefChange);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onCross);
      document.removeEventListener("pointerout", onCross);
      document.documentElement.removeEventListener("pointerleave", onLeaveWindow);
      document.removeEventListener("scroll", onLeaveWindow, { capture: true });
      fine.removeEventListener("change", onPrefChange);
      reduce.removeEventListener("change", onPrefChange);
      releaseAll();
    };
  }, []);

  return null;
}
