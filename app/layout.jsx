import "./globals.css";
import { baseStylesheet } from "./site/assets";
import { boot } from "./site/boot";
import { MEDIA_URL } from "./site/media";
import SmoothScroll from "../components/SmoothScroll";

export const metadata = {
  icons: { icon: { url: "/images/profile/iamyadunand-favicon.webp", type: "image/webp" } },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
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
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
