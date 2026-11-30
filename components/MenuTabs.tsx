"use client";

import { type KeyboardEvent, type ReactNode, type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./MenuPage.module.css";

/* The sliding "thumb" of the switch, in the manner of an iOS segmented control. One dark pill
   (with a cream copy of the labels) lies over the whole track and is clipped down to the
   active tab; a spring moves the clip's left and right edges. So the text turns cream exactly
   where the pill covers it, and a click mid-slide redirects the pill from where it is, at the
   speed it has. Spring: damping ratio ≈ 0.9 (a hair of overshoot), settles in about 0.3s. */
const STIFFNESS = 450;
const DAMPING = 38;
const PRESS_SCALE = 0.96;

type Edge = { x: number; v: number; to: number };

const reducedMotion = () => typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useThumb(activeIndex: number, track: RefObject<HTMLDivElement | null>, tabs: RefObject<(HTMLButtonElement | null)[]>) {
  const thumb = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const state = useRef<{ l: Edge; r: Edge; w: number; top: number; bottom: number } | null>(null);
  const frame = useRef(0);
  const indexRef = useRef(activeIndex);
  indexRef.current = activeIndex;

  const paint = useCallback(() => {
    const st = state.current;
    if (!st || !thumb.current) return;
    thumb.current.style.clipPath = `inset(${st.top}px ${st.w - st.r.x}px ${st.bottom}px ${st.l.x}px round 999px)`;
  }, []);

  // Reads the tabs' positions (on mount and on resize only, never per frame) and goes straight there.
  const measure = useCallback(() => {
    const el = track.current;
    const btns = tabs.current;
    const btn = btns?.[indexRef.current];
    if (!el || !btn || !btns) return;
    btns.forEach((b, i) => {
      const span = labels.current[i];
      if (!b || !span) return;
      span.style.left = `${b.offsetLeft}px`;
      span.style.top = `${b.offsetTop}px`;
      span.style.width = `${b.offsetWidth}px`;
      span.style.height = `${b.offsetHeight}px`;
    });
    const l = btn.offsetLeft;
    const r = l + btn.offsetWidth;
    cancelAnimationFrame(frame.current);
    state.current = {
      l: { x: l, v: 0, to: l },
      r: { x: r, v: 0, to: r },
      w: el.offsetWidth,
      top: btn.offsetTop,
      bottom: el.offsetHeight - btn.offsetTop - btn.offsetHeight,
    };
    paint();
    el.dataset.thumb = "";
  }, [paint, track, tabs]);

  useLayoutEffect(() => {
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measure());
    if (track.current) ro.observe(track.current);
    tabs.current?.forEach((b) => b && ro.observe(b));
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [measure, track, tabs]);

  // A new tab: retarget the spring from wherever the pill is now, keeping its velocity.
  useLayoutEffect(() => {
    const st = state.current;
    const btn = tabs.current?.[activeIndex];
    if (!st || !btn) return;
    st.l.to = btn.offsetLeft;
    st.r.to = btn.offsetLeft + btn.offsetWidth;
    if (st.l.x === st.l.to && st.r.x === st.r.to) return;
    cancelAnimationFrame(frame.current);
    if (reducedMotion()) {
      st.l.x = st.l.to;
      st.r.x = st.r.to;
      st.l.v = st.r.v = 0;
      paint();
      return;
    }
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30); // a dropped frame or a hidden tab won't fling it
      last = now;
      const n = Math.max(1, Math.ceil(dt * 240));
      const h = dt / n;
      for (let k = 0; k < n; k++) {
        for (const e of [st.l, st.r]) {
          e.v += (-STIFFNESS * (e.x - e.to) - DAMPING * e.v) * h;
          e.x += e.v * h;
        }
      }
      const done = [st.l, st.r].every((e) => Math.abs(e.x - e.to) < 0.1 && Math.abs(e.v) < 5);
      if (done) {
        for (const e of [st.l, st.r]) {
          e.x = e.to;
          e.v = 0;
        }
      }
      paint();
      if (!done) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [activeIndex, paint, tabs]);

  // Pressing the selected tab squeezes the pill a little, as iOS does.
  const press = useCallback((down: boolean) => {
    const st = state.current;
    const el = thumb.current;
    if (!st || !el || (down && reducedMotion())) return;
    if (down) el.style.transformOrigin = `${(st.l.x + st.r.x) / 2}px 50%`;
    el.style.transform = down ? `scale(${PRESS_SCALE})` : "";
  }, []);

  return { thumb, labels, press };
}

export type MenuPanel = { id: string; label: string; content: ReactNode };

/** The Food / Drinks / Party switch. Every panel is in the HTML (so it is readable without
    JavaScript and by search engines); the inactive ones are hidden. A link to a panel
    (#drinks) or to anything inside one (#island-roast) opens that panel. */
export function MenuTabs({ panels, label, intro }: { panels: MenuPanel[]; label: string; intro?: ReactNode }) {
  const [active, setActive] = useState(panels[0].id);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);
  // Where to scroll once the right panel is showing: an element id, or null for the tabs themselves.
  const pending = useRef<{ target: string | null } | null>(null);
  const [scrollTick, setScrollTick] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const activeIndex = Math.max(0, panels.findIndex((p) => p.id === active));
  const { thumb, labels, press } = useThumb(activeIndex, track, tabs);

  const openHash = useCallback(() => {
    let id: string;
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return; // a malformed hash (e.g. #100%) is ignored
    }
    if (!id) return;
    const panel = panels.find((p) => p.id === id) ?? panels.find((p) => document.getElementById(`panel-${p.id}`)?.querySelector(`[id="${CSS.escape(id)}"]`));
    if (!panel) return;
    pending.current = { target: panel.id === id ? null : id };
    setActive(panel.id);
    setScrollTick((t) => t + 1);
  }, [panels]);

  // Runs after React has shown the panel, so the target is visible when we scroll to it.
  useLayoutEffect(() => {
    const p = pending.current;
    if (!p) return;
    pending.current = null;
    const target = p.target ? document.getElementById(p.target) : root.current;
    target?.scrollIntoView({ block: "start" });
  }, [active, scrollTick]);

  useEffect(() => {
    openHash();
    window.addEventListener("hashchange", openHash);
    return () => window.removeEventListener("hashchange", openHash);
  }, [openHash]);

  const select = (i: number, focus = false) => {
    const id = panels[i].id;
    setActive(id);
    history.replaceState(null, "", `#${id}`);
    if (focus) tabs.current[i]?.focus();
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const last = panels.length - 1;
    const next = e.key === "ArrowRight" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
    if (next < 0) return;
    e.preventDefault();
    select(next, true);
  };

  return (
    <div ref={root} className={s.tabsRoot}>
      <div className={s.tabsHead}>
      {intro}
      <div ref={track} className={s.switch} role="tablist" aria-label={label}>
        {panels.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${p.id}`}
            aria-controls={`panel-${p.id}`}
            aria-selected={active === p.id}
            tabIndex={active === p.id ? 0 : -1}
            className={s.switchTab}
            onClick={() => select(i)}
            onKeyDown={(e) => onKey(e, i)}
            onPointerDown={() => active === p.id && press(true)}
            onPointerUp={() => press(false)}
            onPointerCancel={() => press(false)}
            onPointerLeave={() => press(false)}
          >
            {p.label}
          </button>
        ))}
        <div ref={thumb} className={s.thumb} aria-hidden="true">
          {panels.map((p, i) => (
            <span
              key={p.id}
              ref={(el) => {
                labels.current[i] = el;
              }}
              className={s.thumbLabel}
            >
              {p.label}
            </span>
          ))}
        </div>
      </div>
      </div>
      {panels.map((p) => (
        <div key={p.id} role="tabpanel" id={`panel-${p.id}`} aria-labelledby={`tab-${p.id}`} hidden={active !== p.id} tabIndex={0} className={s.panel}>
          {p.content}
        </div>
      ))}
    </div>
  );
}
