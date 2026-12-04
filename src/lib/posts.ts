import { getCollection, type CollectionEntry } from 'astro:content';
import { categories, type Category, type Lang } from '../i18n/ui';

export type Post = CollectionEntry<'journal'>;

export async function getPosts(lang: Lang): Promise<Post[]> {
  const posts = await getCollection('journal', ({ data }) => {
    return data.status === 'published' && data.lang === lang;
  });
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getPostsByCategory(lang: Lang, category: Category): Promise<Post[]> {
  const posts = await getPosts(lang);
  return posts.filter((post) => post.data.category === category);
}

export async function getUsedCategories(lang: Lang): Promise<Category[]> {
  const posts = await getPosts(lang);
  const seen = new Set(posts.map((post) => post.data.category));
  return categories.filter((cat) => seen.has(cat));
}

export async function getPost(lang: Lang, slug: string): Promise<Post | undefined> {
  const posts = await getCollection('journal');
  return posts.find(
    (post) => post.data.lang === lang && post.data.slug === slug && post.data.status === 'published',
  );
}

export async function getTranslations(translationKey: string): Promise<Partial<Record<Lang, Post>>> {
  const posts = await getCollection('journal', ({ data }) => {
    return data.status === 'published' && data.translationKey === translationKey;
  });
  const map: Partial<Record<Lang, Post>> = {};
  for (const post of posts) map[post.data.lang] = post;
  return map;
}

export function formatDate(date: Date, lang: Lang): string {
  const locale = lang === 'zh-cn' ? 'zh-CN' : lang === 'ja' ? 'ja-JP' : lang === 'vi' ? 'vi-VN' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Tokyo',
  }).format(date);
}
