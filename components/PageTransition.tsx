import type { ReactNode } from "react";
import { PageTransitionController } from "./PageTransitionController";
import { PT_KEY } from "./pageTransitionData";
import s from "./PageTransition.module.css";

/* The curtain that plays between pages (after the Kombu reference).
   Leaving: a plum screen with the wordmark in the middle swipes down from the top,
   while the content under it eases down a touch and dims (parallax).
   Arriving: the screen carries on down and off the bottom, and the new page's
   content drops in from above behind it, following the swipe down.

   The site is static pages joined by plain links, so this works across full page loads:
   the controller stores that a transition is under way in sessionStorage, and the inline
   script below closes the curtain on the new page before it first paints, so there is no
   flash. Only <html data-pt> changes (hence suppressHydrationWarning on <html>); nothing
   React renders is touched. Nothing plays when less motion is asked for. */

/** Runs before the page paints: if we arrived through the curtain, show it already closed. */
const ARRIVE = `(function(){try{var k=${JSON.stringify(PT_KEY)},d=sessionStorage.getItem(k);if(!d)return;sessionStorage.removeItem(k);if(Date.now()-Number(d)>6000||matchMedia("(prefers-reduced-motion: reduce)").matches)return;var h=document.documentElement;h.setAttribute("data-pt","hold");setTimeout(function(){if(h.getAttribute("data-pt")==="hold")h.removeAttribute("data-pt")},3000)}catch(e){}})();`;

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <>
      <div className={s.curtain} id="pt-curtain" aria-hidden="true">
        <img className={s.logo} src="/brand/guanabana-wordmark-cream.svg" alt="" width={320} height={49} />
      </div>
      <script dangerouslySetInnerHTML={{ __html: ARRIVE }} />
      <div className={s.page} id="pt-page">
        {children}
      </div>
      <PageTransitionController />
    </>
  );
}
