// Boost-X entry: copy POSTS.json (the list of our X post addresses)
// into the output directory, byte for byte, on every run.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const source = join(repoRoot, "POSTS.json");

const raw = readFileSync(source, "utf8");
const parsed = JSON.parse(raw) as { posts?: unknown };
if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
  throw new Error("POSTS.json must hold a posts list of 1 to 4 addresses");
}
for (const post of parsed.posts) {
  if (typeof post !== "string" || !/^https:\/\/(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(post)) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
}

const configured = process.env.MAKEFUN_OUTPUT_DIR;
const outputDir = configured
  ? isAbsolute(configured)
    ? configured
    : resolve(repoRoot, configured)
  : "/output";

if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });
copyFileSync(source, join(outputDir, "POSTS.json"));
console.log(`boost-x: copied POSTS.json (${parsed.posts.length} quote posts) to ${outputDir}`);
