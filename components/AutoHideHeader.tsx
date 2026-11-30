"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/** Always shown this close to the top of the page. */
const SHOW_NEAR_TOP = 80;
/** Scroll this far in one direction before the header reacts, so small jitters don't flicker it. */
const NUDGE = 6;

/** A page header that slides away while scrolling down and comes back on scrolling up.
    It is always shown near the top of the page and whenever focus is inside it, so Tab
    never lands on a hidden link. The slide itself is CSS (`data-hidden`), which drops
    the animation for reduced motion. Lenis drives the real window scroll, so plain
    scroll events and `scrollY` are enough. */
export function AutoHideHeader({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (y <= SHOW_NEAR_TOP || ref.current?.contains(document.activeElement)) setHidden(false);
      else if (y > last + NUDGE) setHidden(true);
      else if (y < last - NUDGE) setHidden(false);
      else return; // keep measuring from the last point it reacted to
      last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header ref={ref} className={className} data-hidden={hidden || undefined} onFocus={() => setHidden(false)}>
      {children}
    </header>
  );
}
