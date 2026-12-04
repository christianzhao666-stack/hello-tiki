import type { APIRoute } from 'astro';
import { langs } from '../i18n/ui';
import { localePath } from '../i18n/utils';
import { getPosts, getUsedCategories } from '../lib/posts';
import { SERIES_BASE, getSeries } from '../lib/series';

const staticPages = [
  '',
  'about',
  'journal',
  'learn/rules',
  'learn/tennis-to-pickleball',
  'videos',
];

export const GET: APIRoute = async ({ site }) => {
  const origin = site?.origin ?? 'https://hellomasami.com';
  const urls: string[] = [`${origin}/`];

  for (const lang of langs) {
    for (const page of staticPages) {
      urls.push(new URL(localePath(lang, page), origin).href);
    }
    for (const ch of getSeries(lang).chapters) {
      urls.push(new URL(localePath(lang, `${SERIES_BASE}/${ch.slug}`), origin).href);
    }
    const posts = await getPosts(lang);
    for (const category of await getUsedCategories(lang)) {
      urls.push(new URL(localePath(lang, `journal/category/${category}`), origin).href);
    }
    for (const post of posts) {
      urls.push(new URL(localePath(lang, `journal/${post.data.slug}`), origin).href);
    }
  }

  const unique = [...new Set(urls)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${unique.map((loc) => `  <url><loc>${loc}</loc></url>`).join('\n')}
</urlset>
`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
