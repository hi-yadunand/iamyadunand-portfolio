"use client";

import { ProjectPreviews } from "./project-previews";
import "./hover-reel.css";

function highlightDivider(event) {
  if (event.pointerType !== "mouse") return;
  // The glow's centre sits right of the pointer, so the line reaches further right.
  event.currentTarget.style.setProperty("--reel-pointer", `${event.clientX + 200}px ${event.clientY}px`);
}

export function HoverReel({ projects, className = "" }) {
  return (
    <ul
      className={`hover-reel ${className}`}
      onPointerMove={highlightDivider}
      onPointerLeave={event => event.currentTarget.style.removeProperty("--reel-pointer")}
    >
      {projects.map(project => (
        <li key={project.href}>
          <a className="hover-reel__row" href={project.href}>
            <span className="hover-reel__title">{project.title}</span>
            <span className="hover-reel__preview">
              <img src={project.image} {...project.imageSize} alt="" loading="lazy" decoding="async" />
              <ProjectPreviews images={project.previews} />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
