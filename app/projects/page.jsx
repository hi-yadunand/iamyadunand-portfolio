import { SiteFrame } from "../site/site-frame";
import { pageMetadata } from "../site/metadata";
import { ProjectShowcase } from "./project-showcase";

export const metadata = pageMetadata.projects;

export default function ProjectsPage() {
  return (
    <SiteFrame page="projects">
      <main id="all-projects" data-nav-intro="">
        <h1 className="sr-only">Projects</h1>
        <ProjectShowcase />
      </main>
    </SiteFrame>
  );
}
