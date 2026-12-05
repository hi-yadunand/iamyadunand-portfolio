import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const dynamic = "force-static";

export async function GET() {
  const packageDirectory = join(process.cwd(), "node_modules", "lenis");
  const [module, license] = await Promise.all([
    readFile(join(packageDirectory, "dist", "lenis.mjs"), "utf8"),
    readFile(join(packageDirectory, "LICENSE"), "utf8"),
  ]);
  const source = module.replace(/\n\/\/# sourceMappingURL=[^\n]*\n?$/, "\n");

  // The shared browser runtime imports this package from the static export.
  return new Response(`/*\n${license.trim()}\n*/\n${source}`, {
    headers: { "Content-Type": "text/javascript; charset=utf-8" },
  });
}
