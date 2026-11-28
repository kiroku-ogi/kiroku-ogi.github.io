import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const tags = z.array(z.string()).nullish().transform((v) => (v ?? []).filter(Boolean));
const flag = z.boolean().nullish().transform((v) => v ?? false);

// かんがえる：タイトルは任意（短いつぶやきはタイトルなしでよい）
const kangaeru = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/kangaeru' }),
  schema: z.object({
    title: z.string().nullish(),
    date: z.coerce.date(),
    tags,
    featured: flag,
    draft: flag,
    sample: flag,
  }),
});

// ことば：引用文・発言者・出典と、本文（自分のメモ）を分けて持つ
const kotoba = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/kotoba' }),
  schema: z.object({
    quote: z.string(),
    speaker: z.string().nullish(),
    source: z.string().nullish(),
    sourceDetail: z.string().nullish(),
    translation: z.string().nullish(),
    date: z.coerce.date(),
    tags,
    featured: flag,
    draft: flag,
    sample: flag,
  }),
});

// してん：概念・考え方。ひとことで言うと（summary）。空欄でもビルドは止めない
const shiten = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/shiten' }),
  schema: z.object({
    title: z.string(),
    reading: z.string().nullish(),
    summary: z.string().nullish().transform((v) => v ?? ""),
    origin: z.string().nullish(),
    date: z.coerce.date(),
    tags,
    featured: flag,
    draft: flag,
    sample: flag,
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    lead: z.string().nullish(),
  }),
});

export const collections = { kangaeru, kotoba, shiten, pages };
