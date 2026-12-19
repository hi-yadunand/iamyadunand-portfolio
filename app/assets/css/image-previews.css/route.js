import { readdir } from "node:fs/promises";
import { join, sep } from "node:path";
import sharp from "sharp";
import { showcase } from "../../../work/showcase.js";

export const dynamic = "force-static";

// A single cacheable stylesheet supplies previews even for lazy gallery images.
export async function GET() {
  const directory = join(process.cwd(), "public", "images");
  const files = await readdir(directory, { recursive: true });
  const images = files.filter(file => /\.(webp|png|jpe?g)$/i.test(file)).sort();
  const screenshots = new Set(showcase.map(project => project.image));
  const rules = await Promise.all(images.map(async file => {
    const preview = await sharp(join(directory, file))
      .resize(16, 16, { fit: "inside" })
      .blur(0.8)
      .webp({ quality: 45 })
      .toBuffer();
    const src = `/images/${file.split(sep).join("/")}`;
    const image = `img[src=${JSON.stringify(src)}]`;
    const url = `url(data:image/webp;base64,${preview.toString("base64")})`;
    const placeholder = `${image}:not([data-image-ready]){background-image:${url}}`;
    // Keep the tiny, diffused preview behind the glass after the screenshot loads.
    if (!screenshots.has(src)) return placeholder;
    return `${placeholder}\n[data-project-preview]:has(>${image}){--glass-art:${url}}`;
  }));
  return new Response(rules.join("\n"), {
    headers: { "Content-Type": "text/css; charset=utf-8" },
  });
}
