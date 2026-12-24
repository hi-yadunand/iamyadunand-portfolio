import "./globals.css";
import { baseStylesheet } from "./site/assets";
import { boot } from "./site/boot";
import { MEDIA_URL } from "./site/media";
import SmoothScroll from "../components/SmoothScroll";
import { ConsentBanner } from "../components/ui/consent-banner";

const GTM_ID = "GTM-W38GQGJ4";
// Consent Mode v2 defaults must reach the dataLayer before Tag Manager loads.
// Analytics stays denied until the visitor accepts in the cookie banner; ads are never used.
const consentDefaults = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
var consent=(document.cookie.match(/(?:^|;\\s*)yadunand-consent=(granted|denied)(?:;|$)/)||[])[1];
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:consent==='granted'?'granted':'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});
gtag('set','ads_data_redaction',true);`;
const gtm = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`;

export const metadata = {
  icons: { icon: { url: "/images/profile/iamyadunand-favicon.webp", type: "image/webp" } },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        {/* Google Tag Manager, behind Consent Mode */}
        <script dangerouslySetInnerHTML={{ __html: consentDefaults }} />
        <script dangerouslySetInnerHTML={{ __html: gtm }} />
        <script src="/assets/js/page-transitions.js" />
        {/* Open the connection to the R2 media host while the page is still loading. */}
        {MEDIA_URL ? <link rel="preconnect" href={MEDIA_URL} /> : null}
        {MEDIA_URL ? <link rel="dns-prefetch" href={MEDIA_URL} /> : null}
        <link rel="preload" href="/fonts/PPNeueMontreal-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/assets/css/navigation.css" as="style" />
        <link rel="stylesheet" href={baseStylesheet} precedence="portfolio" />
        <link rel="stylesheet" href="/assets/css/site-navigation.css" precedence="portfolio" />
      </head>
      <body>
        <noscript>
          <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0" width="0" style={{ display: "none", visibility: "hidden" }} title="Google Tag Manager" />
        </noscript>
        <SmoothScroll>{children}</SmoothScroll>
        <ConsentBanner />
      </body>
    </html>
  );
}
