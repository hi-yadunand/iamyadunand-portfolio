"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * A small "[SCROLL DOWN]" label that glides after the pointer, like it is
 * magnetised to it: a smooth, frame-rate independent ease with no overshoot.
 * Shown over `zones` until the showreel video starts playing (its frame gets
 * data-expanded), then it fades out for good until you scroll back up.
 */
export function ScrollCompanion({
  label = "Scroll down",
  zones = "[data-helix-hero], [data-about-media]",
  doneWhen = "[data-showreel][data-expanded]",
}) {
  const [portal, setPortal] = useState(null);
  const ref = useRef(null);

  useEffect(() => setPortal(document.body), []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const media = matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)");
    const OFFSET = 22; // px below-right of the pointer, so it never hides what you point at
    const GLIDE = 0.14; // seconds to close most of the gap; higher glides slower
    let tx = -999, ty = -999, x = -999, y = -999, last = 0;
    let pointer = null;
    let shown = false;
    let raf = 0;

    const setShown = next => {
      if (next === shown) return;
      shown = next;
      el.toggleAttribute("data-visible", next);
    };

    const evaluate = () => {
      if (!pointer || !media.matches) return setShown(false);
      const under = document.elementFromPoint(pointer.x, pointer.y);
      const inZone = !!under?.closest(zones);
      const overControl = !!under?.closest("a, button, input, select, textarea, [role='button'], nav, header");
      const done = !!document.querySelector(doneWhen);
      setShown(inZone && !overControl && !done);
      if (shown) wake();
    };

    const tick = now => {
      raf = 0;
      // Exponential ease toward the pointer: always approaches, never overshoots.
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const k = 1 - Math.exp(-dt / GLIDE);
      x += (tx - x) * k;
      y += (ty - y) * k;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.05) wake();
      else last = 0;
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const onMove = e => {
      if (e.pointerType !== "mouse") { pointer = null; return setShown(false); }
      const first = !pointer;
      pointer = { x: e.clientX, y: e.clientY };
      tx = pointer.x + OFFSET;
      ty = pointer.y + OFFSET;
      if (first || !shown) { x = tx; y = ty; }
      evaluate();
      wake();
    };
    const onLeave = () => { pointer = null; setShown(false); };

    const opts = { passive: true };
    window.addEventListener("pointermove", onMove, opts);
    // Scrolling moves the page under a still pointer, and can start the video.
    window.addEventListener("scroll", evaluate, opts);
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    media.addEventListener("change", evaluate);
    const watcher = new MutationObserver(evaluate);
    const reel = document.querySelector("[data-showreel]");
    if (reel) watcher.observe(reel, { attributes: true, attributeFilter: ["data-expanded"] });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", evaluate);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      media.removeEventListener("change", evaluate);
      watcher.disconnect();
    };
  }, [portal, zones, doneWhen]);

  if (!portal) return null;
  return createPortal(
    <div ref={ref} className="scroll-companion" aria-hidden="true">
      <span className="scroll-companion__label">[{label}]</span>
    </div>,
    portal,
  );
}
