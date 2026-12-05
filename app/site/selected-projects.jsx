import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import Icon from "../../components/Icon";
import { projectCursorAttributes, projects } from "./projects";

const selectedProjects = [
  {
    id: "zappo",
    project: projects.zappo,
    title: "ZAPPO",
    href: "https://zappoapp.com/",
    category: "Development",
    image: "/images/projects/zappoapp.webp",
    alt: "ZAPPO sports booking platform with venue discovery and player matching",
    description: "A sports booking app for finding venues, joining matches, and booking courts.",
  },
  {
    id: "code-and-thrive",
    project: projects.codeAndThrive,
    title: "Code & Thrive",
    category: "Design & Code",
    previewClass: "project-preview--studio",
    alt: "Code and Thrive digital product and growth studio website",
    description: "A studio website for digital product design, development, and growth services.",
  },
  {
    id: "tarsx",
    project: projects.tarsx,
    description: "A robotics experiment built with Raspberry Pi, Python, and AI.",
  },
  {
    id: "startup-grow",
    project: projects.startupGrow,
    category: "Full Stack",
    previewClass: "project-preview--startup",
    alt: "Startup Grow website preview with the headline Startup Growth Made Simple",
    description: "A full-stack website introducing Startup Grow’s services for founders.",
  },
];

export function SelectedProjects() {
  return (
    <section data-recent-work="" className="mt-24 md:mt-40" aria-labelledby="selected-projects-title">
      <div className="shell selected-projects__track">
        <div className="selected-projects">
          <div className="selected-projects__rail">
            <h2 id="selected-projects-title" className="label selected-projects__heading">
              <span className="text-signal" aria-hidden="true">A–03</span>
              <span>Selected projects</span>
            </h2>
            <nav aria-label="Selected projects">
              <ol className="selected-projects__index">
                {selectedProjects.map(({ id, project, title = project.title }, index) => (
                  <li key={id}>
                    <a className="label selected-projects__link" href={`#selected-${id}`}>
                      <span aria-hidden="true">0{index + 1}</span>
                      {title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <a href="/projects" className="btn btn-solid selected-projects__all">
              <span className="roll"><span data-text="All projects">All projects</span></span>
              <Icon icon={ArrowUpRight01Icon} size={16} />
            </a>
          </div>
          <div className="selected-projects__viewport">
            <ol className="selected-projects__items">
              {selectedProjects.map(({
                id, project, title = project.title, href = project.href, category = project.label,
                image = project.image, alt, previewClass = "", description,
              }, index) => (
                <li key={id} id={`selected-${id}`} className="selected-projects__item">
                  <div className="selected-projects__media">
                    <a
                      className="group selected-projects__frame"
                      data-project-preview=""
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-labelledby={`selected-${id}-title`}
                      {...projectCursorAttributes(project)}
                    >
                      {id === "tarsx" ? (
                        <div className="absolute inset-0 project-robot" role="img" aria-label="TARSX robot concept with four brushed metal columns and an orange status light">
                          <span className="label" aria-hidden="true">TARSX / Experiment 03</span>
                          <div className="project-robot__body" aria-hidden="true"><i /><i /><i /><i /></div>
                          <span className="label" aria-hidden="true">Raspberry Pi · Python · AI</span>
                        </div>
                      ) : (
                        <div className={`absolute inset-0 project-preview ${previewClass}`}>
                          <img src={image} alt={alt} width="1600" height="862" loading="lazy" decoding="async" />
                        </div>
                      )}
                    </a>
                  </div>
                  <div className="selected-projects__details">
                    <p className="label selected-projects__number" aria-hidden="true">0{index + 1}</p>
                    <h3 id={`selected-${id}-title`} className="display selected-projects__name">{title}</h3>
                    <p className="selected-projects__description">{description}</p>
                    <p className="label selected-projects__meta">{category} · {project.year}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="selected-projects__current" aria-hidden="true">
            <div className="selected-projects__current-copy">
              <p className="label selected-projects__number" />
              <p className="display selected-projects__name" />
              <p className="selected-projects__description" />
              <p className="label selected-projects__meta" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
