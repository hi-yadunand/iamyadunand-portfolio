import { SiteFrame } from "../site/site-frame";
import { PageIntro } from "../site/page-intro";
import { pageMetadata } from "../site/metadata";
import { ProjectShowcase } from "./project-showcase";

export const metadata = pageMetadata.projects;

export default function ProjectsPage() {
  return (
    <SiteFrame page="projects">
      <main id="all-projects">
        <PageIntro
          title="What I’ve built"
          label="Projects"
          description="My work ranges from a photographer’s portfolio to a sports booking app and a robot that talks back."
        >
          <ProjectShowcase />
        </PageIntro>
      </main>
    </SiteFrame>
  );
}
