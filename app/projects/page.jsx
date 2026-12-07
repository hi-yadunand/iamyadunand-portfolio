import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import Icon from "../../components/Icon";
import Reveal from "../../components/Reveal";
import { BlurReveal } from "@/components/ui/blur-reveal";
import { HoverReel } from "../../components/ui/hover-reel";
import { ProjectCursor } from "@/components/ui/project-cursor";
import { SiteFrame } from "../site/site-frame";
import { pageMetadata } from "../site/metadata";
import { projectCursorAttributes, projects } from "../site/projects";

export const metadata = pageMetadata.projects;

const tarsxReelPreview = (
  <span className="project-robot">
    <span className="label">TARSX / Experiment 03</span>
    <span className="project-robot__body"><i /><i /><i /><i /></span>
    <span className="label">Raspberry Pi · Python · AI</span>
  </span>
);

const allProjects = Object.values({
  ...projects,
  tarsx: { ...projects.tarsx, preview: tarsxReelPreview },
});

const galleryProjects = [
  {
    project: projects.tenorra,
    alt: "Tenorra Labs Private Limited corporate website showcasing consumer technology innovation, Zappo and sports-focused digital products.",
    layout: "aspect-[4/5] md:col-span-5",
    objectPosition: "65% center",
  },
  {
    project: projects.lobiatek,
    alt: "Lobiatek Dubai technology solutions website showcasing CCTV, access control, networking, fire safety and GPS services.",
    layout: "aspect-[3/4] md:col-span-4 md:col-start-8 md:mt-40",
    objectPosition: "65% center",
  },
  {
    project: projects.btpc4e,
    alt: "A Refined Enterprise Digital Experience for BTPC4E",
    layout: "aspect-[16/10] md:col-span-7 md:col-start-2",
    objectPosition: "center",
  },
  {
    project: projects.karuvin,
    alt: "Karuvin Singapore mechanical and electrical services website featuring M&E maintenance, installation and business support services.",
    layout: "aspect-square md:col-span-3 md:col-start-10",
    objectPosition: "60% center",
  },
];

export default function ProjectsPage() {
  return (
    <SiteFrame page="projects">
      <main>
        <ProjectCursor />
        <div>
          <section className="projects-tunnel" data-nav-intro="" data-projects-tunnel="" aria-labelledby="projects-tunnel-title">
            <div className="projects-tunnel__stage">
              <div className="projects-tunnel__copy">
                <BlurReveal as="h1" id="projects-tunnel-title" waitForPreloader className="display projects-tunnel__title">
                  Project showcase.
                </BlurReveal>
                <p className="projects-tunnel__description">Websites, web applications, and robotics projects I’ve designed and built.</p>
              </div>
              <ul className="projects-tunnel__cards" role="list">
                <li className="projects-tunnel__card">
                  <img src="/images/case-studies/zappo.webp" alt="" width="720" height="480" decoding="async" />
                  <span>Zappo</span>
                </li>
                <li className="projects-tunnel__card">
                  <img src="/images/case-studies/karuvin.webp" alt="" width="720" height="480" decoding="async" />
                  <span>Karuvin</span>
                </li>
                <li className="projects-tunnel__card">
                  <img src="/images/case-studies/lobiatek.webp" alt="" width="720" height="480" decoding="async" />
                  <span>Lobiatek</span>
                </li>
                <li className="projects-tunnel__card">
                  <img src="/images/case-studies/btpc4e.webp" alt="" width="720" height="480" decoding="async" />
                  <span>BTPC4E Xelerator</span>
                </li>
                <li className="projects-tunnel__card">
                  <img src="/images/case-studies/zion-piling.webp" alt="" width="720" height="480" decoding="async" />
                  <span>Zion Piling</span>
                </li>
                <li className="projects-tunnel__card">
                  <img src="/images/projects/codeandthrive.webp" alt="" width="1600" height="862" loading="lazy" decoding="async" />
                  <span>Code and Thrive</span>
                </li>
                <li className="projects-tunnel__card">
                  <img src="/images/case-studies/a1-finish-painting.webp" alt="" width="720" height="480" loading="lazy" decoding="async" />
                  <span>A1 Finish Painting</span>
                </li>
                <li className="projects-tunnel__card">
                  <img src="/images/case-studies/tenorra-labs.webp" alt="" width="720" height="480" loading="lazy" decoding="async" />
                  <span>Tenorra Labs</span>
                </li>
                <li className="projects-tunnel__card">
                  <img src="/images/case-studies/spakgen.webp" alt="" width="720" height="480" loading="lazy" decoding="async" />
                  <span>Spakgen</span>
                </li>
              </ul>
              <p className="projects-tunnel__hint label" aria-hidden="true">Scroll to explore</p>
            </div>
          </section>
        </div>
        <div>
          <section id="all-projects" className="mt-20 md:mt-32" style={{"scrollMarginTop": "6rem"}}>
            <div className="shell">
              <Reveal delay={0.1} className="label flex items-baseline justify-between gap-6 border-t border-current/20 pt-3">
                <p className="flex gap-4">
                  <span className="text-signal">A–04</span>
                  <span>All projects</span>
                </p>
              </Reveal>
              <HoverReel projects={allProjects} className="mt-10 md:mt-16" />
            </div>
          </section>
        </div>
        <div>
          <section id="around-the-projects" data-projects-gallery="" aria-labelledby="around-the-projects-title" className="mt-24 md:mt-40">
            <div className="shell">
              <h2 id="around-the-projects-title" className="label flex items-baseline gap-4 border-t border-current/20 pt-3">
                <span className="text-signal" aria-hidden="true">A–06</span>
                <span>Around the projects</span>
              </h2>
              <div className="mt-10 grid gap-6 md:mt-16 md:grid-cols-12 md:gap-y-16">
                {galleryProjects.map(({ project, alt, layout, objectPosition }) => (
                  <a
                    key={project.href}
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={project.title}
                    className={`projects-gallery__card relative ${layout}`}
                    {...projectCursorAttributes(project)}
                  >
                    <span data-clip="" className="absolute inset-0 overflow-hidden">
                      <span data-parallax="6" className="absolute inset-0">
                        <img
                          src={project.image}
                          alt={alt}
                          width="720"
                          height="480"
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 size-full object-cover"
                          style={{ objectPosition }}
                        />
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </section>
        </div>
        <div>
          <section data-projects-marquee="" className="mt-24 overflow-hidden md:mt-40">
            <div className="animate-marquee flex w-max">
              <div className="flex shrink-0 items-center">
                <span className="flex items-center">
                  <span className="display text-display-xl whitespace-nowrap">Discover</span>
                  <span className="mx-[3vw] h-[0.08em] w-[6vw] bg-signal text-display-xl" />
                </span>
                <span className="flex items-center">
                  <span className="display text-display-xl whitespace-nowrap">Design</span>
                  <span className="mx-[3vw] h-[0.08em] w-[6vw] bg-signal text-display-xl" />
                </span>
                <span className="flex items-center">
                  <span className="display text-display-xl whitespace-nowrap">Develop</span>
                  <span className="mx-[3vw] h-[0.08em] w-[6vw] bg-signal text-display-xl" />
                </span>
                <span className="flex items-center">
                  <span className="display text-display-xl whitespace-nowrap">Deploy</span>
                  <span className="mx-[3vw] h-[0.08em] w-[6vw] bg-signal text-display-xl" />
                </span>
                <span className="flex items-center">
                  <span className="display text-display-xl whitespace-nowrap">Refine</span>
                  <span className="mx-[3vw] h-[0.08em] w-[6vw] bg-signal text-display-xl" />
                </span>
                <span className="flex items-center">
                  <span className="display text-display-xl whitespace-nowrap">Repeat</span>
                  <span className="mx-[3vw] h-[0.08em] w-[6vw] bg-signal text-display-xl" />
                </span>
              </div>
              <div aria-hidden="true" className="flex shrink-0 items-center">
                <span className="flex items-center">
                  <span className="display text-display-xl whitespace-nowrap">Discover</span>
                  <span className="mx-[3vw] h-[0.08em] w-[6vw] bg-signal text-display-xl" />
                </span>
                <span className="flex items-center">
                  <span className="display text-display-xl whitespace-nowrap">Design</span>
                  <span className="mx-[3vw] h-[0.08em] w-[6vw] bg-signal text-display-xl" />
                </span>
                <span className="flex items-center">
                  <span className="display text-display-xl whitespace-nowrap">Develop</span>
                  <span className="mx-[3vw] h-[0.08em] w-[6vw] bg-signal text-display-xl" />
                </span>
                <span className="flex items-center">
                  <span className="display text-display-xl whitespace-nowrap">Deploy</span>
                  <span className="mx-[3vw] h-[0.08em] w-[6vw] bg-signal text-display-xl" />
                </span>
                <span className="flex items-center">
                  <span className="display text-display-xl whitespace-nowrap">Refine</span>
                  <span className="mx-[3vw] h-[0.08em] w-[6vw] bg-signal text-display-xl" />
                </span>
                <span className="flex items-center">
                  <span className="display text-display-xl whitespace-nowrap">Repeat</span>
                  <span className="mx-[3vw] h-[0.08em] w-[6vw] bg-signal text-display-xl" />
                </span>
              </div>
            </div>
          </section>
        </div>
        <div>
          <section data-footer-portal="" aria-labelledby="footer-portal-title" className="mt-24 md:mt-40">
            <div className="footer-portal__pin">
              <div className="footer-portal__scene shell border-t border-line py-14 text-center md:py-24">
                <p data-footer-portal-detail="" className="label mb-8 text-signal">HAVE AN IDEA?</p>
                <h2 id="footer-portal-title" aria-label="Let&#x27;s create what&#x27;s next." className="display text-display-xl">
                  <span data-footer-portal-copy="">Let's create </span>
                  <span aria-hidden="" data-footer-portal-copy="" className="portfolio-cta__illustration">
                    <img src="/images/illustrations/codingdesk.webp" alt="Illustration of Yadunand coding at a desk with a laptop, coffee, and a small robot" width="1254" height="1254" loading="lazy" decoding="async" />
                  </span>
                  <span className="block">
                    <span data-footer-portal-copy="">what's next</span>
                    <span data-footer-portal-glyph=""><span className="footer-portal__baseline" aria-hidden="true" />.</span>
                  </span>
                </h2>
                <div data-footer-portal-detail="" className="mt-10 flex flex-wrap justify-center gap-3 md:mt-14">
                  <a href="/contact#brief" className="btn btn-solid ">
                    <span className="roll">
                      <span data-text="Start a conversation">Start a conversation</span>
                    </span>
                    <span className="size-3.5 icon-slot"><Icon icon={ArrowUpRight01Icon} size={18} /></span>
                  </a>
                  <a href="#all-projects" className="btn ">
                    <span className="roll">
                      <span data-text="Explore my work">Explore my work</span>
                    </span>
                    <span className="size-3.5 icon-slot"><Icon icon={ArrowUpRight01Icon} size={18} /></span>
                  </a>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </SiteFrame>
  );
}
