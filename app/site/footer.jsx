import { TitleReveal } from "@/components/ui/title-reveal";
import { GithubIcon, LinkedinIcon, NewTwitterIcon } from "@hugeicons/core-free-icons";
import Icon from "../../components/Icon";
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
        <p className="label text-signal">Have an idea?</p>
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
    <footer data-profile-footer="">
      <div className="portfolio-footer__content">
        <div className="portfolio-footer__columns">
          <nav aria-label="Footer">
            <h2>Menu</h2>
            <a href="/projects">Projects</a>
            <a href="/services">Services</a>
            <a href="/#about">About me</a>
            <a href="/contact">Contact</a>
          </nav>
          <div>
            <h2>Based in</h2>
            <p>India</p>
          </div>
          <div>
            <h2>Contact</h2>
            <a href="mailto:yadunandpavithran05@gmail.com">yadunandpavithran05@gmail.com</a>
            <a href="/contact#brief">Start a project</a>
          </div>
          <div>
            <h2>Socials</h2>
            <div className="portfolio-footer__socials">
              {socials.map(({ label, href, icon }) => (
                <a key={href} href={href} aria-label={label} target="_blank" rel="noopener noreferrer">
                  <Icon icon={icon} size={20} strokeWidth={1.8} />
                </a>
              ))}
            </div>
          </div>
        </div>
        <a href="/" className="portfolio-footer__wordmark" aria-label="Yadunand Pavithran, home">
          <svg viewBox="0 0 1000 152" aria-hidden="true">
            <text y="140" fontSize="188" letterSpacing="-9" textLength="1000" lengthAdjust="spacingAndGlyphs" fill="currentColor">YADUNAND</text>
          </svg>
          <canvas aria-hidden="true" />
        </a>
        <div className="portfolio-footer__legal">
          <a href="/privacy">Privacy Policy</a>
          <a href="https://buymeacoffee.com/yadunand" target="_blank" rel="noopener noreferrer">Support</a>
          <p>© {new Date().getFullYear()} Yadunand Pavithran. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
