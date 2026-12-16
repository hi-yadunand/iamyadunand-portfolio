import { SiteFrame } from "../site/site-frame";
import { pageMetadata } from "../site/metadata";
import { ProjectShowcase } from "./project-showcase";
import { showcase } from "./showcase";
import styles from "./showcase.module.css";

export const metadata = pageMetadata.projects;

function ProjectPreloader() {
  // The last frame lines up with the first cover in the gallery.
  const covers = showcase.slice(0, 6).reverse();
  return (
    <div className={styles.loader} data-preloader="projects" data-lenis-prevent="" aria-hidden="true">
      {covers.map(project => (
        <div key={project.cover} className={styles.loaderFrame} data-preloader-card="">
          <img className={styles.cover} src={project.cover} data-device={project.device}
            style={{ "--backdrop": project.backdrop }} alt="" draggable="false" />
        </div>
      ))}
      <div className={styles.track}>
        <div><span data-preloader-count="">00%</span></div>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <SiteFrame page="projects" preloader={<ProjectPreloader />}>
      <main id="all-projects" data-nav-intro="">
        <h1 className="sr-only">Projects</h1>
        <ProjectShowcase />
      </main>
    </SiteFrame>
  );
}
