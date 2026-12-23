"use client";

import { useEffect, useRef } from "react";

export function Showreel() {
  const ref = useRef(null);

  useEffect(() => {
    const video = ref.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    function update() {
      if (visible && !document.hidden && !reduced.matches) video.play().catch(() => {});
      else video.pause();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(video);
    reduced.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      video.pause();
    };
  }, []);

  return (
    <video ref={ref} aria-label="Yadunand Pavithran’s project showreel"
      muted loop playsInline disablePictureInPicture disableRemotePlayback preload="metadata" poster="/images/projects/showreel.webp"
      width="1600" height="900">
      <source src="/videos/yadunand-showreel.webm" type="video/webm" />
      <source src="/videos/yadunand-showreel.mp4" type="video/mp4" />
    </video>
  );
}
