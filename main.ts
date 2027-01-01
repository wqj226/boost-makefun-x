// Boost make.fun on X
// Reads POSTS.json and validates the handed-in X post URLs:
// 1 to 4 unique posts, all from the same account.
// Copies POSTS.json to the output directory. Node 22+, no dependencies.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const { posts } = JSON.parse(
  readFileSync(join(BOT_DIR, "POSTS.json"), "utf8"),
) as { posts: unknown };

if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must list between 1 and 4 posts");
}

const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;
const seen = new Set<string>();
const handles = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string") {
    throw new Error(`Invalid X post URL: ${String(post)}`);
  }
  const match = pattern.exec(post);
  if (!match) {
    throw new Error(`Invalid X post URL: ${post}`);
  }
  if (seen.has(post)) {
    throw new Error(`Duplicate post URL: ${post}`);
  }
  seen.add(post);
  handles.add(match[1].toLowerCase());
}
if (handles.size !== 1) {
  throw new Error("All posts must be from the same account");
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(join(BOT_DIR, "POSTS.json"), join(OUTPUT_DIR, "POSTS.json"));
console.log(`handed in ${posts.length} posts`);

