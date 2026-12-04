import videos from '../data/videos.json';

export type VideoItem = (typeof videos.items)[number] | (typeof videos.highlights)[number];

function allVideoItems(): any[] {
  const extra = [videos.featured, ...(videos.journal ?? [])];
  return [...extra, ...videos.items, ...videos.highlights, ...videos.tips].filter(Boolean);
}

/** Find a videos.json record by YouTube id and/or Bilibili BV, for journal frontmatter. */
export function findVideo(youtube?: string, bilibili?: string) {
  const list = allVideoItems();
  return (
    list.find((item) => youtube && item.id === youtube) ??
    list.find((item) => bilibili && item.bilibili?.bvid === bilibili)
  );
}
