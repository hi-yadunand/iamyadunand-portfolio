import { SiteFrame } from "../site/site-frame";
import { PageIntro } from "../site/page-intro";
import { pageMetadata } from "../site/metadata";
import { showcase } from "../work/showcase";
import { ProjectShowcase } from "../work/project-showcase";

export const metadata = pageMetadata.projects;

export default function ProjectsPage() {
  return (
    <SiteFrame page="projects">
      <main id="all-projects">
        <PageIntro
          title="What I’ve built"
          label={<><span data-count={showcase.length}>{showcase.length}</span> projects</>}
          description="My work ranges from a photographer’s portfolio to a sports booking app and a robot that talks back."
        >
          <ProjectShowcase />
        </PageIntro>
      </main>
    </SiteFrame>
  );
}
