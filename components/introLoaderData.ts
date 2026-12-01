/* Timing for the first-visit loader (IntroLoader.tsx). Times count from the start of the navigation. */

export const INTRO_KEY = "guanabana-intro";

/** The G takes this long to fill, after a short pause, in ms (matches the CSS). */
export const INTRO_MIN_MS = 1150;
/** Never hold the page longer than this, loaded or not, in ms. */
export const INTRO_MAX_MS = 2000;
/** The green fades away over this long, in ms (matches the CSS). */
export const INTRO_OUT_MS = 450;
