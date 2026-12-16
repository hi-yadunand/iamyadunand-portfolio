import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import Icon from "../../components/Icon";
import Reveal from "../../components/Reveal";
import { BlurReveal } from "@/components/ui/blur-reveal";
import { projects, recentWebsites } from "./projects";

function ProjectMockup({ project }) {
  return (
    <img className="absolute inset-0 project-mockup" src={project.cover} alt={project.coverAlt}
      width="2400" height="1800" loading="lazy" decoding="async" />
  );
}

export function SelectedProjects() {
  return (
    <section data-recent-work="" className="mt-24 md:mt-40" aria-labelledby="selected-projects-title">
      <div className="shell">
        <Reveal delay={0.1} className="label flex items-baseline justify-between gap-6 border-t border-current/20 pt-3 ">
          <p className="flex gap-4">
            <span className="text-signal">A–03</span>
            <span>Selected projects</span>
          </p>
        </Reveal>
        <BlurReveal as="h2" id="selected-projects-title" inView waitForPreloader className="display mt-10 text-display-xl md:mt-16">Recent work</BlurReveal>
        <div className="mt-12 grid gap-x-6 gap-y-12 md:mt-20 md:grid-cols-12 md:gap-y-20">
          <div id="selected-zappo" className="md:col-span-7">
            <a href="https://zappoapp.com/" target="_blank" rel="noopener noreferrer" className="group block" data-project-entrance="up">
              <div data-project-preview="" className="relative overflow-hidden bg-ink/5 aspect-[4/3]">
                <ProjectMockup project={projects.zappo} />
              </div>
              <div className="project-card__caption mt-3 flex items-baseline justify-between gap-6 text-sm font-medium tracking-[-0.01em]">
                <p className="project-card__name flex gap-4"><span className="label pt-0.5 text-signal">01</span>ZAPPO<span className="project-card__arrow icon-slot"><Icon icon={ArrowUpRight01Icon} size={18} /></span></p>
                <p className="label shrink-0 text-graphite">Development · 2026</p>
              </div>
            </a>
          </div>
          <div id="selected-code-and-thrive" className="md:col-span-4 md:col-start-9 md:mt-56">
            <a href={projects.codeAndThrive.href} target="_blank" rel="noopener noreferrer" className="group block" data-project-entrance="up">
              <div data-project-preview="" className="relative overflow-hidden bg-ink/5 aspect-[3/4]">
                <ProjectMockup project={projects.codeAndThrive} />
              </div>
              <div className="project-card__caption mt-3 flex items-baseline justify-between gap-6 text-sm font-medium tracking-[-0.01em]">
                <p className="project-card__name flex gap-4"><span className="label pt-0.5 text-signal">02</span>Code &amp; Thrive<span className="project-card__arrow icon-slot"><Icon icon={ArrowUpRight01Icon} size={18} /></span></p>
                <p className="label shrink-0 text-graphite">Design &amp; Code · 2025</p>
              </div>
            </a>
          </div>
          {recentWebsites.map((project, index) => (
            <div key={project.href} className={index === 0 ? "md:col-span-6" : "md:col-span-5 md:col-start-8 md:mt-32"}>
              <a href={project.href} target="_blank" rel="noopener noreferrer" className="group block" data-project-entrance="up">
                <div data-project-preview="" className="relative overflow-hidden aspect-[16/11]">
                  <ProjectMockup project={project} />
                </div>
                <div className="project-card__caption mt-3 flex items-baseline justify-between gap-6 text-sm font-medium tracking-[-0.01em]">
                  <p className="project-card__name flex gap-4">
                    <span className="label pt-0.5 text-signal">{String(index + 3).padStart(2, "0")}</span>
                    {project.title}
                    <span className="project-card__arrow icon-slot"><Icon icon={ArrowUpRight01Icon} size={18} /></span>
                  </p>
                  <p className="label shrink-0 text-graphite">{[project.label, project.year].filter(Boolean).join(" · ")}</p>
                </div>
              </a>
            </div>
          ))}
          <div id="selected-tarsx" className="md:col-span-4 md:col-start-2 md:-mt-16">
            <a href={projects.tarsx.href} target="_blank" rel="noopener noreferrer" className="group block" data-project-entrance="up">
              <div data-project-preview="" className="relative overflow-hidden bg-ink/5 aspect-[3/4]">
                <div className="absolute inset-0 project-robot" role="img" aria-label="TARSX robot concept with four brushed metal columns and an orange status light">
                  <span className="label" aria-hidden="true">TARSX / Experiment 03</span>
                  <div className="project-robot__body" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                  <span className="label" aria-hidden="true">Raspberry Pi · Python · AI</span>
                </div>
              </div>
              <div className="project-card__caption mt-3 flex items-baseline justify-between gap-6 text-sm font-medium tracking-[-0.01em]">
                <p className="project-card__name flex gap-4"><span className="label pt-0.5 text-signal">05</span>TARSX Robot<span className="project-card__arrow icon-slot"><Icon icon={ArrowUpRight01Icon} size={18} /></span></p>
                <p className="label shrink-0 text-graphite">Robotics · 2024</p>
              </div>
            </a>
          </div>
          <div id="selected-startup-grow" className="md:col-span-6 md:col-start-7 md:mt-32">
            <a href={projects.startupGrow.href} target="_blank" rel="noopener noreferrer" className="group block" data-project-entrance="up">
              <div data-project-preview="" className="relative overflow-hidden bg-ink/5 aspect-[16/11]">
                <ProjectMockup project={projects.startupGrow} />
              </div>
              <div className="project-card__caption mt-3 flex items-baseline justify-between gap-6 text-sm font-medium tracking-[-0.01em]">
                <p className="project-card__name flex gap-4"><span className="label pt-0.5 text-signal">06</span>Startup Grow<span className="project-card__arrow icon-slot"><Icon icon={ArrowUpRight01Icon} size={18} /></span></p>
                <p className="label shrink-0 text-graphite">Full Stack · 2026</p>
              </div>
            </a>
          </div>
        </div>
        <div data-reveal="" className="mt-14 flex justify-center md:mt-20">
          <a href="/projects" className="btn btn-solid ">
            <span className="roll">
              <span data-text="All projects">All projects</span>
            </span>
            <span className="size-3.5 icon-slot"><Icon icon={ArrowUpRight01Icon} size={18} /></span>
          </a>
        </div>
      </div>
    </section>
  );
}
