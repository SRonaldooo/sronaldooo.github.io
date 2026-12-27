// Plain functions with no Astro imports, so the unit tests can run them directly.

/** Turns a topic or tag into its URL part. */
export const slug = (s) =>
  s.normalize('NFKC').toLowerCase()
    .replace(/['’]/g, '')
    .replace(/\+/g, ' plus ')
    .replace(/#/g, ' sharp ')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '');

/** Trims tags and drops repeats that differ only in case. */
export const normalizeTags = (tags) => {
  const seen = new Map();
  for (const tag of tags.map((t) => t.trim())) if (!seen.has(tag.toLowerCase())) seen.set(tag.toLowerCase(), tag);
  return [...seen.values()];
};

/** Checks what the schema cannot, because it involves more than one post. Takes published posts. */
export function assertValidPosts(posts) {
  const ids = new Set(posts.map((p) => p.id));
  const tags = new Map();
  for (const { id, data } of posts) {
    for (const tag of data.tags) {
      const url = slug(tag);
      if (!url) throw new Error(`${id}: tag "${tag}" has no letters or numbers`);
      const other = tags.get(url) ?? tag;
      if (other.toLowerCase() !== tag.toLowerCase()) throw new Error(`Tags "${other}" and "${tag}" both become /tags/${url}/`);
      tags.set(url, other);
    }
    for (const related of data.related) {
      if (!ids.has(related)) throw new Error(`${id}: related post "${related}" does not exist or is a draft`);
    }
  }
}

/** The posts before and after this one in its series. File names set the order. */
export function seriesNeighbours(posts, post) {
  if (!post.data.series) return {};
  const parts = posts.filter((p) => p.data.series === post.data.series).sort((a, b) => a.id.localeCompare(b.id, 'en'));
  const at = parts.findIndex((p) => p.id === post.id);
  return { previous: parts[at - 1], next: parts[at + 1] };
}

/** Counts the words a reader sees in a Markdown body. Reading time assumes 230 words a minute. */
export function readingStats(markdown) {
  const text = markdown
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<\/?[a-z][^>]*>/gi, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links keep their text
    .replace(/^\s*\[[^\]]+\]:.*$/gm, ' '); // link definitions
  const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return { words, minutes: Math.max(1, Math.ceil(words / 230)) };
}

/** JSON for a <script> element: "<" is escaped so that no value can close it. */
export const jsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

/** True for a real YYYY-MM-DD date. YAML silently turns 30 February into 2 March. */
export const isCalendarDate = (s) => {
  const date = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(s);
};
