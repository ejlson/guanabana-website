"use client";

import {
  type CSSProperties,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { CHRISTMAS } from "@/lib/christmas";
import {
  CHRISTMAS_PHOTO,
  CHRISTMAS_PROMO_KEY,
  isPromoLive,
  PROMO_DELAY_MS,
} from "@/lib/christmasPromo";
import { SITE } from "@/lib/site";
import { btn, Roll, Seed } from "./Buttons";
import s from "./ChristmasPromo.module.css";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Must match the exit animation in ChristmasPromo.module.css. */
const LEAVE_MS = 200;
/** How often to look again while another dialog is open. */
const RETRY_MS = 500;

/** Another dialog (a phone nav menu, say) is open: the pop-up waits rather than stacking over it. */
const otherDialogOpen = () =>
  document.querySelector('[aria-modal="true"]') !== null;
const reducedMotion = () =>
  window.matchMedia?.(REDUCED_MOTION_QUERY).matches ?? false;

/** Remember that the pop-up has been seen this visit, so it doesn't open by itself again. */
function markSeen() {
  try {
    sessionStorage.setItem(CHRISTMAS_PROMO_KEY, "1");
  } catch {
    // Storage blocked: opening once is still fine.
  }
}

/** Fairy-light bulbs wound round the palm trunk, bottom to top (the order they switch on): [cx, cy, colour]. */
const BULBS: [number, number, string][] = [
  [50, 80, "var(--brand-orange)"],
  [53, 73, "var(--brand-salmon)"],
  [49, 66, "var(--brand-cream)"],
  [53, 59, "var(--brand-orange)"],
  [47, 52, "var(--brand-salmon)"],
  [50, 45, "var(--brand-cream)"],
  [44, 38, "var(--brand-orange)"],
];

/** Where the fronds fan out from, at the top of the trunk. */
const CROWN: [number, number] = [45, 31];

/**
 * A chunky sticker-style palm frond along a quadratic curve from the crown, through `ctrl`,
 * to `tip`: a broad leaf, widest about 40% out, with three V notches cut into the edge that
 * hangs lower. Returns the outline and the midrib, rounded to keep the markup small.
 */
function frond(ctrl: [number, number], tip: [number, number], width: number) {
  const [x0, y0] = CROWN;
  const at = (t: number) => {
    const u = 1 - t;
    return [
      u * u * x0 + 2 * u * t * ctrl[0] + t * t * tip[0],
      u * u * y0 + 2 * u * t * ctrl[1] + t * t * tip[1],
    ];
  };
  const tangent = (t: number) => {
    const dx = 2 * (1 - t) * (ctrl[0] - x0) + 2 * t * (tip[0] - ctrl[0]);
    const dy = 2 * (1 - t) * (ctrl[1] - y0) + 2 * t * (tip[1] - ctrl[1]);
    const len = Math.hypot(dx, dy) || 1;
    return [dx / len, dy / len];
  };
  const r = (n: number) => Math.round(n * 10) / 10;
  const STEPS = 24;
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    const [x, y] = at(t);
    const [tx, ty] = tangent(t);
    const w = width * Math.sin(Math.PI * t ** 0.75) * (1 - 0.2 * t);
    left.push([x - ty * w, y + tx * w]);
    right.push([x + ty * w, y - tx * w]);
  }
  // Notch whichever edge hangs lower: a V back towards the midrib at three points.
  const sumY = (pts: [number, number][]) => pts.reduce((a, p) => a + p[1], 0);
  const notch = (pts: [number, number][]) =>
    pts.flatMap((p, i): [number, number][] => {
      if (![8, 13, 18].includes(i)) return [p];
      const [x, y] = at(i / STEPS + 0.01);
      return [p, [p[0] * 0.25 + x * 0.75, p[1] * 0.25 + y * 0.75]];
    });
  const leftLower = sumY(left) > sumY(right);
  const edgeA = leftLower ? notch(left) : left;
  const edgeB = leftLower ? right : notch(right);
  const outline =
    "M" + [...edgeA, ...edgeB.reverse()].map(([x, y]) => `${r(x)} ${r(y)}`).join(" L") + "Z";
  const rib = `M${x0} ${y0} Q ${ctrl[0]} ${ctrl[1]} ${tip[0]} ${tip[1]}`;
  return { outline, rib };
}

/** Back fronds (sage) first, then the front ones (leaf green) that droop over them. */
const FRONDS = [
  { ...frond([36, 10], [18, 14], 7.5), fill: "var(--brand-sage)" },
  { ...frond([55, 9], [72, 14], 7.5), fill: "var(--brand-sage)" },
  { ...frond([24, 16], [5, 42], 7.5), fill: "var(--brand-leaf)" },
  { ...frond([66, 16], [86, 43], 7.5), fill: "var(--brand-leaf)" },
  { ...frond([36, 26], [27, 54], 5.5), fill: "var(--brand-leaf)" },
  { ...frond([56, 25], [64, 54], 5.5), fill: "var(--brand-leaf)" },
];

/** The sticker's picture: a palm in fairy lights with a star on top, on a snow-capped sand mound. */
function IslandTree() {
  const ink = "var(--ink-deep)";
  return (
    <svg className={s.tree} viewBox="0 0 90 90" focusable="false">
      <path
        d="M-4 92 Q 45 70 94 92 Z"
        fill="var(--brand-salmon)"
        stroke={ink}
        strokeWidth="1.5"
      />
      <path
        d="M-4 92 Q 45 70 94 92 L94 97 Q 86 92 78 92 Q 74 96 70 92 Q 60 88 52 88 Q 46 92 40 88 Q 34 87 28 89 Q 22 94 16 91 Q 8 92 -4 97 Z"
        fill="var(--brand-cream)"
        stroke={ink}
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <g className={s.palm}>
        <path
          d="M50 84 Q 52 56 45 31"
          fill="none"
          stroke="#c7866a"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M50 84 Q 52 56 45 31"
          fill="none"
          stroke={ink}
          strokeWidth="5"
          strokeDasharray="1 5"
          opacity="0.35"
        />
        <g stroke={ink} strokeLinejoin="round" strokeLinecap="round">
          {FRONDS.map(({ outline, rib, fill }) => (
            <g key={outline}>
              <path d={outline} fill={fill} strokeWidth="1.2" />
              <path
                d={rib}
                fill="none"
                stroke="var(--brand-cream)"
                strokeWidth="0.7"
                opacity="0.55"
              />
            </g>
          ))}
        </g>
        <g fill="#7a4a32" stroke={ink} strokeWidth="0.7">
          <circle cx="42.6" cy="33.4" r="2.1" />
          <circle cx="47.6" cy="33.2" r="2.1" />
          <circle cx="45.2" cy="35.6" r="2.1" />
        </g>
        <path
          d="M44 38 Q 52 44 47 50 Q 54 58 49 66 Q 55 72 50 80"
          fill="none"
          stroke={ink}
          strokeWidth="0.8"
        />
        <g className={s.lights}>
          {BULBS.map(([cx, cy, fill], i) => (
            <circle
              key={`${cx}-${cy}`}
              className={s.bulb}
              style={{ "--i": i } as CSSProperties}
              cx={cx}
              cy={cy}
              r="2.4"
              fill={fill}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}

/** A cream four-point sparkle on the arch's left edge. */
function ArchSparkle() {
  return (
    <svg className={s.miniSparkle} viewBox="0 0 24 24" focusable="false">
      <polygon
        points="12,1 14.2,9.8 23,12 14.2,14.2 12,23 9.8,14.2 1,12 9.8,9.8"
        fill="var(--brand-cream)"
        stroke="var(--ink-deep)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The orange star perched on the arch's top-right edge. */
function ArchStar() {
  return (
    <svg className={s.miniStar} viewBox="0 0 24 24" focusable="false">
      <polygon
        points="12,1.5 14.9,8.6 22.5,9 16.6,13.8 18.6,21.2 12,17 5.4,21.2 7.4,13.8 1.5,9 9.1,8.6"
        fill="var(--brand-orange)"
        stroke="var(--ink-deep)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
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
      // Wait for another dialog, or for the first-visit loader (IntroLoader) to go.
      if (
        otherDialogOpen() ||
        document.documentElement.hasAttribute("data-intro")
      ) {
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
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled])",
        ) ?? [],
      );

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
        aria-label={`${CHRISTMAS.title}, ${CHRISTMAS.price} a head: see the offer`}
        onClick={show}
      >
        <span className={s.miniSky} aria-hidden="true">
          <IslandTree />
        </span>
        <span aria-hidden="true">
          <ArchStar />
          <ArchSparkle />
        </span>
        <span className={s.miniLabel} aria-hidden="true">
          <span className={s.miniTitle}>
            Island
            <br />
            Christmas
          </span>
          <span className={s.miniPrice}>{CHRISTMAS.price} a head</span>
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
            <div
              className={s.veil}
              aria-hidden="true"
              onClick={() => close()}
            />
            <div className={`${s.card} ${btn.onLight}`}>
              <div className={s.leaves} aria-hidden="true">
                <img
                  className={s.leafSalmon}
                  src="/brand/leaf-salmon.svg"
                  alt=""
                />
                <img
                  className={s.leafHeli}
                  src="/brand/leaf-heliconia-orange.svg"
                  alt=""
                />
                <img
                  className={s.leafSplit}
                  src="/brand/leaf-banana-split-plum.svg"
                  alt=""
                />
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
                <img
                  className={s.seal}
                  src="/brand/guanabana-g-boxed-cream.svg"
                  alt=""
                  aria-hidden="true"
                />
              </div>

              <div className={s.body}>
                <p className={s.kicker}>Christmas at Guanabana</p>
                <h2 id={titleId} className={s.title}>
                  {CHRISTMAS.title}
                </h2>
                <p className={s.price}>
                  <b>{CHRISTMAS.price}</b>{" "}
                  <span>a head · {CHRISTMAS.included.toLowerCase()}</span>
                </p>
                <p className={s.text}>
                  Starters, jerk-seasoned roasts with all the trimmings, island
                  mains and desserts, all halal.{" "}
                  <span className={s.wide}>
                    For family, friends and office parties.
                  </span>
                </p>
                <span className={s.vine} aria-hidden="true" />
                <div className={s.actions}>
                  <a
                    className={btn.seed}
                    href={SITE.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Roll>Book a table</Roll>
                    <Seed />{" "}
                    <span className="visually-hidden">
                      on OpenTable (opens in a new tab)
                    </span>
                  </a>
                  <a className={s.link} href="/christmas">
                    <span>See the Christmas menu</span>
                    <Seed />
                  </a>
                </div>
                <p className={s.small}>
                  Pre-order only. For groups, email{" "}
                  <a href={`mailto:${SITE.email.bookings}`}>
                    {SITE.email.bookings}
                  </a>{" "}
                  or call{" "}
                  <a href={`tel:${SITE.phone.tel}`}>{SITE.phone.display}</a>.
                </p>
              </div>

              <button
                ref={closeRef}
                type="button"
                className={s.close}
                aria-label="Close"
                onClick={() => close()}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M2 2l12 12M14 2L2 14"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
