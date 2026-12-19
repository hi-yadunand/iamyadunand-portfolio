import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import Icon from "../../components/Icon";
import { ThemeSwitcher } from "./theme-switcher";

export const socials = [
  { label: "GitHub", href: "https://github.com/hi-yadunand" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/yadunand-pavithran/" },
  { label: "X", href: "https://x.com/hi_yadunand" },
];

export function FooterCallToAction({ projectsHref }) {
  return (
    <section className="portfolio-cta" data-footer-backdrop="" aria-labelledby="footer-cta-title">
      <div className="portfolio-cta__scene shell text-center">
        <p className="label text-signal">HAVE AN IDEA?</p>
        <h2 id="footer-cta-title" aria-label="Let's create what's next." className="display text-display-xl">
          Let's create{" "}
          <span className="portfolio-cta__illustration" aria-hidden="true">
            <img src="/images/illustrations/codingdesk.webp" alt="" width="1254" height="1254" loading="lazy" decoding="async" />
          </span>
          <span className="block">what's next.</span>
        </h2>
        <div className="flex flex-wrap justify-center gap-3">
          <a href="/contact#brief" className="btn btn-solid">
            <span className="roll">
              <span data-text="Start a conversation">Start a conversation</span>
            </span>
            <span className="size-3.5 icon-slot"><Icon icon={ArrowUpRight01Icon} size={18} /></span>
          </a>
          <a href={projectsHref} className="btn">
            <span className="roll">
              <span data-text="Explore my work">Explore my work</span>
            </span>
            <span className="size-3.5 icon-slot"><Icon icon={ArrowUpRight01Icon} size={18} /></span>
          </a>
        </div>
      </div>
    </section>
  );
}

export function PortfolioFooter({ showThemeSwitcher }) {
  return (
    <footer data-profile-footer="" className="overflow-hidden bg-ink text-paper">
      <div className="portfolio-footer__content shell">
        <div className="portfolio-footer__details">
          <div className="portfolio-footer__info">
            <p className="portfolio-footer__label">Portfolio@26</p>
            <a className="portfolio-footer__contact" href="mailto:yadunandpavithran05@gmail.com">yadunandpavithran05@gmail.com</a>
            {showThemeSwitcher && <ThemeSwitcher />}
          </div>
          <div>
            <p className="portfolio-footer__label">Explore</p>
            <ul>
              <li>
                <a href="/">Home</a>
              </li>
              <li>
                <a href="/work">Work</a>
              </li>
              <li>
                <a href="/services">Services</a>
              </li>
              <li>
                <a href="/contact">Contact</a>
              </li>
            </ul>
          </div>
          <div>
            <p className="portfolio-footer__label">Follow</p>
            <ul>
              {socials.map(({ label, href }) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noopener noreferrer">{label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="portfolio-footer__wordmark">
          <a href="mailto:yadunandpavithran05@gmail.com" className="portfolio-footer__talk-link">
            <span className="portfolio-footer__talk-text">Let's talk</span>
            <canvas className="portfolio-footer__halftone" aria-hidden="true" />
          </a>
        </p>
      </div>
    </footer>
  );
}
