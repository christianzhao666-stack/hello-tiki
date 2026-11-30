import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const FINAL_ART = '/workspace/hellotiki/final/waikiki_rainbow.jpg';
const PUBLIC_DIR = path.join('public', 'images', 'waikiki');
const PUBLIC_JPG = path.join(PUBLIC_DIR, 'waikiki-rainbow.jpg');
const PUBLIC_WEBP = path.join(PUBLIC_DIR, 'waikiki-rainbow.webp');
const PUBLIC_JPG_2X = path.join(PUBLIC_DIR, 'waikiki-rainbow@2x.jpg');
const PUBLIC_WEBP_2X = path.join(PUBLIC_DIR, 'waikiki-rainbow@2x.webp');

export type WaikikiArt = {
  src: string;
  srcset?: string;
  webpSrcset?: string;
};

/**
 * Show the 美工 illustration only when the finished file exists.
 * Never invent a placeholder, and never pick up other files from the final/ folder.
 */
export function getWaikikiArt(): WaikikiArt | null {
  if (existsSync(FINAL_ART) && !existsSync(PUBLIC_JPG) && !existsSync(PUBLIC_WEBP)) {
    mkdirSync(PUBLIC_DIR, { recursive: true });
    copyFileSync(FINAL_ART, PUBLIC_JPG);
  }

  const hasJpg = existsSync(PUBLIC_JPG);
  const hasWebp = existsSync(PUBLIC_WEBP);
  if (!hasJpg && !hasWebp) return null;

  const src = hasJpg ? '/images/waikiki/waikiki-rainbow.jpg' : '/images/waikiki/waikiki-rainbow.webp';
  const jpgBits = [
    hasJpg ? '/images/waikiki/waikiki-rainbow.jpg 1x' : '',
    existsSync(PUBLIC_JPG_2X) ? '/images/waikiki/waikiki-rainbow@2x.jpg 2x' : '',
  ].filter(Boolean);
  const webpBits = [
    hasWebp ? '/images/waikiki/waikiki-rainbow.webp 1x' : '',
    existsSync(PUBLIC_WEBP_2X) ? '/images/waikiki/waikiki-rainbow@2x.webp 2x' : '',
  ].filter(Boolean);

  return {
    src,
    srcset: jpgBits.join(', ') || undefined,
    webpSrcset: webpBits.join(', ') || undefined,
  };
}
