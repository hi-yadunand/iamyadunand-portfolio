import { socials } from "./footer";

const home = { page: "home", href: "/", label: "Home" };
const links = [
  { page: "projects", href: "/projects", label: "Work" },
  { href: "/#about", label: "About" },
  { page: "services", href: "/services", label: "Services" },
  { page: "contact", href: "/contact", label: "Contact" },
];

function Dots() {
  return (
    <span className="nav-dots" aria-hidden="true">
      <i /><i /><i />
    </span>
  );
}

export function SiteHeader({ page }) {
  return (
    <>
      <header data-header="" data-on-dark={page === "contact" ? "" : undefined}>
        <a href="/" className="nav-glass nav-brand" aria-label="Yadunand Pavithran, home">
          <span>Yadunand Pavithran</span>
        </a>
        <nav className="nav-glass nav-links" aria-label="Main">
          <div>
            {links.map(link => (
              <a key={link.href} href={link.href} aria-current={page === link.page ? "page" : undefined}>
                <span className="roll"><span data-text={link.label}>{link.label}</span></span>
              </a>
            ))}
          </div>
        </nav>
        <button className="nav-glass nav-toggle" type="button" data-menu-toggle=""
          aria-label="Open menu" aria-expanded="false" aria-controls="site-menu" aria-haspopup="dialog">
          <Dots />
        </button>
      </header>

      <dialog id="site-menu" data-menu="" data-lenis-prevent="" aria-label="Site menu">
        <div className="menu-panels">
          <button className="menu-close" type="button" data-menu-toggle="" aria-label="Close menu">
            <Dots />
          </button>
          <a className="menu-profile" href="/#about">
            <img src="/images/profile/menu-portrait.webp" width="960" height="540" alt="" />
            <span>About me</span>
          </a>
          <a className="menu-contact" href="/contact#brief"><span>Let's talk</span></a>
        </div>
        <div className="menu-bottom">
          <nav aria-label="Menu" className="menu-links">
            {[home, ...links].map((link, index) => (
              <a key={link.href} href={link.href} aria-current={page === link.page ? "page" : undefined}
                style={{ "--index": index }}>
                <span>{link.label}</span>
              </a>
            ))}
          </nav>
          <div className="menu-info">
            <div className="menu-contact-links">
              <a href="mailto:yadunandpavithran05@gmail.com">Write me</a>
              <a href="/contact#brief">Start a project</a>
            </div>
            <div className="menu-socials">
              <p>Socials</p>
              {socials.map(({ label, href }) => (
                <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
              ))}
            </div>
            <p className="menu-time">India <span data-clock="Asia/Kolkata" /></p>
          </div>
        </div>
      </dialog>
    </>
  );
}
