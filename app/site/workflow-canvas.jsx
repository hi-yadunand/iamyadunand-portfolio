"use client";

import { useEffect, useRef } from "react";

export function WorkflowCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const track = canvas.closest("[data-workflow]");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    // Seconds for the scrubbed shape to catch the scroll, like the showreel.
    const SCRUB = 0.25;
    let visible = false;
    let disposed = false;
    let requested = false;
    let frame;
    let scene;
    let current = null;
    let last = 0;
    let seconds = 0;

    function draw(now) {
      frame = null;
      if (disposed) return;
      const { top, height } = track.getBoundingClientRect();
      const target = Math.max(0, Math.min(1, (innerHeight - top) / (innerHeight + height)));
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      seconds += dt;
      if (current === null || reduced.matches) current = target;
      else current += (target - current) * (1 - Math.exp(-dt / SCRUB));
      if (Math.abs(target - current) < 0.0005) current = target;
      scene.render(current, seconds);
      canvas.dataset.ready = "";
      // The light keeps orbiting inside the glass for as long as it is on screen.
      if (visible && !reduced.matches) frame = requestAnimationFrame(draw);
      else last = 0;
    }

    function schedule() {
      if (!visible || reduced.matches || disposed || frame) return;
      if (scene) {
        frame = requestAnimationFrame(draw);
      } else if (!requested) {
        requested = true;
        import("./shaders/scene").then(({ createScene }) => {
          if (disposed) return;
          scene = createScene(canvas);
          schedule();
        }).catch(() => {
          // Keep the static illustration if the module or WebGL fails to load.
        });
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, { rootMargin: "300px" });
    observer.observe(track);
    const resize = new ResizeObserver(schedule);
    resize.observe(track);
    resize.observe(canvas);
    window.addEventListener("scroll", schedule, { passive: true });
    reduced.addEventListener("change", schedule);
    canvas.addEventListener("webglcontextrestored", schedule);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      reduced.removeEventListener("change", schedule);
      canvas.removeEventListener("webglcontextrestored", schedule);
      observer.disconnect();
      resize.disconnect();
      scene?.dispose();
    };
  }, []);

  return <canvas className="workflow__canvas" ref={ref} aria-hidden="true" />;
}
