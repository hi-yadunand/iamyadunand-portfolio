import { ThemeSwitcher } from "./theme-switcher";
import { ButtonLabel } from "./button-label";

export const socials = [
  { label: "GitHub", href: "https://github.com/hi-yadunand" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/yadunand-pavithran/" },
  { label: "X", href: "https://x.com/hi_yadunand" },
];

export function FooterCallToAction({ projectsHref }) {
  return (
    <section className="portfolio-cta" data-footer-backdrop="" aria-labelledby="footer-cta-title">
      <div className="portfolio-cta__scene">
        <p className="label text-signal">Have an idea?</p>
        <h2 id="footer-cta-title" className="display">Let's create what's next.</h2>
        <div className="portfolio-cta__links">
          <a href="/contact#brief" className="portfolio-cta__link">
            <img src="/images/illustrations/letscode.jpg" alt="" width="3000" height="1816" loading="lazy" decoding="async" />
            <span className="btn btn-solid"><ButtonLabel>Start a conversation</ButtonLabel></span>
          </a>
          <a href={projectsHref} className="portfolio-cta__link">
            <img src="/images/mockups/zappo.webp" alt="" width="720" height="480" loading="lazy" decoding="async" />
            <span className="btn btn-work"><ButtonLabel>Explore my work</ButtonLabel></span>
          </a>
        </div>
      </div>
    </section>
  );
}

export function PortfolioFooter({ showThemeSwitcher }) {
  return (
    <footer data-profile-footer="" className="overflow-hidden">
      <div className="portfolio-footer__content">
        <a href="/" className="portfolio-footer__mark" aria-label="Yadunand Pavithran, home">YP</a>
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
          <a href="/privacy">Privacy Policy</a>
          <div className="portfolio-footer__socials">
            {socials.map(({ label, href }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
            ))}
          </div>
        </div>
        {showThemeSwitcher && <ThemeSwitcher />}
      </div>
    </footer>
  );
}
