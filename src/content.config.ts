import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// src/posts/<category>/<slug>/<lang>.mdx
const posts = defineCollection({
  loader: glob({ pattern: '*/*/{zh,ja,en}.mdx', base: './src/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Plain text for list pages, search results and link previews. */
      description: z.string(),
      date: z.coerce.date(),
      /** Small line above the title. */
      kicker: z.string().optional(),
      /** Opening paragraph. Takes `code` and **bold**. */
      lede: z.string(),
      /** Extra item in the date line. */
      context: z.string().optional(),
      minutes: z.number(),
      /** Picture for list pages and link previews. */
      thumb: image(),
      /** Text inside parts/Cover.astro, when the post has one. */
      cover: z.record(z.string(), z.string()).optional(),
      /** Section links; each id matches an <H2 id>. */
      toc: z.array(z.object({ id: z.string(), label: z.string() })).default([]),
    }),
});

export const collections = { posts };
