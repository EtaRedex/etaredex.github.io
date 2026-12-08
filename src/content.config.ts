import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const common = {
  title: z.string().min(1).max(90),
  description: z.string().min(1).max(240),
  date: z.coerce.date(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
  img: z.string().url().optional(),
};

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    ...common,
    status: z.enum(['concept', 'active', 'archived']).default('concept'),
    stack: z.array(z.string()).default([]),
    repo: z.string().url().optional(),
    hidden: z.boolean().default(false),
  }),
});
const addar = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/addar' }),
  schema: z.object({ ...common }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({ ...common }),
});

const langs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/langs' }),
  schema: z.object({ ...common }),
});
export const collections = { projects, blog, addar, langs };