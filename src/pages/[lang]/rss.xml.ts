import type { APIContext } from 'astro';
import { langLocale, langNames, langs, t } from '../../i18n/ui';
import { parseLang, localePath } from '../../i18n/utils';
import { getPosts } from '../../lib/posts';

export function getStaticPaths() {
  return langs.map((lang) => ({ params: { lang } }));
}

export async function GET({ params, site }: APIContext) {
  const lang = parseLang(params.lang);
  const posts = await getPosts(lang);
  const origin = site?.origin ?? 'https://hellomasami.pages.dev';
  const feedUrl = new URL(localePath(lang, 'rss.xml'), origin).href;
  const home = new URL(localePath(lang), origin).href;

  const items = posts
    .map((post) => {
      const url = new URL(localePath(lang, `journal/${post.data.slug}`), origin).href;
      return `<item>
        <title>${escapeXml(post.data.title)}</title>
        <link>${url}</link>
        <guid>${url}</guid>
        <pubDate>${post.data.date.toUTCString()}</pubDate>
        <description>${escapeXml(post.data.description)}</description>
      </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(t(lang, 'siteName'))}${langs.length > 1 ? ` (${langNames[lang]})` : ''}</title>
    <link>${home}</link>
    <description>${escapeXml(t(lang, 'tagline'))}</description>
    <language>${langLocale[lang]}</language>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml"/>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
