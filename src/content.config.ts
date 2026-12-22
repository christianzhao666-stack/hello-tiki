import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const journal = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/journal',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    slug: z.string(),
    translationKey: z.string(),
    lang: z.enum(['zh-cn', 'ja', 'en', 'vi']),
    date: z.coerce.date(),
    category: z.enum(['diary', 'tennis-to-pb', 'rules', 'on-court', 'video-notes']),
    tags: z.array(z.string()).default([]),
    status: z.enum(['published', 'draft']).default('published'),
    figures: z
      .array(
        z.object({
          id: z.string(),
          src: z.string(),
          alt: z.string().default(''),
          caption: z.string().optional(),
        }),
      )
      .optional(),
    comic: z.enum(['tennis']).optional(),
    video: z
      .object({
        youtube: z.string(),
        bilibili: z.string(),
      })
      .optional(),
    // Self-hosted MP4 (served from public/), e.g. a vertical 9:16 cartoon clip.
    localVideo: z
      .object({
        src: z.string(),
        poster: z.string().optional(),
      })
      .optional(),
  }),
});

export const collections = { journal };
