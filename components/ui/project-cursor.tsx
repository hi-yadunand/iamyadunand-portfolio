"use client";

import { MousePointer2 } from "lucide-react";
import type { CSSProperties } from "react";
import { Cursor } from "./cursor";

export function ProjectCursor() {
  return (
    <Cursor
      targetSelector="[data-cursor-label]:not([data-wheel-dragging] *)"
      className="project-cursor"
      springConfig={{ stiffness: 720, damping: 42, mass: 0.35 }}
      variants={{
        initial: { scale: 0.8, opacity: 0 },
        animate: { scale: 1, opacity: 1 },
        exit: { scale: 0.8, opacity: 0 },
      }}
      transition={{ duration: 0.15, ease: "easeOut" }}
    >
      {target => {
        const accent = target.getAttribute("data-cursor-color");
        return (
          <div style={{ "--project-cursor-color": accent } as CSSProperties}>
            <MousePointer2 size={22} />
            <span>{target.getAttribute("data-cursor-label")}</span>
          </div>
        );
      }}
    </Cursor>
  );
}
