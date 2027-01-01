// Boost make.fun's newest posts on X — entry program.
// Node 22, standard library only, no network. The entry is the four
// posts listed in POSTS.json, each quoting a different @makefunai
// post. This program validates the list and copies POSTS.json to the
// output directory, then exits 0.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
const data = JSON.parse(raw);
if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  console.error('POSTS.json must list 1 to 4 posts');
  process.exit(1);
}
for (const url of data.posts) {
  if (!/^https:\/\/(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(url)) {
    console.error(`bad post url: ${url}`);
    process.exit(1);
  }
}
if (new Set(data.posts).size !== data.posts.length) {
  console.error('duplicate post urls');
  process.exit(1);
}
const handles = new Set(data.posts.map((url) => url.split('/')[3].toLowerCase()));
if (handles.size !== 1) {
  console.error('all posts must come from one X account');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
console.log(`handed in ${data.posts.length} posts for make.fun boost bounty`);
