import { copyFile, mkdir } from "node:fs/promises";

const output = new URL("../out/", import.meta.url);

// Next emits extensionless canonicals with .html files. Mirror those files
// as directory indexes for static hosts that resolve clean routes as folders.
for (const route of ["work", "projects", "services", "contact", "privacy"]) {
  const directory = new URL(`${route}/`, output);
  await mkdir(directory, { recursive: true });
  await copyFile(new URL(`${route}.html`, output), new URL("index.html", directory));
}

// When images and videos are served from Cloudflare R2, don't ship a second
// copy to GitHub Pages. The favicon stays on the site's own domain.
if (process.env.NEXT_PUBLIC_MEDIA_URL) {
  const { cp, rm } = await import("node:fs/promises");
  const keep = "images/profile/iamyadunand-favicon.webp";
  const favicon = new URL(keep, output);
  const saved = new URL("favicon.keep", output);
  await cp(favicon, saved);
  await rm(new URL("images/", output), { recursive: true, force: true });
  await rm(new URL("videos/", output), { recursive: true, force: true });
  await mkdir(new URL("images/profile/", output), { recursive: true });
  await cp(saved, favicon);
  await rm(saved);
}
