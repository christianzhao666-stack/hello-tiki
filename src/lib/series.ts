import type { Lang } from '../i18n/ui';
import zh from '../data/series/tvp.zh-cn.json';
import ja from '../data/series/tvp.ja.json';
import en from '../data/series/tvp.en.json';
import vi from '../data/series/tvp.vi.json';
import videosJa from '../data/series/tvp-videos.ja.json';
import videosEn from '../data/series/tvp-videos.en.json';
import videosVi from '../data/series/tvp-videos.vi.json';
// zh-cn: mainland-viewable picks only (Bilibili). Leave a chapter's list empty to hide its video section.
import videosZh from '../data/series-videos-zh.json';

export const SERIES_BASE = 'learn/tennis-to-pickleball';
export const SERIES_IMG = '/images/series/tvp';

export interface SeriesChapter {
  n: number;
  slug: string;
  title: string;
  oneLiner: string;
  h1: string;
  pill: string;
  shortTitle: string;
  lead: string;
  beforeVideosHtml: string;
  videosHeading: string;
  afterVideosHtml: string;
}
export interface Series {
  title: string;
  motto: string;
  fiveHeading: string;
  five: string[];
  tocHeading: string;
  chapters: SeriesChapter[];
}
export type SeriesVideo =
  | { kind: 'youtube'; id: string; title: string; channel: string; duration?: number; reason?: string }
  | { kind: 'bilibili'; bvid: string; aid?: number; cid?: number; title: string; channel: string; duration?: number; reason?: string };

const data: Record<Lang, Series> = { 'zh-cn': zh, ja, en, vi } as Record<Lang, Series>;

export function getSeries(lang: Lang): Series {
  return data[lang];
}

function seconds(label?: string): number | undefined {
  if (!label) return undefined;
  const parts = label.split(':').map(Number);
  if (parts.some(Number.isNaN)) return undefined;
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}

type RawVideo = { chapter: number; id: string; title: string; channel: string; duration?: string; reason?: string };
type ZhVideo = { bvid: string; aid?: number; cid?: number; title: string; channel: string; duration?: string; reason?: string };
const youtube: Partial<Record<Lang, RawVideo[]>> = { ja: videosJa, en: videosEn, vi: videosVi };

export function getChapterVideos(lang: Lang, n: number): SeriesVideo[] {
  if (lang === 'zh-cn') {
    const list = ((videosZh as Record<string, ZhVideo[]>)[String(n)] ?? []).filter((v) => /^BV[0-9A-Za-z]{10}$/.test(v.bvid));
    return list.map((v) => ({ kind: 'bilibili', bvid: v.bvid, aid: v.aid, cid: v.cid, title: v.title, channel: v.channel, duration: seconds(v.duration), reason: v.reason }));
  }
  return (youtube[lang] ?? [])
    .filter((v) => v.chapter === n)
    .map((v) => ({ kind: 'youtube', id: v.id, title: v.title, channel: v.channel, duration: seconds(v.duration), reason: v.reason }));
}

export function heroSrcset(lang: Lang, ext: 'webp' | 'jpg') {
  return [800, 1280, 1920].map((w) => `${SERIES_IMG}/hero-${lang}-${w}.${ext} ${w}w`).join(', ');
}
export function chapterSrcset(n: number, ext: 'webp' | 'jpg', widths = [480, 800, 1280, 1920]) {
  const id = String(n).padStart(2, '0');
  return widths.map((w) => `${SERIES_IMG}/ch${id}-${w}.${ext} ${w}w`).join(', ');
}
