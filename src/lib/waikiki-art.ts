import { existsSync } from 'node:fs';
import path from 'node:path';

// Optimized files are produced by tools/optimize_art.py from
// /workspace/hellotiki/final/waikiki_rainbow.jpg. To swap a redraw, re-run that script.
const DIR = path.join('public', 'images', 'waikiki');
const BASE = '/images/waikiki/waikiki-rainbow';

export type WaikikiArt = { src: string; srcset: string; webpSrcset: string; width: number; height: number };

export function getWaikikiArt(): WaikikiArt | null {
  if (!existsSync(path.join(DIR, 'waikiki-rainbow.jpg'))) return null;
  return {
    src: `${BASE}.jpg`,
    srcset: `${BASE}.jpg 960w, ${BASE}@2x.jpg 1600w`,
    webpSrcset: `${BASE}.webp 960w, ${BASE}@2x.webp 1600w`,
    width: 960,
    height: 600,
  };
}
