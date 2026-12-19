import { scriptsFor, stylesFor } from "./assets";
import { FooterCallToAction, PortfolioFooter } from "./footer";
import { SiteHeader } from "./header";
import { Preloader } from "./preloader";
import { SiteRuntime } from "./runtime";

export function SiteFrame({ page, children, preloader = <Preloader /> }) {
  return (
    <>
      {stylesFor(page).map(href => <link key={href} rel="stylesheet" href={href} precedence="portfolio" />)}
      {preloader}
      <SiteHeader page={page} />
      {page !== "contact" && children}
      <div className="portfolio-outro">
        {page === "contact" ? children : (
          <FooterCallToAction projectsHref={page === "work" ? "#all-projects" : "/work"} />
        )}
        <PortfolioFooter showThemeSwitcher={page !== "contact"} />
      </div>
      <SiteRuntime scripts={scriptsFor(page)} />
    </>
  );
}
