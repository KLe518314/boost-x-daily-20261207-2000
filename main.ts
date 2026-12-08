// Entry program for the boost-x-daily-20261207-2000 bounty.
// Its whole job is to hand POSTS.json to the grader unchanged:
// read the list from the repository root and copy it into /output.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = resolve(process.env.MAKEFUN_BOT_DIR ?? here);
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

const sourcePath = join(botDir, "POSTS.json");
const raw = readFileSync(sourcePath, "utf8");
const parsed: unknown = JSON.parse(raw);

if (typeof parsed !== "object" || parsed === null) {
  throw new Error("POSTS.json must hold a JSON object");
}
const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must list between 1 and 4 posts");
}
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !post.startsWith("https://x.com/")) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
  const id = post.split("/status/")[1]?.split(/[?#]/)[0] ?? "";
  if (!/^\d+$/.test(id)) {
    throw new Error(`post address has no numeric id: ${post}`);
  }
  if (seen.has(id)) {
    throw new Error(`duplicate post in POSTS.json: ${post}`);
  }
  seen.add(id);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourcePath, join(outputDir, "POSTS.json"));
console.log(`copied ${posts.length} post addresses to ${outputDir}`);
