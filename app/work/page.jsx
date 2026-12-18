import { SiteFrame } from "../site/site-frame";
import { PageIntro } from "../site/page-intro";
import { pageMetadata } from "../site/metadata";
import { showcase } from "./showcase";
import { ProjectShowcase } from "./project-showcase";

export const metadata = pageMetadata.work;

export default function WorkPage() {
  return (
    <SiteFrame page="work">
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
