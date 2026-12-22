import { ProjectPreviews } from "../../components/ui/project-previews";
import { projectPreviews } from "../work/showcase";
import { RobotConcept } from "./robot-concept";
import { projects, projectSlug } from "./projects";

const selected = [
  {
    project: projects.zappo,
    href: "https://zappoapp.com/",
    layout: "large",
    description: "Find a local court, book a time or join a game that needs another player.",
  },
  {
    project: projects.codeAndThrive,
    layout: "small",
    description: "A studio site that pairs each service with a client project.",
  },
  {
    project: projects.swarp,
    layout: "wide",
    description: "A fashion photography portfolio that moves between black-and-white portraits and a showreel.",
  },
  {
    project: projects.tarsx,
    layout: "small",
    description: "A Raspberry Pi robot that holds a conversation using Python and AI.",
  },
  {
    project: projects.smoothInnerwears,
    layout: "large",
    description: "A mobile catalogue for retailers to browse collections and ask about individual styles.",
  },
  {
    project: projects.startupGrow,
    layout: "wide",
    description: "A studio portfolio where founders can explore past launches and send a project brief.",
  },
];

function ProjectCard({ project, layout, description, href = project.href }) {
  const slug = project.device === "robot" ? "tarsx" : projectSlug(project);
  return (
    <a id={`selected-${slug}`} href={href} target="_blank" rel="noopener noreferrer"
      className={`project-card project-card--${layout}`} data-project-entrance=""
      aria-labelledby={`title-${slug}`}>
      <div data-project-preview="">
        {project.device === "robot" ? <RobotConcept /> : (
          <img className="absolute inset-0 project-mockup" src={project.cover} alt={project.coverAlt}
            width="2400" height="1800" loading="lazy" decoding="async" />
        )}
        <ProjectPreviews images={projectPreviews(project)} />
      </div>
      <div className="project-card__tags">
        <span>{project.label}</span>
        <span>{project.year}</span>
      </div>
      <div className="project-card__caption">
        <h3 id={`title-${slug}`}>{project.title}</h3>
        <p>{description}</p>
        <span className="project-card__view" aria-hidden="true">View project</span>
      </div>
    </a>
  );
}

export function SelectedProjects() {
  return (
    <section data-recent-work="" aria-labelledby="selected-projects-title">
      <div className="selected-projects">
        <div className="selected-projects__header">
          <h2 id="selected-projects-title">
            <span><span>Selected</span></span>{" "}
            <span><span>projects</span></span>
          </h2>
          <a href="/work">View all works</a>
        </div>
        <div className="selected-projects__grid">
          {selected.map(card => <ProjectCard key={card.project.href} {...card} />)}
        </div>
        <div className="project-statement">
          <p className="project-statement__headline">
            A player wants to find a free court. A photographer wants you to stop at one frame.
          </p>
          <div className="project-statement__details">
            <p>On Zappo, I put the search first. On Swarp, I gave the opening photograph the whole screen. I start each project by asking what deserves that space.</p>
            <a href="/contact#brief">Let’s talk</a>
          </div>
        </div>
      </div>
    </section>
  );
}
