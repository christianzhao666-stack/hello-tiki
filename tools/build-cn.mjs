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
    // The standalone contact page was merged into About; subscribe already pointed at contact.
    '/contact /about/#contact 301',
    '/contact/ /about/#contact 301',
    '/zh-cn/contact /about/#contact 301',
    '/zh-cn/contact/ /about/#contact 301',
    '/subscribe /about/#contact 301',
    '/subscribe/ /about/#contact 301',
    '/zh-cn/subscribe /about/#contact 301',
    '/zh-cn/subscribe/ /about/#contact 301',
    // The short intro page was retired; old links go to the rules comic.
    '/learn/intro /learn/rules/ 301',
    '/learn/intro/ /learn/rules/ 301',
    '/zh-cn/learn/intro /learn/rules/ 301',
    '/zh-cn/learn/intro/ /learn/rules/ 301',
    // Three November journal posts were retired; old links go to the journal index.
    ...['intro-to-pickleball', 'basic-rules', 'three-tennis-habits'].flatMap((slug) => [
      `/journal/${slug} /journal/ 301`,
      `/journal/${slug}/ /journal/ 301`,
      `/zh-cn/journal/${slug} /journal/ 301`,
      `/zh-cn/journal/${slug}/ /journal/ 301`,
    ]),
    // Category pages with no remaining posts go to the journal index.
    ...['rules', 'tennis-to-pb', 'on-court', 'video-notes'].flatMap((cat) => [
      `/journal/category/${cat} /journal/ 301`,
      `/journal/category/${cat}/ /journal/ 301`,
      `/zh-cn/journal/category/${cat} /journal/ 301`,
      `/zh-cn/journal/category/${cat}/ /journal/ 301`,
    ]),
  ].join('\n') + '\n',
);

function writeStub(fromDir, href, label) {
  mkdirSync(fromDir, { recursive: true });
  writeFileSync(
    join(fromDir, 'index.html'),
    `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${href}"><link rel="canonical" href="${href}"><title>Redirect</title><p><a href="${href}">${label}</a></p>\n`,
  );
}

// Meta-refresh stubs so a static host without _redirects still leaves the old URLs.
writeStub(join(out, 'learn', 'intro'), '/learn/rules/', '规则入门');
writeStub(join(out, 'contact'), '/about/#contact', '你的伙伴Masami');
writeStub(join(out, 'subscribe'), '/about/#contact', '你的伙伴Masami');
for (const slug of ['intro-to-pickleball', 'basic-rules', 'three-tennis-habits']) {
  writeStub(join(out, 'journal', slug), '/journal/', '日记');
}
for (const cat of ['rules', 'tennis-to-pb', 'on-court', 'video-notes']) {
  writeStub(join(out, 'journal', 'category', cat), '/journal/', '日记');
}
console.log(`dist-cn ready: zh-cn flattened to the root, ${rewritten} files rewritten. Serve ./${out} as a static site.`);
