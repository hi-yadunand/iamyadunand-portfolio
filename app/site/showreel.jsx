"use client";

import { useEffect, useRef } from "react";

export function Showreel() {
  const ref = useRef(null);

  useEffect(() => {
    const video = ref.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let pausedByUser = false;

    function update() {
      if (!visible || reduced.matches) video.pause();
      else if (!pausedByUser) video.play().catch(() => {});
    }

    function onPause() {
      if (visible && !reduced.matches) pausedByUser = true;
    }
    function onPlay() { pausedByUser = false; }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(video);
    reduced.addEventListener("change", update);
    video.addEventListener("pause", onPause);
    video.addEventListener("play", onPlay);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", update);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("play", onPlay);
    };
  }, []);

  return (
    <video ref={ref} aria-label="Yadunand Pavithran’s project showreel" controls
      muted loop playsInline preload="none" poster="/images/projects/showreel.webp"
      width="1600" height="900">
      <source src="/videos/yadunand-showreel.webm" type="video/webm" />
      <source src="/videos/yadunand-showreel.mp4" type="video/mp4" />
    </video>
  );
}
