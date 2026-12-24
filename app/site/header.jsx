import { ButtonLabel } from "./button-label";
import { socials } from "./footer";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { media } from "./media";

const links = [
  { page: "home", href: "/", label: "Home" },
  { page: "projects", preview: "work", href: "/projects", label: "Projects" },
  { page: "services", href: "/services", label: "Services" },
  { page: "contact", href: "/contact", label: "Contact" },
];

function NavBar({ expanded = false }) {
  return (
    <div className="nav-bar">
      <a href="/" className="nav-brand" aria-label="Yadunand Pavithran, home">
        <img src={media("/images/profile/navbar-portrait.webp")} width="32" height="32" alt="" />
        <span>Yadunand Pavithran</span>
      </a>
      <button className={expanded ? "menu-close" : "nav-toggle"} type="button" data-menu-toggle=""
        aria-label={expanded ? "Close menu" : "Open menu"} aria-expanded={expanded}
        aria-controls="site-menu" aria-haspopup={expanded ? undefined : "dialog"}>
        <span className="nav-icon" aria-hidden="true"><i /><i /></span>
      </button>
    </div>
  );
}

export function SiteHeader({ page }) {
  return (
    <>
      <header data-header="">
        <NavBar />
      </header>

      <dialog id="site-menu" data-menu="" data-lenis-prevent="" aria-label="Site menu">
        <NavBar expanded />
        <div className="menu-content">
          <div className="menu-grid">
            <nav aria-label="Main" className="menu-links">
              {links.map(link => (
                <a key={link.href} href={link.href} aria-current={page === link.page ? "page" : undefined}>
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="menu-preview">
              <a className="menu-profile" href="/#about">
                <img src={media("/images/profile/menu-portrait.webp")} width="960" height="540" alt="" />
                <span>About me ↗</span>
              </a>
              {links.map(link => (
                <img key={link.page} src={media(`/images/menu-previews/${link.preview ?? link.page}.webp`)} width="960" height="540"
                  loading="lazy" alt="" />
              ))}
            </div>
            <div className="menu-bottom">
              <div className="menu-socials">
                {socials.map(({ label, href }) => (
                  <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
                ))}
              </div>
              <div className="menu-actions">
                <ThemeToggle className="menu-theme" />
                <a className="btn" href="/contact#brief">
                  <ButtonLabel>Start a project</ButtonLabel>
                </a>
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
