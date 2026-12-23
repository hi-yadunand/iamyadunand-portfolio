"use client";

import { useEffect, useRef } from "react";
import about from "../about.module.css";

const POSTER = "/images/projects/showreel.webp";
const COLS = 7;
const ROWS = 4;
// The same few pieces the reference site pulls in from outside the frame.
const LEADS = {
  20: { x: -645, y: -160, blur: 0 },
  4: { x: -200, y: -135, blur: 12 },
  5: { x: 180, y: 80, blur: 0 },
  2: { x: 220, y: 245, blur: 0 },
  19: { x: 130, y: -240, blur: 12 },
  15: { x: 96, y: -10, blur: 0 },
};
const CORNERS = {
  0: about.cornerTopLeft,
  6: about.cornerTopRight,
  21: about.cornerBottomLeft,
  27: about.cornerBottomRight,
};
// Fixed pseudo-random start points keep server and browser tiles identical.
// Rounded, because Node and browsers differ in Math.sin's last digits.
const scatter = (seed) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return Math.round((value - Math.floor(value)) * 1e4) / 1e4;
};
const fixed = (value) => Number(value.toFixed(3));
const TILES = Array.from({ length: COLS * ROWS }, (_, index) => {
  const lead = LEADS[index];
  const startX = lead ? lead.x : scatter(index) * 1000 - 500;
  const startY = lead ? lead.y : scatter(index + 37) * 1000 - 500;
  const blur = lead ? lead.blur : 16 + scatter(index + 71) * 14;
  const rotate = lead ? 0 : (scatter(index + 113) - 0.5) * 30;
  return {
    index,
    style: {
      "--tile-col": String(index % COLS),
      "--tile-row": String(Math.floor(index / COLS)),
      // Lenis-free percentages of the tile itself, like GSAP xPercent/yPercent.
      "--tile-x": `${fixed(2 * startX)}%`,
      "--tile-y": `${fixed(3 * startY)}%`,
      "--tile-scale": lead ? "1" : "0.2",
      "--tile-blur": `${fixed(blur)}px`,
      "--tile-rotate": `${fixed(rotate)}deg`,
      "--tile-opacity": lead ? "0.8" : "0",
    },
  };
});

export function Showreel() {
  const frameRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    const frame = frameRef.current;
    const video = videoRef.current;
    if (!frame || !video) return;
    const reel = frame.parentElement;
    const media = reel?.parentElement;
    const desktop = matchMedia("(min-width: 1024px)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    // Seconds for the scrubbed animation to catch the scroll, like the
    // reference site's ScrollTrigger scrub.
    const SCRUB = 0.25;
    let visible = false;
    let expanded = false;
    let request = 0;
    let progress = 0;
    let target = 0;
    let last = 0;

    // Scroll drives the tiles and the expansion; the video plays only when the
    // reference-like frame has fully opened. Reduced motion keeps the old
    // play-while-visible behaviour.
    const driven = () => !reduced.matches;
    const allowed = () => visible && !document.hidden && !reduced.matches;
    const clamp = value => Math.min(1, Math.max(0, value));

    function updatePlayback() {
      const shouldPlay = driven() ? expanded && allowed() : allowed();
      if (shouldPlay) video.play().catch(() => {});
      else video.pause();
    }

    function setExpanded(next) {
      if (expanded === next || !driven()) return;
      expanded = next;
      frame.toggleAttribute("data-expanded", next);
      if (next) {
        try { video.currentTime = 0; } catch { /* The first frame is already at zero. */ }
        updatePlayback();
      } else {
        video.pause();
        try { video.currentTime = 0; } catch { /* The first frame is already at zero. */ }
      }
    }

    // Progress of the pinned range on desktop (contain) or the cover range on
    // narrow screens. The video joins as soon as the small frame starts to grow.
    function read() {
      if (!media) return 0;
      const rect = media.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const span = rect.height - viewportHeight;
      return clamp(desktop.matches
        ? (span > 0 ? -rect.top / span : 0)
        : (viewportHeight - rect.top) / (viewportHeight + rect.height));
    }

    function render(now) {
      request = 0;
      if (!driven()) return;
      const rect = media?.getBoundingClientRect();
      if (rect) {
        const viewportHeight = window.innerHeight;
        const wide = desktop.matches;
        const span = rect.height - viewportHeight;
        target = clamp(wide ? (span > 0 ? -rect.top / span : 0)
          : (viewportHeight - rect.top) / (viewportHeight + rect.height));
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
        last = now;
        progress += (target - progress) * (1 - Math.exp(-dt / SCRUB));
        if (Math.abs(target - progress) < 0.0005) progress = target;
        // Ranges come from the reference: tiles gather first, then the poster
        // holds while it is complete, then the frame expands and the video plays.
        const tileStart = wide ? 0 : 0.15 * Math.min(rect.height, viewportHeight) / (viewportHeight + rect.height);
        const tileEnd = wide ? 0.58 : 0.42;
        const expandStart = wide ? 0.64 : 0.48;
        const expandEnd = wide ? 1 : 0.82;
        frame.style.setProperty("--tile-progress", clamp((progress - tileStart) / (tileEnd - tileStart)).toFixed(4));
        frame.style.setProperty("--expand-progress", clamp((progress - expandStart) / (expandEnd - expandStart)).toFixed(4));
        setExpanded(progress >= expandStart);
      }
      if (progress !== target) request = requestAnimationFrame(render);
      else last = 0;
    }

    function wake() {
      if (!request && driven()) {
        last = 0;
        request = requestAnimationFrame(render);
      }
    }

    function configure() {
      const active = driven();
      frame.toggleAttribute("data-scroll-video", active);
      if (!active) {
        expanded = false;
        frame.removeAttribute("data-expanded");
        frame.style.removeProperty("--tile-progress");
        frame.style.removeProperty("--expand-progress");
        progress = target = 0;
        video.pause();
        try { video.currentTime = 0; } catch { /* The first frame is already at zero. */ }
      } else {
        progress = target = read();
      }
      updatePlayback();
      wake();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updatePlayback();
      wake();
    });
    observer.observe(frame);

    const onVisibility = () => {
      updatePlayback();
      wake();
    };
    const resizer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(wake) : null;
    if (reel) resizer?.observe(reel);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    document.addEventListener("visibilitychange", onVisibility);
    reduced.addEventListener("change", configure);
    configure();

    return () => {
      observer.disconnect();
      resizer?.disconnect();
      cancelAnimationFrame(request);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", configure);
      video.pause();
    };
  }, []);

  return (
    <div ref={frameRef} className={about.showreel} data-showreel="">
      <div className={about.viewport} data-showreel-viewport="">
        <video ref={videoRef} aria-label="Yadunand Pavithran’s project showreel"
          muted loop playsInline disablePictureInPicture disableRemotePlayback preload="metadata" poster={POSTER}
          width="1280" height="720">
          <source src="/videos/yadunand-showreel.mp4" type="video/mp4" />
        </video>
        <span className={about.tiles} style={{ "--showreel-poster": `url(${POSTER})` }} aria-hidden="true">
          {TILES.map(({ index, style }) => (
            <span key={index} className={`${about.tile} ${CORNERS[index] || ""}`} style={style} />
          ))}
        </span>
      </div>
    </div>
  );
}
