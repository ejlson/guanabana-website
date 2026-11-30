"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CHRISTMAS } from "@/lib/christmas";
import { CHRISTMAS_PHOTO, CHRISTMAS_PROMO_KEY, isPromoLive, PROMO_DELAY_MS } from "@/lib/christmasPromo";
import { SITE } from "@/lib/site";
import { btn, Roll, Seed } from "./Buttons";
import s from "./ChristmasPromo.module.css";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Must match the exit animation in ChristmasPromo.module.css. */
const LEAVE_MS = 200;
/** How often to look again while another dialog is open. */
const RETRY_MS = 500;

/** Another dialog (a phone nav menu, say) is open: the pop-up waits rather than stacking over it. */
const otherDialogOpen = () => document.querySelector('[aria-modal="true"]') !== null;
const reducedMotion = () => window.matchMedia?.(REDUCED_MOTION_QUERY).matches ?? false;

/** Remember that the pop-up has been seen this visit, so it doesn't open by itself again. */
function markSeen() {
  try {
    sessionStorage.setItem(CHRISTMAS_PROMO_KEY, "1");
  } catch {
    // Storage blocked: opening once is still fine.
  }
}

/**
 * The Christmas pop-up on Home and the corner sticker that reopens it. Renders
 * nothing until the browser has checked the date, and nothing out of season.
 * The pop-up opens by itself once per visit, PROMO_DELAY_MS after Home loads.
 */
export function ChristmasPromo() {
  const [live, setLive] = useState(false);
  const [open, setOpen] = useState(false);
  // After closing, the dialog stays mounted (inert, hidden) just long enough to fade out.
  const [leaving, setLeaving] = useState(false);
  const miniRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  // Set once the pop-up has opened this visit, so a pending automatic open never reopens it.
  const seenRef = useRef(false);

  useEffect(() => {
    setLive(isPromoLive());
  }, []);

  const show = useCallback(() => {
    seenRef.current = true;
    markSeen();
    setLeaving(false);
    setOpen(true);
  }, []);

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    setLeaving(!reducedMotion());
    if (returnFocus) miniRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => setLeaving(false), LEAVE_MS);
    return () => window.clearTimeout(t);
  }, [leaving]);

  // Open by itself once per visit.
  useEffect(() => {
    if (!live) return;
    try {
      if (sessionStorage.getItem(CHRISTMAS_PROMO_KEY)) return;
    } catch {
      return; // Storage blocked: it couldn't stop reopening on every visit, so leave it to the sticker.
    }
    let timer = 0;
    const attempt = () => {
      if (seenRef.current) return; // Already opened from the sticker.
      if (otherDialogOpen()) {
        timer = window.setTimeout(attempt, RETRY_MS);
        return;
      }
      show();
    };
    timer = window.setTimeout(attempt, PROMO_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [live, show]);

  // While open: lock page scroll, move focus to ×, trap Tab, close on Esc.
  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const focusables = () =>
      Array.from(dialog?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  if (!live) return null;

  return (
    <>
      <button
        ref={miniRef}
        type="button"
        className={s.mini}
        aria-haspopup="dialog"
        aria-label="Christmas at Guanabana: see the offer"
        onClick={show}
      >
        <span aria-hidden="true">
          Island
          <br />
          Christmas
        </span>
      </button>

      {/* Rendered on <body>, above the header and the hero. */}
      {(open || leaving) &&
        createPortal(
          <div
            ref={dialogRef}
            className={`${s.root} ${open ? "" : s.leaving}`}
            role={open ? "dialog" : undefined}
            aria-modal={open ? "true" : undefined}
            aria-labelledby={open ? titleId : undefined}
            aria-hidden={open ? undefined : "true"}
            inert={!open}
          >
            <div className={s.veil} aria-hidden="true" onClick={() => close()} />
            <div className={`${s.card} ${btn.onLight}`}>
              <div className={s.leaves} aria-hidden="true">
                <img className={s.leafSalmon} src="/brand/leaf-salmon.svg" alt="" />
                <img className={s.leafHeli} src="/brand/leaf-heliconia-orange.svg" alt="" />
                <img className={s.leafSplit} src="/brand/leaf-banana-split-plum.svg" alt="" />
              </div>

              <div className={s.media}>
                <div className={s.arch}>
                  <img
                    src={CHRISTMAS_PHOTO.src}
                    alt={CHRISTMAS_PHOTO.alt}
                    width={CHRISTMAS_PHOTO.width}
                    height={CHRISTMAS_PHOTO.height}
                  />
                </div>
                <img className={s.seal} src="/brand/guanabana-g-boxed-cream.svg" alt="" aria-hidden="true" />
              </div>

              <div className={s.body}>
                <p className={s.kicker}>Christmas at Guanabana</p>
                <h2 id={titleId} className={s.title}>
                  {CHRISTMAS.title}
                </h2>
                <p className={s.price}>
                  <b>{CHRISTMAS.price}</b> <span>a head · {CHRISTMAS.included.toLowerCase()}</span>
                </p>
                <p className={s.text}>
                  Starters, jerk-seasoned roasts with all the trimmings, island mains and desserts, all halal.{" "}
                  <span className={s.wide}>For family, friends and office parties.</span>
                </p>
                <span className={s.vine} aria-hidden="true" />
                <div className={s.actions}>
                  <a className={btn.seed} href={SITE.bookingUrl} target="_blank" rel="noopener noreferrer">
                    <Roll>Book a table</Roll>
                    <Seed />{" "}
                    <span className="visually-hidden">on OpenTable (opens in a new tab)</span>
                  </a>
                  <a className={s.link} href="/christmas">
                    <span>See the Christmas menu</span>
                    <Seed />
                  </a>
                </div>
                <p className={s.small}>
                  Pre-order only. For groups, email{" "}
                  <a href={`mailto:${SITE.email.bookings}`}>{SITE.email.bookings}</a> or call{" "}
                  <a href={`tel:${SITE.phone.tel}`}>{SITE.phone.display}</a>.
                </p>
              </div>

              <button ref={closeRef} type="button" className={s.close} aria-label="Close" onClick={() => close()}>
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
