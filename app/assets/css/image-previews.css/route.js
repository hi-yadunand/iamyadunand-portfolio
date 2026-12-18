import { readdir } from "node:fs/promises";
import { join, sep } from "node:path";
import sharp from "sharp";

export const dynamic = "force-static";

// A single cacheable stylesheet supplies previews even for lazy gallery images.
export async function GET() {
  const directory = join(process.cwd(), "public", "images");
  const files = await readdir(directory, { recursive: true });
  const images = files.filter(file => /\.(webp|png|jpe?g)$/i.test(file)).sort();
  const rules = await Promise.all(images.map(async file => {
    const preview = await sharp(join(directory, file))
      .resize(16, 16, { fit: "inside" })
      .blur(0.8)
      .webp({ quality: 45 })
      .toBuffer();
    const src = JSON.stringify(`/images/${file.split(sep).join("/")}`);
    return `img[src=${src}]:not([data-image-ready]){background-image:url(data:image/webp;base64,${preview.toString("base64")})}`;
  }));
  return new Response(rules.join("\n"), {
    headers: { "Content-Type": "text/css; charset=utf-8" },
  });
}
