import { existsSync } from 'node:fs';
import path from 'node:path';

export type JournalFigure = {
  id: string;
  src: string;
  alt?: string;
  caption?: string;
};

const PUBLIC_ROOT = path.join(process.cwd(), 'public');

function publicFile(src: string | undefined) {
  if (!src) return null;
  const rel = src.replace(/^\//, '');
  const abs = path.join(PUBLIC_ROOT, rel);
  return existsSync(abs) ? rel : null;
}

function variant(src: string, suffix: string, ext: string) {
  return src.replace(/\.[^.]+$/, `${suffix}.${ext}`);
}

function escapeAttr(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
}

/** Build a <figure> only when the 1x file exists in public/. Otherwise return ''. */
export function figureHtml(fig: JournalFigure): string {
  const rel = publicFile(fig.src);
  if (!rel) return '';
  const src = `/${rel}`;
  const alt = escapeAttr(fig.alt ?? '');
  const webp = publicFile(variant(src, '', 'webp'));
  const jpg2x = publicFile(variant(src, '@2x', 'jpg'));
  const webp2x = publicFile(variant(src, '@2x', 'webp'));
  const sources: string[] = [];
  if (webp) {
    const set = [`/${webp} 960w`];
    if (webp2x) set.push(`/${webp2x} 1600w`);
    sources.push(`<source type="image/webp" srcset="${set.join(', ')}" />`);
  }
  const imgSet = [`${src} 960w`];
  if (jpg2x) imgSet.push(`/${jpg2x} 1600w`);
  const srcset = imgSet.length > 1 ? ` srcset="${imgSet.join(', ')}"` : '';
  const sizes = ' sizes="(max-width: 736px) calc(100vw - 2rem), 736px"';
  const img = `<img src="${src}"${srcset}${sizes} alt="${alt}" loading="lazy" />`;
  const picture = sources.length ? `<picture>${sources.join('')}${img}</picture>` : img;
  const cap = fig.caption ? `<figcaption>${escapeHtml(fig.caption)}</figcaption>` : '';
  return `<figure class="journal-figure">${picture}${cap}</figure>`;
}

const SLOT = /(?:<p>)?\s*<div data-journal-figure="([\w-]+)"><\/div>\s*(?:<\/p>)?/g;

/** Replace marked slots with a figure when the file exists; otherwise drop the slot. */
export function injectJournalFigures(html: string, figures: JournalFigure[] = []): string {
  const byId = new Map(figures.map((fig) => [fig.id, fig]));
  return html.replace(SLOT, (_whole, id: string) => {
    const fig = byId.get(id);
    return fig ? figureHtml(fig) : '';
  });
}
