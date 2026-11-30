"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/** Where Lenis never smooths the wheel: open dialogs and anything opted out. */
const PREVENT = '[role="dialog"], dialog[open], [aria-modal="true"], [data-lenis-prevent]';

/** Keys the browser scrolls the page with; a jump by any of them must win over a glide. */
const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

/** Lenis smooth scrolling for the whole site, mounted once in the root layout.
    - Off for anyone who asks for reduced motion (the page scrolls natively), and it
      follows that setting if it changes while the page is open.
    - Dialogs and anything marked data-lenis-prevent are never smoothed; a sideways
      scroller marks itself data-lenis-prevent-horizontal so trackpad swipes stay native.
    - Hash links keep the browser's own jump (the menu's Food / Drinks / Party switch
      listens for that hashchange, and Lenis's anchor handling would skip it). A glide
      still in flight would drag the page back after such a jump, so a hash link, a
      hashchange or a scroll key first cancels the glide.
    - A page scroll lock (body overflow: hidden, as the pop-up sets) pauses Lenis.
    - Touch keeps native scrolling (Lenis default), so phones feel like phones. */
export function SmoothScroll() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;

    const locked = () => document.body.style.overflow === "hidden";
    const syncLock = () => {
      if (!lenis) return;
      if (locked()) lenis.stop();
      else lenis.start();
    };
    // stop() then start() drops any glide in flight (Lenis resets its target to the
    // real scroll position); a locked page stays stopped.
    const cancelGlide = () => {
      if (!lenis || locked()) return;
      lenis.stop();
      lenis.start();
    };

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement)) return;
      const url = new URL(a.href, location.href);
      if (url.hash && url.origin === location.origin && url.pathname === location.pathname && url.search === location.search) cancelGlide();
    };
    const onKey = (e: KeyboardEvent) => {
      if (!SCROLL_KEYS.has(e.key)) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest?.("input, textarea, select, [contenteditable]")) return;
      cancelGlide();
    };
    const lockWatch = new MutationObserver(syncLock);

    const sync = () => {
      if (media.matches) {
        lenis?.destroy();
        lenis = null;
      } else if (!lenis) {
        lenis = new Lenis({
          autoRaf: true,
          lerp: 0.1,
          stopInertiaOnNavigate: true,
          prevent: (node) => node.closest(PREVENT) !== null,
        });
        syncLock();
      }
    };

    sync();
    media.addEventListener("change", sync);
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey, true);
    window.addEventListener("hashchange", cancelGlide);
    lockWatch.observe(document.body, { attributes: true, attributeFilter: ["style"] });
    return () => {
      media.removeEventListener("change", sync);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("hashchange", cancelGlide);
      lockWatch.disconnect();
      lenis?.destroy();
    };
  }, []);

  return null;
}
