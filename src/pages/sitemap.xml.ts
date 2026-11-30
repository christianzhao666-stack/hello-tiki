import type { APIRoute } from 'astro';
import { langs, categories } from '../i18n/ui';
import { localePath } from '../i18n/utils';
import { getPosts } from '../lib/posts';

const staticPages = [
  '',
  'about',
  'contact',
  'journal',
  'learn/intro',
  'learn/rules',
  'learn/tennis-to-pickleball',
  'videos',
  'subscribe',
];

export const GET: APIRoute = async ({ site }) => {
  const origin = site?.origin ?? 'https://hellomasami.pages.dev';
  const urls: string[] = [`${origin}/`];

  for (const lang of langs) {
    for (const page of staticPages) {
      urls.push(new URL(localePath(lang, page), origin).href);
    }
    for (const category of categories) {
      urls.push(new URL(localePath(lang, `journal/category/${category}`), origin).href);
    }
    const posts = await getPosts(lang);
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
