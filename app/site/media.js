import versions from "./media-manifest.json" with { type: "json" };

// Images and videos are served from Cloudflare R2 (media.iamyadunand.com) when
// NEXT_PUBLIC_MEDIA_URL is set at build time, and from /public otherwise.
export const MEDIA_URL = (process.env.NEXT_PUBLIC_MEDIA_URL || "").replace(/\/+$/, "");

/**
 * Turns a site path such as "/images/x.webp" into its served URL. On R2 the URL
 * carries a content fingerprint (?v=…), so files can be cached for a year and a
 * replaced file is fetched fresh straight away.
 */
export const media = (path) => {
  if (!MEDIA_URL) return path;
  const version = versions[path];
  return `${MEDIA_URL}${path}${version ? `?v=${version}` : ""}`;
};
