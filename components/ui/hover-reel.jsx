"use client";

import "./hover-reel.css";

function highlightDivider(event) {
  if (event.pointerType !== "mouse") return;
  event.currentTarget.style.setProperty("--reel-pointer", `${event.clientX}px ${event.clientY}px`);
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
          <a className="hover-reel__row" href={project.href} target="_blank" rel="noopener noreferrer">
            <span className="hover-reel__title">{project.title}</span>
            <span className="hover-reel__preview">
              <img src={project.cover ?? project.image} alt="" loading="lazy" decoding="async" />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
