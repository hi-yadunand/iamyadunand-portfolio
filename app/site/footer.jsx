import HalftoneWordmarkFooter from "@/components/ui/halftone-wordmark-footer";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { TitleReveal } from "@/components/ui/title-reveal";
import { GithubIcon, LinkedinIcon, NewTwitterIcon } from "@hugeicons/core-free-icons";
import { ButtonLabel } from "./button-label";

export const socials = [
  { label: "GitHub", icon: GithubIcon, href: "https://github.com/hi-yadunand" },
  { label: "LinkedIn", icon: LinkedinIcon, href: "https://www.linkedin.com/in/yadunand-pavithran/" },
  { label: "X", icon: NewTwitterIcon, href: "https://x.com/hi_yadunand" },
];

export function FooterCallToAction({ projectsHref }) {
  return (
    <section className="portfolio-cta" data-footer-backdrop="" aria-labelledby="footer-cta-title">
      <div className="portfolio-cta__scene">
        <p className="label text-signal" data-fade-text="">Have an idea?</p>
        <TitleReveal id="footer-cta-title" className="display">{"Let's create\nwhat's next."}</TitleReveal>
        <div className="portfolio-cta__links">
          <a href="/contact#brief" className="portfolio-cta__link">
            <img src="/images/illustrations/letscode.webp" alt="" width="3000" height="1816" loading="lazy" decoding="async" />
            <span className="btn btn-solid"><ButtonLabel>Start a conversation</ButtonLabel></span>
          </a>
          <a href={projectsHref} className="portfolio-cta__link">
            <img src="/images/mockups/zappo.webp" alt="" width="2400" height="1800" loading="lazy" decoding="async" />
            <span className="btn btn-work"><ButtonLabel>Explore my projects</ButtonLabel></span>
          </a>
        </div>
      </div>
    </section>
  );
}

export function PortfolioFooter() {
  return (
    <HalftoneWordmarkFooter
      wordmark="YADUNAND"
      label="Yadunand Pavithran"
      meta="©2026 · India"
      columns={[
        { title: "Menu", links: [
          { label: "Projects", href: "/projects" },
          { label: "Services", href: "/services" },
          { label: "About", href: "/#about" },
          { label: "Contact", href: "/contact" },
        ] },
        { title: "Connect", links: [
          { label: "Start a project", href: "/contact#brief" },
          { label: "Privacy", href: "/privacy" },
          { label: "Cookies", href: "/privacy#cookies" },
          { label: "Support", href: "https://buymeacoffee.com/yadunand" },
        ] },
        { title: "Contact", links: [
          { label: "yadunandpavithran05@gmail.com", href: "mailto:yadunandpavithran05@gmail.com" },
          { label: "GitHub", href: "https://github.com/hi-yadunand" },
          { label: "LinkedIn", href: "https://www.linkedin.com/in/yadunand-pavithran/" },
        ] },
      ]}
      palette={{ background: "var(--footer-bg)", ink: "var(--footer-ink)", warm: "var(--footer-warm)" }}
      beam="var(--footer-beam)"
      crop={0}
      fontFamily='"PP Neue Montreal", ui-sans-serif, system-ui, sans-serif'
      fontWeight={800}
      monoFamily='"PP Neue Montreal", ui-sans-serif, system-ui, sans-serif'
      height="clamp(600px, 92svh, 1100px)"
      backToTop
      actions={<ThemeToggle />}
    />
  );
}
