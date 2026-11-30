import { defaultLang, isLang, langs, type Lang } from './ui';

export function langPaths() {
  return langs.map((lang) => ({ params: { lang } }));
}

export function localePath(lang: Lang, path = ''): string {
  const trimmed = path.replace(/^\/|\/$/g, '');
  if (!trimmed) return `/${lang}/`;
  if (/\.[a-z0-9]+$/i.test(trimmed)) return `/${lang}/${trimmed}`;
  return `/${lang}/${trimmed}/`;
}

export function switchLangPath(
  currentLang: Lang,
  nextLang: Lang,
  currentPath: string,
  postSlug?: string,
): string {
  if (postSlug) return localePath(nextLang, `journal/${postSlug}`);
  const withoutLang = currentPath.replace(new RegExp(`^/${currentLang}(?=/|$)`), '') || '/';
  const inner = withoutLang.replace(/^\/|\/$/g, '');
  return localePath(nextLang, inner);
}

export function parseLang(value: string | undefined): Lang {
  return isLang(value) ? value : defaultLang;
}
