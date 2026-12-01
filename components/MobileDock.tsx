"use client";

import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import { openState, type OpenState } from "@/lib/hours";
import { DELIVEROO, NAV, SITE } from "@/lib/site";
import {
  project,
  releaseVelocity,
  rubberband,
  type Sample,
  SPRING_FADE,
  SPRING_FLICK,
  SPRING_TAP,
  SpringDriver,
} from "@/lib/spring";
import s from "./MobileDock.module.css";

/** Seasonal tags beside a link in the sheet. */
const TAGS: Partial<Record<string, string>> = { "/christmas": "Now booking" };
/** Movement before a press on the sheet becomes a drag (px). */
const DRAG_SLOP = 10;
/** Let go past this share of the sheet's height (after momentum) and it closes. */
const CLOSE_AT = 0.4;
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const OPEN_LABEL: Record<OpenState["state"], string> = { open: "Open now", soon: "Closing soon", closed: "Closed" };

type Drag = { id: number; startY: number; fromY: number; active: boolean; samples: Sample[] };

const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/** The phone navigation (below 1060px): a dock at the bottom of the screen, in thumb
    reach, with the menu button, Menu (the food menu) and Book a table. The menu button raises a
    plum sheet with every page plus hours, phone and directions.

    The sheet moves on a spring (lib/spring.ts): it follows the finger 1:1 when dragged,
    resists being pulled up, throws closed with the finger's speed, and can be caught
    and reversed mid-flight. One number, the sheet's offset, drives everything; CSS reads
    the open fraction as --p for the scrim, the icon's lines-to-cross morph and the
    links' stagger, so a half-dragged sheet shows a half-made cross. With reduced motion
    the same value fades the sheet in place instead of sliding it. */
export function MobileDock({ current }: { current?: string }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hours, setHours] = useState<OpenState | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const height = useRef(1);
  const reduced = useRef(false);
  const drag = useRef<Drag | null>(null);
  const swallowClick = useRef(false);
  /** Moved by a finger since it opened: with reduced motion it keeps sliding rather than snapping. */
  const dragged = useRef(false);

  const paint = (y: number) => {
    const h = height.current;
    const p = Math.min(1, Math.max(0, 1 - y / h));
    rootRef.current?.style.setProperty("--p", p.toFixed(4));
    const sheet = sheetRef.current;
    if (!sheet) return;
    // Reduced motion: the sheet stays put and fades, except under the finger.
    const slide = !reduced.current || dragged.current;
    sheet.style.transform = slide ? `translate3d(0, ${y}px, 0)` : "none";
    sheet.style.opacity = slide ? "" : String(p);
  };
  const driver = useRef<SpringDriver | null>(null);
  driver.current ??= new SpringDriver((y) => paint(y));

  const springFor = (flick: boolean) => (reduced.current ? SPRING_FADE : flick ? SPRING_FLICK : SPRING_TAP);

  const show = () => {
    setOpen(true);
    if (mounted) driver.current!.to(0, springFor(false)); // caught while closing: turn round
    else setMounted(true); // first frame placed in the layout effect below
  };

  const hide = (velocity?: number) => {
    drag.current = null; // a finger still down must not drag a closing sheet back up
    setOpen(false);
    // Focus inside a sheet that is going inert would fall to <body>: hand it back to the toggle.
    if (sheetRef.current?.contains(document.activeElement)) toggleRef.current?.focus({ preventScroll: true });
    driver.current!.to(height.current, springFor(velocity !== undefined), velocity, () => setMounted(false));
  };

  /** Gone at once, no animation: the dock itself has gone (wider screen, page restored from history). */
  const dismiss = () => {
    driver.current!.stop();
    drag.current = null;
    setOpen(false);
    setMounted(false);
  };

  // A fresh sheet starts below the screen, then springs up.
  useLayoutEffect(() => {
    if (!mounted) return;
    const sheet = sheetRef.current!;
    reduced.current = reducedMotion();
    height.current = sheet.offsetHeight + 24; // fully below the screen, shadow too
    dragged.current = false;
    // Short screens (small phones, landscape) scroll the sheet's own content instead, and
    // drags then start only from the grabber row.
    if (sheet.scrollHeight <= sheet.clientHeight) sheet.dataset.fits = "";
    else delete sheet.dataset.fits;
    driver.current!.set(height.current);
    driver.current!.to(0, springFor(false));
    setHours(openState(new Date()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  // While open: the page doesn't scroll (Lenis pauses too), Escape closes, Tab stays in the sheet.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheetRef.current?.querySelector<HTMLElement>("a[href]")?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        hide();
        toggleRef.current?.focus({ preventScroll: true });
      } else if (e.key === "Tab") {
        const items = [...(sheetRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])];
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        const inside = sheetRef.current?.contains(document.activeElement);
        if (e.shiftKey && (document.activeElement === first || !inside)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // The dock only exists below 1060px; a window widened past that (an iPad turned, a
  // desktop window resized) must not leave the page locked behind a sheet nobody can see.
  // The same goes for a page brought back from the back/forward cache with the sheet open.
  useEffect(() => {
    const narrow = window.matchMedia?.("(max-width: 1060px)");
    const onWidth = () => {
      if (narrow && !narrow.matches) dismiss();
    };
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) dismiss();
    };
    narrow?.addEventListener?.("change", onWidth);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      narrow?.removeEventListener?.("change", onWidth);
      window.removeEventListener("pageshow", onPageShow);
      driver.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- Dragging the sheet down ---- */

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || !open) return;
    // A sheet taller than the screen scrolls natively; then only the grabber row drags.
    const sheet = sheetRef.current;
    if (sheet && !("fits" in sheet.dataset) && !(e.target as Element).closest("[data-grab]")) return;
    swallowClick.current = false;
    drag.current = { id: e.pointerId, startY: e.clientY, fromY: driver.current!.value, active: false, samples: [] };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !open) return;
    if (!d.active) {
      if (Math.abs(e.clientY - d.startY) < DRAG_SLOP) return;
      // Caught: stop wherever it is on screen and follow from there, no jump.
      d.active = true;
      dragged.current = true;
      driver.current!.stop();
      d.fromY = driver.current!.value;
      d.startY = e.clientY;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // The pointer is already gone; the drag still ends on pointerup.
      }
    }
    const raw = d.fromY + (e.clientY - d.startY);
    const y = raw < 0 ? -rubberband(-raw, height.current) : raw;
    d.samples.push({ t: e.timeStamp, y: e.clientY });
    if (d.samples.length > 8) d.samples.shift();
    driver.current!.set(y);
  };

  const endDrag = (e: React.PointerEvent, cancelled: boolean) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.active || !open) return;
    // Swallow the click a drag can end with, but only that one: touch often sends none.
    swallowClick.current = true;
    setTimeout(() => (swallowClick.current = false), 400);
    const v = cancelled ? 0 : releaseVelocity(d.samples);
    const landing = driver.current!.value + project(v);
    if (!cancelled && landing > height.current * CLOSE_AT) hide(v);
    else driver.current!.to(0, springFor(true), v);
  };

  // A drag that ends over a link must not follow it.
  const onClickCapture = (e: React.MouseEvent) => {
    if (!swallowClick.current || e.detail === 0) return; // keyboard activation always goes through
    swallowClick.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div ref={rootRef} className={s.root} data-open={open || undefined}>
      {mounted && (
        <>
          <div className={s.scrim} aria-hidden="true" onClick={() => hide()} />
          <div
            ref={sheetRef}
            id="site-sheet"
            className={s.sheet}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            inert={!open}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(e) => endDrag(e, false)}
            onPointerCancel={(e) => endDrag(e, true)}
            onClickCapture={onClickCapture}
          >
            <span className={s.grabber} aria-hidden="true" data-grab="" />
            <div className={s.top} data-grab="">
              <p className={s.eyebrow}>Where to?</p>
              <button type="button" className={s.close} aria-label="Close menu" onClick={() => hide()}>
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" fill="none" />
                </svg>
              </button>
            </div>
            <nav aria-label="Site">
              <ul className={s.links}>
                {NAV.map((l, i) => (
                  <li key={l.href} style={{ "--i": i } as CSSProperties}>
                    <a className={s.link} href={l.href} aria-current={l.href === current ? "page" : undefined}>
                      <span className={s.linkLabel}>{l.label}</span>
                      {TAGS[l.href] ? (
                        <span className={s.tag}>{TAGS[l.href]}</span>
                      ) : (
                        <span className={s.arrow} aria-hidden="true">→</span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className={s.tiles} style={{ "--i": NAV.length } as CSSProperties}>
              <a className={s.tile} href="/contact">
                <span className={s.tileLabel}>{hours ? OPEN_LABEL[hours.state] : "Hours"}</span>
                <span className={s.tileValue}>{hours ? hours.detail.replace(/^./, (c) => c.toUpperCase()) : "Opening times"}</span>
              </a>
              <a className={s.tile} href={`tel:${SITE.phone.tel}`}>
                <span className={s.tileLabel}>Call</span>
                <span className={s.tileValue}>{SITE.phone.display}</span>
              </a>
              <a className={s.tile} href={SITE.mapsUrl}>
                <span className={s.tileLabel}>Find us</span>
                <span className={s.tileValue}>Directions</span>
              </a>
              <a className={s.tile} href={DELIVEROO.url}>
                <span className={s.tileLabel}>Delivery</span>
                <span className={`${s.tileValue} ${s.tileIconValue}`}>
                  <img src={DELIVEROO.icon} alt="" aria-hidden="true" width={18} height={18} />
                  {DELIVEROO.name}
                </span>
              </a>
            </div>
          </div>
        </>
      )}

      <div className={s.dock}>
        <button
          ref={toggleRef}
          type="button"
          className={s.toggle}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-sheet"
          onClick={() => (open ? hide() : show())}
        >
          <span className={s.bar} aria-hidden="true" />
          <span className={s.bar} aria-hidden="true" />
        </button>
        <a className={s.food} href="/menu" aria-current={current === "/menu" ? "page" : undefined}>
          Menu
        </a>
        <a className={s.book} href={SITE.bookPage}>
          Book a table
        </a>
      </div>
    </div>
  );
}
