import { scriptsFor, stylesFor } from "./assets";
import { PortfolioFooter } from "./footer";
import { SiteHeader } from "./header";
import { Preloader } from "./preloader";
import { SiteRuntime } from "./runtime";

export function SiteFrame({ page, children }) {
  return (
    <>
      {stylesFor(page).map(href => <link key={href} rel="stylesheet" href={href} precedence="portfolio" />)}
      <Preloader />
      <SiteHeader page={page} />
      {children}
      <PortfolioFooter reveal={page !== "contact"} />
      <SiteRuntime scripts={scriptsFor(page)} />
    </>
  );
}
