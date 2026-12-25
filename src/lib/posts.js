import { getCollection } from 'astro:content';
import { assertValidPosts } from './content.js';

export { slug } from './content.js';

export async function getPosts() {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  assertValidPosts(posts);
  return posts.sort((a, b) => b.data.date - a.data.date);
}

export const formatDate = (d) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
