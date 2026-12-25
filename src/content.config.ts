import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { postSchema } from './lib/schema.js';
import { TOPICS } from './site.js';

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.md' }),
  schema: postSchema(z, TOPICS),
});

export const collections = { posts };
