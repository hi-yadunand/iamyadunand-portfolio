// Uploads public/images and public/videos to the Cloudflare R2 bucket that
// serves media.iamyadunand.com. Needs `npx wrangler login` first.
//
//   node scripts/upload-media.mjs            upload everything
//   node scripts/upload-media.mjs videos     only paths that start with "videos"
//
// Files whose names aren't URL-safe (spaces, etc.) are skipped, so source
// exports like "Showreel v3.mp4" left in public/ never get published.
import { readdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { join, relative, sep, extname } from "node:path";

const BUCKET = process.env.R2_BUCKET || "iamyadunand-media";
const root = join(process.cwd(), "public");
const only = process.argv[2] || "";
const types = {
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".gif": "image/gif", ".svg": "image/svg+xml", ".avif": "image/avif",
  ".mp4": "video/mp4", ".webm": "video/webm",
};
// The site requests every file with a content fingerprint (?v=…, see
// scripts/media-manifest.mjs), so each URL can be cached for a year.
// Upload before deploying, so a new fingerprint never points at an old file.
const CACHE = "public, max-age=31536000, immutable";

let uploaded = 0;
for (const folder of ["images", "videos"]) {
  const files = await readdir(join(root, folder), { recursive: true, withFileTypes: true });
  for (const entry of files) {
    if (!entry.isFile()) continue;
    const key = relative(root, join(entry.parentPath, entry.name)).split(sep).join("/");
    const type = types[extname(key).toLowerCase()];
    if (!type || !key.startsWith(only)) continue;
    if (!/^[\w./-]+$/.test(key)) { console.log(`skip  ${key} (name isn't URL-safe)`); continue; }
    // Retry a few times so a dropped connection doesn't stop the whole sync.
    for (let attempt = 1; ; attempt++) {
      try {
        execFileSync("npx", ["--no-install", "wrangler", "r2", "object", "put", `${BUCKET}/${key}`, "--remote",
          "--file", join(root, key), "--content-type", type, "--cache-control", CACHE], { stdio: "ignore" });
        break;
      } catch (error) {
        if (attempt === 4) throw new Error(`Couldn't upload ${key} after 4 tries`, { cause: error });
        console.log(`retry ${key} (${attempt})`);
        execFileSync("sleep", [String(attempt * 3)]);
      }
    }
    console.log(`put   ${key}`);
    uploaded++;
  }
}
console.log(`\n${uploaded} files uploaded to r2://${BUCKET}`);
