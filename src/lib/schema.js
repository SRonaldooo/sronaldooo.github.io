import { normalizeTags } from './content.js';

export const TYPES = ['research', 'essay', 'guide', 'note'];
export const STATUSES = ['developing', 'reviewed', 'archived'];

// `z` is passed in, so the tests can use this without Astro's virtual modules.
export function postSchema(z, topics) {
  const text = z.string().trim().min(1);
  // Not z.coerce.date() alone: it reads an empty `date:` as 1 January 1970.
  const date = z.union([z.date(), text]).pipe(z.coerce.date());

  return z
    .object({
      title: text,
      description: text,
      date,
      updated: date.optional(),
      topic: z.enum(topics),
      tags: z.array(text).default([]).transform(normalizeTags),
      draft: z.boolean().default(false),
      type: z.enum(TYPES).optional(),
      featured: z.boolean().default(false),
      status: z.enum(STATUSES).optional(), // "reviewed" only with evidence of a review
      language: z.string().regex(/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/).default('en'),
      series: text.optional(),
      related: z.array(text).default([]), // file names of other posts, without .md
      cover: z.string().startsWith('/').optional(), // a file in public/
    })
    .refine((p) => !p.updated || p.updated >= p.date, { message: '`updated` is earlier than `date`', path: ['updated'] });
}
