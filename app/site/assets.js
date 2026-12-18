export const baseStylesheet = "/_astro/BaseLayout.B-BnKKTW.css";
export const baseRuntime = "/_astro/BaseLayout.astro_astro_type_script_index_0_lang.Dpw5V1aT.js";

const commonFooter = ["footer-halftone"];
const routeModules = {
  home: ["helix-hero", "hero-waves", ...commonFooter, "testimonial-marquee"],
  work: commonFooter,
  services: ["service-cards", ...commonFooter],
  contact: [...commonFooter, "contact-gradient-ascii", "contact-form"],
  privacy: commonFooter,
};

const beacon = {
  src: "/assets/vendor/cloudflare-beacon.js",
  integrity: "sha512-UKNk8GbxkABxKcXYuLkO16EleLGUkcvJWtpSNmExE0Too3ZaFAxTscNWEc1OdAv5/BikHawapSCaiD2XCmp+Bw==",
  crossOrigin: "anonymous",
  data: '{"version":"2024.11.0","token":"cafbd0512f3a4a4f99b029b53309d22c","r":1,"spa":2}',
};

export function scriptsFor(page) {
  const modules = routeModules[page].map(name => ({
    src: `/assets/js/${name}.js`,
    afterPreloader: name === "hero-waves" || name === "contact-gradient-ascii",
  }));
  if (page === "work") return [{ src: baseRuntime }, ...modules];
  if (page === "home") return [{ src: baseRuntime }, ...modules, beacon];
  return [{ src: baseRuntime }, beacon, ...modules];
}

const routeStyles = {
  home: [
    "project-cards",
    "https://fonts.googleapis.com/css2?family=Anton&display=swap",
    "helix-hero", "code-thrive-highlight", "record", "portfolio-footer", "testimonial-marquee", "workflow",
  ],
  work: ["project-cards", "portfolio-footer"],
  services: ["service-cards", "portfolio-footer"],
  contact: ["portfolio-footer", "contact-background", "contact-layout"],
  privacy: ["portfolio-footer"],
};

export function stylesFor(page) {
  return [
    ...routeStyles[page].map(style => style.startsWith("https:") ? style : `/assets/css/${style}.css`),
    "/assets/css/preloader.css",
    "/assets/css/image-previews.css",
  ];
}
