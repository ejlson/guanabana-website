"use client";

import { useEffect } from "react";
import { PT_IN_MS, PT_KEY, PT_OUT_MS } from "./pageTransitionData";

/* Plays the page curtain (see PageTransition.tsx): swipes it down when a link to another
   page on the site is followed, then carries it off the bottom on the page we arrive at. */

/** The link a click should play the curtain for, or null to leave the click alone. */
function linkFor(e: MouseEvent): URL | null {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const a = (e.target as Element | null)?.closest?.("a[href]");
  if (!(a instanceof HTMLAnchorElement)) return null;
  if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return null;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return null;
  if (url.pathname === location.pathname) return null; // same page, or a #link on it
  return url;
}

/** Where the curtain looks for the page's content: the header, each part of <main>, top-level sections. */
const SEEDS = "header, main > *, #pt-page > section, #pt-page > div > section";

/**
 * Marks the page's content on screen with data-pt-item, in reading order, so the CSS can
 * shrink it (leaving) or bring it in (arriving). A block as wide as the window is never
 * marked: moving it would bare the edges of the page, so its children are looked at instead.
 * Returns a function that takes the marks off again.
 */
function markContent(): () => void {
  const page = document.getElementById("pt-page");
  if (!page) return () => {};
  const vw = document.documentElement.clientWidth;
  const marked: HTMLElement[] = [];
  const visit = (el: Element, depth: number) => {
    if (!(el instanceof HTMLElement) || marked.length >= 40) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.bottom < 0 || r.top > window.innerHeight) return; // hidden or off screen
    if (r.width >= vw - 2) {
      if (depth < 5) for (const c of el.children) visit(c, depth + 1);
      return;
    }
    if (marked.some((m) => m.contains(el) || el.contains(m))) return;
    el.setAttribute("data-pt-item", "");
    el.style.setProperty("--pt-i", String(Math.min(marked.length, 8)));
    marked.push(el);
  };
  page.querySelectorAll(SEEDS).forEach((el) => visit(el, 0));
  return () =>
    marked.forEach((el) => {
      el.removeAttribute("data-pt-item");
      el.style.removeProperty("--pt-i");
    });
}

export function PageTransitionController() {
  useEffect(() => {
    const html = document.documentElement;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
    const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Arrived through the curtain: send it on down and bring the page in.
    if (html.getAttribute("data-pt") === "hold") {
      const unmark = markContent();
      requestAnimationFrame(() => {
        html.setAttribute("data-pt", "in");
        later(() => {
          html.removeAttribute("data-pt");
          unmark();
        }, PT_IN_MS);
      });
    }

    let leaving = false;
    let unmarkLeaving = () => {};
    const onClick = (e: MouseEvent) => {
      if (leaving || reduce()) return;
      const url = linkFor(e);
      if (!url) return;
      e.preventDefault();
      leaving = true;
      unmarkLeaving = markContent();
      html.setAttribute("data-pt", "out");
      later(() => {
        try {
          sessionStorage.setItem(PT_KEY, String(Date.now()));
        } catch {}
        location.href = url.href;
      }, PT_OUT_MS);
    };

    // Coming back to this page from the back/forward cache: open it again.
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      leaving = false;
      html.removeAttribute("data-pt");
      unmarkLeaving();
    };

    document.addEventListener("click", onClick);
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("pageshow", onShow);
      timers.forEach(clearTimeout);
    };
  }, []);

  return null;
}
