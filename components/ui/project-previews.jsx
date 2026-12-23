"use client";

import { useEffect, useRef, useState } from "react";

export function ProjectPreviews({ images }) {
  const layer = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [frame, setFrame] = useState(-1);

  useEffect(() => {
    const link = layer.current.closest("a");
    const canPreview = matchMedia("(min-width: 1100px) and (prefers-reduced-motion: no-preference)");
    let timer;

    function stop() {
      clearInterval(timer);
      setFrame(-1);
    }
    function start(event) {
      if (event.pointerType === "touch" || !canPreview.matches || !images.length) return;
      stop();
      setLoaded(true);
      // Start on the cover and return to it after the last gallery image.
      timer = setInterval(() => setFrame(i => i + 1 === images.length ? -1 : i + 1), 1500);
    }
    const controller = new AbortController();
    const options = { signal: controller.signal };
    link.addEventListener("pointerenter", start, options);
    link.addEventListener("pointerleave", stop, options);
    link.addEventListener("focus", start, options);
    link.addEventListener("blur", stop, options);
    canPreview.addEventListener("change", stop, options);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [images]);

  return (
    <span className="project-previews" ref={layer} aria-hidden="true">
      {loaded && images.map((src, index) => (
        <img key={src} src={src} alt="" decoding="async" data-current={index === frame} />
      ))}
    </span>
  );
}
