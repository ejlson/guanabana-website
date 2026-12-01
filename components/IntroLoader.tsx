import { INTRO_KEY, INTRO_MAX_MS, INTRO_MIN_MS, INTRO_OUT_MS } from "./introLoaderData";
import { PT_KEY } from "./pageTransitionData";
import s from "./IntroLoader.module.css";

/* The first-visit loader ("I · The G fills up" on the loading-screen design canvas):
   green skin, a thin cream outline of the G that fills with cream from the bottom,
   then the green fades away onto the page, which is fully rendered underneath.

   It plays once per browser session, on whichever page the visitor lands on. Everything
   runs in the inline script below, before the page first paints and without waiting for
   React, so there is no flash and a tap still skips it on a slow phone. Without JavaScript
   nothing is set and the loader stays hidden. <html data-intro> drives the CSS:
   "play" while the G fills, "out" while the green fades, then removed. */

/**
 * Runs inline, so it must stand alone: no imports, no closures over module scope.
 * Plays only when this is the session's first page, the visitor did not arrive through the
 * page curtain, and less motion is not asked for. Takes the loader down once the G has
 * filled and the page has loaded, at `max` whatever happens, or at once on any tap, click,
 * scroll or key press. Times count from the start of the navigation (performance.now).
 */
function intro(key: string, curtainKey: string, min: number, max: number, out: number) {
  const h = document.documentElement;
  try {
    if (
      sessionStorage.getItem(key) ||
      sessionStorage.getItem(curtainKey) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    sessionStorage.setItem(key, "1");
  } catch (e) {
    return;
  }
  h.setAttribute("data-intro", "play");

  const skips = ["pointerdown", "keydown", "wheel", "touchstart"];
  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    skips.forEach((t) => removeEventListener(t, close));
    removeEventListener("load", onLoad);
    if (h.getAttribute("data-intro") !== "play") return;
    h.setAttribute("data-intro", "out");
    setTimeout(() => {
      if (h.getAttribute("data-intro") === "out") h.removeAttribute("data-intro");
    }, out);
  };
  const onLoad = () => setTimeout(close, Math.max(0, min - performance.now()));

  skips.forEach((t) => addEventListener(t, close, { passive: true }));
  if (document.readyState === "complete") onLoad();
  else addEventListener("load", onLoad);
  setTimeout(close, Math.max(0, max - performance.now()));
  // Restored from the back/forward cache mid-intro: show the page, not a frozen loader.
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    done = true;
    h.removeAttribute("data-intro");
  });
}

const PLAY = `(${intro.toString()})(${[INTRO_KEY, PT_KEY, INTRO_MIN_MS, INTRO_MAX_MS, INTRO_OUT_MS]
  .map((v) => JSON.stringify(v))
  .join(",")});`;

/** The Guanabana G from the brand pack's wordmark (public/brand/guanabana-g.svg). */
const G_PATH =
  "M91.69,18.49c3.22,0,6.49.62,8.26,1.14l3.9-1.04.83,14.49h-.36c-.62-6.03-4.16-14.13-12.26-14.13-8.57,0-9.77,10.54-9.77,18.08s1.19,18.08,9.77,18.08c1.19,0,2.29-.16,3.32-.47v-7.38c0-6.29,0-8.83-5.09-8.83v-.36h19.27v.36c-3.53,0-4,1.97-4,6.65v10.39l-4-1.04c-2.23.52-6.6,1.14-9.87,1.14-11.17,0-20.83-7.64-20.83-18.54s9.66-18.54,20.83-18.54Z";

export function IntroLoader() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: PLAY }} />
      <div className={s.intro} id="intro-loader" aria-hidden="true">
        <svg className={s.mark} viewBox="69.5 17 36.5 40" width="110" height="122">
          <defs>
            <clipPath id="intro-fill">
              <rect className={s.level} x="69.5" y="17" width="36.5" height="40" />
            </clipPath>
          </defs>
          <path className={s.outline} d={G_PATH} />
          <path className={s.fill} d={G_PATH} clipPath="url(#intro-fill)" />
        </svg>
      </div>
    </>
  );
}
