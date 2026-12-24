// Fingerprints every file in public/images and public/videos so R2 URLs can
// carry ?v=<hash>. A changed file gets a new URL, so browsers and Cloudflare can
// cache each one for a year without ever serving a stale copy.
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";

const root = join(process.cwd(), "public");
const manifest = {};
for (const folder of ["images", "videos"]) {
  const entries = await readdir(join(root, folder), { recursive: true, withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const file = join(entry.parentPath, entry.name);
    const key = "/" + relative(root, file).split(sep).join("/");
    if (!/^[\w./-]+$/.test(key) || !/\.(webp|png|jpe?g|gif|svg|avif|mp4|webm)$/i.test(key)) continue;
    manifest[key] = createHash("sha256").update(await readFile(file)).digest("hex").slice(0, 10);
  }
}
const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(new URL("../app/site/media-manifest.json", import.meta.url), JSON.stringify(sorted, null, 1) + "\n");
console.log(`media manifest: ${Object.keys(sorted).length} files`);
