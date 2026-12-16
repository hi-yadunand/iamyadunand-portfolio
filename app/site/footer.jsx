import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import Icon from "../../components/Icon";

export const socials = [
  { label: "GitHub", href: "https://github.com/hi-yadunand" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/yadunand-pavithran/" },
  { label: "X", href: "https://x.com/hi_yadunand" },
];

export function FooterCallToAction({ projectsHref }) {
  return (
    <section className="portfolio-cta mt-24 md:mt-40" data-footer-backdrop="" aria-labelledby="footer-cta-title">
      <div className="portfolio-cta__scene shell py-14 text-center md:py-24">
        <p className="label mb-8 text-signal">HAVE AN IDEA?</p>
        <h2 id="footer-cta-title" aria-label="Let's create what's next." className="display text-display-xl">
          Let's create{" "}
          <span className="portfolio-cta__illustration" aria-hidden="true">
            <img src="/images/illustrations/codingdesk.webp" alt="" width="1254" height="1254" loading="lazy" decoding="async" />
          </span>
          <span className="block">what's next.</span>
        </h2>
        <div className="mt-10 flex flex-wrap justify-center gap-3 md:mt-14">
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

export function PortfolioFooter() {
  return (
    <footer data-profile-footer="" className="overflow-hidden bg-ink text-paper" data-dark="">
      <div className="portfolio-footer__content shell">
        <div className="portfolio-footer__top">
          <video data-profile-video="" className="portfolio-footer__profile-video" muted playsInline preload="metadata" width="540" height="540" aria-label="Video profile of Yadunand Pavithran">
            <source src="/assets/video/howdyiamyadunand.mp4#t=0.001" type="video/mp4" />
          </video>
          <div>
            <p className="portfolio-footer__label">Explore</p>
            <ul>
              <li>
                <a href="/">Home</a>
              </li>
              <li>
                <a href="/projects">Projects</a>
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
        <div className="portfolio-footer__rule">
          <a className="portfolio-footer__contact" data-profile-video-trigger="" href="mailto:yadunandpavithran05@gmail.com">yadunandpavithran05@gmail.com</a>
          <p>Portfolio@26</p>
        </div>
      </div>
      <p className="portfolio-footer__wordmark">
        <a data-profile-video-trigger="" href="mailto:yadunandpavithran05@gmail.com" className="portfolio-footer__talk-link">
          <span className="portfolio-footer__talk-text">Let's talk</span>
          <canvas className="portfolio-footer__halftone" aria-hidden="true" />
        </a>
      </p>
    </footer>
  );
}
