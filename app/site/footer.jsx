import { GithubIcon, LinkedinIcon, NewTwitterIcon } from "@hugeicons/core-free-icons";
import Icon from "../../components/Icon";
import { ThemeSwitcher } from "./theme-switcher";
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
        <h2 id="footer-cta-title" className="display">Let's create<br />what's next.</h2>
        <div className="portfolio-cta__links">
          <a href="/contact#brief" className="portfolio-cta__link">
            <img src="/images/illustrations/letscode.webp" alt="" width="3000" height="1816" loading="lazy" decoding="async" />
            <span className="btn btn-solid"><ButtonLabel>Start a conversation</ButtonLabel></span>
          </a>
          <a href={projectsHref} className="portfolio-cta__link">
            <img src="/images/mockups/zappo.webp" alt="" width="2400" height="1800" loading="lazy" decoding="async" />
            <span className="btn btn-work"><ButtonLabel>Explore my work</ButtonLabel></span>
          </a>
        </div>
      </div>
    </section>
  );
}

export function PortfolioFooter({ showThemeSwitcher }) {
  return (
    <footer data-profile-footer="">
      <div className="portfolio-footer__background" aria-hidden="true" />
      <div className="portfolio-footer__content">
        <a href="/" className="portfolio-footer__mark" aria-label="Yadunand Pavithran, home">
          <img src="/images/profile/iamyadunand_white_stroke.webp" width="384" height="384" alt="" loading="lazy" decoding="async" />
        </a>
        <p className="portfolio-footer__wordmark">
          <a href="mailto:yadunandpavithran05@gmail.com" className="portfolio-footer__talk-link">
            <span className="portfolio-footer__talk-text">Let's talk</span>
            <canvas className="portfolio-footer__halftone" aria-hidden="true" />
          </a>
        </p>
        <nav aria-label="Footer" className="portfolio-footer__nav">
          <a href="/">Home</a>
          <a href="/work">Work</a>
          <a href="/services">Services</a>
          <a href="/#about">About me</a>
          <a href="/contact">Contact</a>
        </nav>
        <div className="portfolio-footer__info">
          <p>Yadunand<br />Pavithran</p>
          <a href="mailto:yadunandpavithran05@gmail.com">yadunandpavithran05@gmail.com</a>
        </div>
        <div className="portfolio-footer__legal">
          <p>Legal</p>
          <a href="/privacy">Privacy Policy</a>
          <div className="portfolio-footer__socials">
            {socials.map(({ label, href, icon }) => (
              <a key={href} href={href} aria-label={label} target="_blank" rel="noopener noreferrer">
                <Icon icon={icon} size={18} strokeWidth={1.8} />
              </a>
            ))}
          </div>
        </div>
        {showThemeSwitcher && <ThemeSwitcher />}
      </div>
    </footer>
  );
}
