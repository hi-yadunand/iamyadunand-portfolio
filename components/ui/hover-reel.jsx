import { ProjectPreviews } from "./project-previews";
import "./hover-reel.css";

export function HoverReel({ projects, className = "" }) {
  return (
    <ul className={`hover-reel ${className}`}>
      {projects.map((project, index) => (
        <li key={project.href}>
          <a className="hover-reel__row" href={project.href}>
            <span className="hover-reel__title">{project.title}</span>
            <span className="hover-reel__number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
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
