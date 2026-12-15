import Reveal from "../../components/Reveal";
import { BlurReveal } from "@/components/ui/blur-reveal";
import { FooterCallToAction } from "../site/footer";
import { SiteFrame } from "../site/site-frame";
import { pageMetadata } from "../site/metadata";

export const metadata = pageMetadata.privacy;

export default function PrivacyPage() {
  return (
    <SiteFrame page="privacy">
      <main>
        <section data-nav-intro="" className="shell pt-32 md:pt-40" style={{"paddingBottom": "6rem"}}>
          <p className="label">Yadunand Pavithran · Portfolio</p>
          <BlurReveal as="h1" waitForPreloader className="display mt-6 text-display-lg">Privacy</BlurReveal>
          <Reveal delay={0.1} className="mt-10 max-w-2xl" style={{"overflowWrap": "anywhere"}}>
            <h2 className="display text-display-sm">Getting in touch</h2>
            <p className="mt-4 text-lg leading-[1.4] text-graphite">The contact link opens your email app. Information you choose to include in an email is shared with Yadunand Pavithran so I can respond to your enquiry.</p>
            <h2 className="display mt-10 text-display-sm">External services</h2>
            <p className="mt-4 text-lg leading-[1.4] text-graphite">Project and social links may take you to other websites. Those services handle information according to their own privacy policies.</p>
            <h2 className="display mt-10 text-display-sm">Questions</h2>
            <p className="mt-4 text-lg leading-[1.4] text-graphite">For questions about information shared through this portfolio, email <a href="mailto:yadunandpavithran05@gmail.com">yadunandpavithran05@gmail.com</a>.</p>
          </Reveal>
        </section>
        <FooterCallToAction />
      </main>
    </SiteFrame>
  );
}
