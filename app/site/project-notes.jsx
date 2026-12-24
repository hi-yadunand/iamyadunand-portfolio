import { BlurReveal } from "@/components/ui/blur-reveal";
import { ArrowDown } from "lucide-react";
import { showcase } from "../work/showcase";
import { projects } from "./projects";

const notes = [
  ["zappo", "React.js · REST APIs"],
  ["codeAndThrive", "Design · Development"],
  ["tenorra", "Website · 2024"],
  ["lobiatek", "Website · 2025"],
];

export function ProjectNotes() {
  return (
    <section className="project-notes" aria-labelledby="project-notes-heading">
      <div className="project-notes__stage">
        <div className="project-notes__progress" aria-hidden="true" />
        <BlurReveal as="h2" id="project-notes-heading" inView>{"The decisions\nbehind each\nproject."}</BlurReveal>
        <div className="project-notes__column">
          <p className="project-notes__label">
            <span>A–09</span> Project notes <ArrowDown aria-hidden="true" />
          </p>
          <ol className="project-notes__list">
            {notes.map(([key, label]) => {
              const { title, href } = projects[key];
              const { summary } = showcase.find(project => project.href === href);
              return (
                <li className="project-note" key={key}>
                  <h3>
                    <button type="button" disabled aria-controls={`note-${key}`} aria-expanded="true">
                      <span className={`project-note__brand project-note__brand--${key}`}>{title}</span>
                    </button>
                  </h3>
                  <div className="project-note__body" id={`note-${key}`}>
                    <div className="project-note__copy">
                      <p>{summary}</p>
                      <span>{label}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
