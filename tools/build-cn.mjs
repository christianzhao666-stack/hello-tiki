#!/usr/bin/env node
// Standalone build of the Simplified Chinese (zh-cn) edition for its own mainland-hosted domain.
//
//   npm run build:cn                       -> ./dist-cn  (site URL: https://cn.example.com)
//   SITE_URL=https://example.cn npm run build:cn
//
// 1. astro build with CN_STANDALONE=1 (only zh-cn pages, no ja/en/vi, no language switcher, Bilibili instead of YouTube)
// 2. flatten dist-cn/zh-cn/* to the site root and rewrite every /zh-cn/ URL to /
// 3. write a _redirects so old /zh-cn/... links keep working if the files are served from Cloudflare Pages
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = 'dist-cn';
rmSync(out, { recursive: true, force: true });

const build = spawnSync('npx', ['astro', 'build'], {
  stdio: 'inherit',
  env: { ...process.env, CN_STANDALONE: '1' },
});
if (build.status !== 0) process.exit(build.status ?? 1);

const edition = join(out, 'zh-cn');
if (!existsSync(edition)) {
  console.error('dist-cn/zh-cn was not produced; aborting.');
  process.exit(1);
}
cpSync(edition, out, { recursive: true, force: true });
rmSync(edition, { recursive: true, force: true });

const textExt = /\.(html|xml|txt|json|webmanifest|css|js)$/i;
let rewritten = 0;
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) { walk(path); continue; }
    if (!textExt.test(name)) continue;
    const before = readFileSync(path, 'utf8');
    const after = before.replaceAll('/zh-cn/', '/').replaceAll('"/zh-cn"', '"/"');
    if (after !== before) { writeFileSync(path, after); rewritten++; }
  }
})(out);

writeFileSync(
  join(out, '_redirects'),
  [
    '/zh-cn / 301',
    '/zh-cn/* /:splat 301',
    // The short intro page was retired; old links go to the rules comic.
    '/learn/intro /learn/rules/ 301',
    '/learn/intro/ /learn/rules/ 301',
    '/zh-cn/learn/intro /learn/rules/ 301',
    '/zh-cn/learn/intro/ /learn/rules/ 301',
  ].join('\n') + '\n',
);
// Meta-refresh stub so a static host without _redirects still leaves /learn/intro/.
const introStubDir = join(out, 'learn', 'intro');
mkdirSync(introStubDir, { recursive: true });
writeFileSync(
  join(introStubDir, 'index.html'),
  '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/learn/rules/"><link rel="canonical" href="/learn/rules/"><title>Redirect</title><p><a href="/learn/rules/">规则漫画</a></p>\n',
);
console.log(`dist-cn ready: zh-cn flattened to the root, ${rewritten} files rewritten. Serve ./${out} as a static site.`);
