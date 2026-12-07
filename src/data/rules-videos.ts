import type { Lang } from '../i18n/ui';

export type RulesAllInOne = {
  kind: 'youtube' | 'bilibili';
  id: string;
  title: string;
  channel: string;
  duration: number;
  url: string;
  aid?: number;
  cid?: number;
};

export const rulesAllInOne: Record<Lang, RulesAllInOne> = {
  'zh-cn': {
    kind: 'bilibili',
    id: 'BV157Jk68EKR',
    aid: 117443565456346,
    cid: 42758834826,
    title: '国内正火的匹克球，规则一次看懂！新手最懵的3件事【一拆就懂09】',
    channel: '一拆就懂',
    duration: 398,
    url: 'https://www.bilibili.com/video/BV157Jk68EKR/',
  },
  ja: {
    kind: 'youtube',
    id: '04BEnqEkVmI',
    title: '【日本一🇯🇵分かりやすい！】ピックルボール・ルール解説動画！',
    channel: 'ピックルボール from USA !',
    duration: 377,
    url: 'https://www.youtube.com/watch?v=04BEnqEkVmI',
  },
  en: {
    kind: 'youtube',
    id: 'JMwKyO4-WYU',
    title: 'How to Play Pickleball',
    channel: 'USA Pickleball',
    duration: 288,
    url: 'https://www.youtube.com/watch?v=JMwKyO4-WYU',
  },
  vi: {
    kind: 'youtube',
    id: 'XO37dlRi4Ks',
    title: 'LUẬT CHƠI PICKLEBALL ĐÁNH ĐÔI VÀ CÁCH TÍNH ĐIỂM (DỄ HIỂU NHẤT)',
    channel: 'Lương Chí Bảo',
    duration: 396,
    url: 'https://www.youtube.com/watch?v=XO37dlRi4Ks',
  },
};

/** Primary per-panel explainer URLs. Omitted ids have no panel link (use the all-in-one). */
export const rulesPanelExplainers: Record<Lang, Partial<Record<string, string>>> = {
  'zh-cn': {
    'kitchen-volley': 'https://www.bilibili.com/video/BV12s2aBEEpu/',
    'kitchen-enter': 'https://www.bilibili.com/video/BV12s2aBEEpu/',
    scoring: 'https://www.bilibili.com/video/BV12iUDB6E4p/',
  },
  ja: {
    serve: 'https://www.youtube.com/watch?v=04BEnqEkVmI&t=33',
    'serve-landing': 'https://www.youtube.com/watch?v=04BEnqEkVmI&t=33',
    'two-bounce': 'https://www.youtube.com/watch?v=04BEnqEkVmI&t=168',
    'kitchen-volley': 'https://www.youtube.com/watch?v=04BEnqEkVmI&t=245',
    'kitchen-enter': 'https://www.youtube.com/watch?v=04BEnqEkVmI&t=245',
    scoring: 'https://www.youtube.com/watch?v=1jZkT_I-8pc&t=52',
    lines: 'https://www.youtube.com/watch?v=onX5dLkXGzU',
    doubles: 'https://www.youtube.com/watch?v=1jZkT_I-8pc&t=388',
  },
  en: {
    serve: 'https://www.youtube.com/watch?v=tpxdn1UimBQ',
    'serve-landing': 'https://www.youtube.com/watch?v=JMwKyO4-WYU&t=33',
    'two-bounce': 'https://www.youtube.com/watch?v=ItNAehNnO8g',
    'kitchen-volley': 'https://www.youtube.com/watch?v=5sKMsK2C-fY&t=21',
    'kitchen-enter': 'https://www.youtube.com/watch?v=5sKMsK2C-fY&t=293',
    scoring: 'https://www.youtube.com/watch?v=RoheCHp6IDw',
    lines: 'https://www.youtube.com/watch?v=_ghAe_hHe-s&t=21',
    doubles: 'https://www.youtube.com/watch?v=jhcCdDS1lFU',
  },
  vi: {
    serve: 'https://www.youtube.com/watch?v=XO37dlRi4Ks&t=45',
    'serve-landing': 'https://www.youtube.com/watch?v=XO37dlRi4Ks&t=75',
    'two-bounce': 'https://www.youtube.com/watch?v=XO37dlRi4Ks&t=300',
    'kitchen-volley': 'https://www.youtube.com/watch?v=XO37dlRi4Ks&t=195',
    'kitchen-enter': 'https://www.youtube.com/watch?v=XO37dlRi4Ks&t=285',
    scoring: 'https://www.youtube.com/watch?v=XO37dlRi4Ks&t=135',
    lines: 'https://www.youtube.com/watch?v=_ghAe_hHe-s&t=21',
    doubles: 'https://www.youtube.com/watch?v=jhcCdDS1lFU',
  },
};
