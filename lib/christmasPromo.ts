/**
 * The Christmas pop-up on Home and the corner sticker that reopens it
 * (the "Christmas pop-up" boards on the design canvas), done the same
 * way as Bintang's. The words come from lib/christmas.ts.
 *
 * Whether it is live is only ever decided in the browser, from the visitor's
 * clock (in an effect, after hydration): the site is a static export, so a
 * check at build or render time would freeze the answer.
 */
import { isChristmasSeason } from "./christmas";

/** Live through the Christmas season in lib/christmas.ts (1 Nov to 26 Dec, London time). */
export function isPromoLive(now: number = Date.now()) {
  return isChristmasSeason(new Date(now));
}

/** sessionStorage: set once the pop-up has opened this visit. */
export const CHRISTMAS_PROMO_KEY = "guanabana-xmas-2026";

/** How long Home shows before the pop-up opens by itself. */
export const PROMO_DELAY_MS = 1200;

/** The photo from the Christmas blog post ("Celebrate Christmas the Guanabana way"). */
export const CHRISTMAS_PHOTO = {
  src: "/blog/christmas-2025.webp",
  width: 1500,
  height: 2666,
  alt: "Guests celebrating under the skylight in the dining room",
};
