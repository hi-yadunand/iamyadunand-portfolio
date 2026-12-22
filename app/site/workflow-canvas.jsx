"use client";

import { useEffect, useRef } from "react";

export function WorkflowCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const track = canvas.closest("[data-workflow]");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let disposed = false;
    let requested = false;
    let frame;
    let scene;

    function draw() {
      frame = null;
      const { top, height } = track.getBoundingClientRect();
      const progress = (innerHeight - top) / (innerHeight + height);
      scene.render(Math.max(0, Math.min(1, progress)));
      canvas.dataset.ready = "";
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
