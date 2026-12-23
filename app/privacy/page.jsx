import Reveal from "../../components/Reveal";
import { TitleReveal } from "@/components/ui/title-reveal";
import { SiteFrame } from "../site/site-frame";
import { pageMetadata } from "../site/metadata";

export const metadata = pageMetadata.privacy;

export default function PrivacyPage() {
  return (
    <SiteFrame page="privacy">
      <main>
        <section data-nav-intro="" className="shell pt-32 md:pt-40" style={{"paddingBottom": "6rem"}}>
          <p className="label">Yadunand Pavithran · Portfolio</p>
          <TitleReveal as="h1" entrance className="display mt-6 text-display-lg">Privacy</TitleReveal>
          <Reveal delay={0.1} className="mt-10 max-w-2xl" style={{"overflowWrap": "anywhere"}}>
            <TitleReveal className="display text-display-sm">Getting in touch</TitleReveal>
            <p className="mt-4 text-lg leading-[1.4] text-graphite" data-fade-text="">The contact link opens your email app. Information you choose to include in an email is shared with Yadunand Pavithran so I can respond to your enquiry.</p>
            <TitleReveal className="display mt-10 text-display-sm">External services</TitleReveal>
            <p className="mt-4 text-lg leading-[1.4] text-graphite" data-fade-text="">Project and social links may take you to other websites. Those services handle information according to their own privacy policies.</p>
            <TitleReveal className="display mt-10 text-display-sm">Questions</TitleReveal>
            <p className="mt-4 text-lg leading-[1.4] text-graphite" data-fade-text="">For questions about information shared through this portfolio, email <a href="mailto:yadunandpavithran05@gmail.com">yadunandpavithran05@gmail.com</a>.</p>
          </Reveal>
        </section>
      </main>
    </SiteFrame>
  );
}
