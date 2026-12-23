import "./globals.css";
import { baseStylesheet } from "./site/assets";
import { boot } from "./site/boot";
import SmoothScroll from "../components/SmoothScroll";

const GTM_ID = "GTM-W38GQGJ4";
const gtm = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`;

export const metadata = {
  icons: { icon: { url: "/images/profile/iamyadunand-favicon.webp", type: "image/webp" } },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        {/* Google Tag Manager */}
        <script dangerouslySetInnerHTML={{ __html: gtm }} />
        <script src="/assets/js/page-transitions.js" />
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
      </body>
    </html>
  );
}
