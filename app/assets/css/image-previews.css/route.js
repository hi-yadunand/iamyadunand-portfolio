import { readdir } from "node:fs/promises";
import { join, sep } from "node:path";
import sharp from "sharp";
import { showcase } from "../../../work/showcase.js";
import { media } from "../../../site/media.js";

export const dynamic = "force-static";

// A single cacheable stylesheet supplies previews even for lazy gallery images.
export async function GET() {
  const directory = join(process.cwd(), "public", "images");
  const files = await readdir(directory, { recursive: true });
  // Full-resolution srcset variants use the preview of their fallback src.
  const images = files.filter(file => file.endsWith(".webp") && !file.startsWith(join("mockups", "full") + sep)).sort();
  const screenshots = new Set(showcase.map(project => project.image));
  const rules = await Promise.all(images.map(async file => {
    const preview = await sharp(join(directory, file))
      .resize(16, 16, { fit: "inside" })
      .blur(0.8)
      .webp({ quality: 45 })
      .toBuffer();
    const src = media(`/images/${file.split(sep).join("/")}`);
    const image = `img[src=${JSON.stringify(src)}]`;
    const url = `url(data:image/webp;base64,${preview.toString("base64")})`;
    // A transparent image would expose a second copy behind its edges before hydration.
    const { hasAlpha } = await sharp(preview).metadata();
    const placeholder = hasAlpha ? "" : `${image}:not([data-image-ready]){background-image:${url}}`;
    // Keep the tiny, diffused preview behind the glass after the screenshot loads.
    if (!screenshots.has(src)) return placeholder;
    return `${placeholder}\n[data-project-preview]:has(>${image}){--glass-art:${url}}`;
  }));
  // Leave room for the gallery's more specific background-size: contain rules.
  const layout = `img[src^=${JSON.stringify(media("/images/"))}]:where(:not([data-image-ready])){background-position:center;background-size:cover;background-repeat:no-repeat}`;
  return new Response([layout, ...rules].join("\n"), {
    headers: { "Content-Type": "text/css; charset=utf-8" },
  });
}
