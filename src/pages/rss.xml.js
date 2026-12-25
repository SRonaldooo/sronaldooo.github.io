import rss from '@astrojs/rss';
import { getPosts } from '../lib/posts.js';
import { SITE_TITLE, SITE_DESCRIPTION } from '../site.js';

export async function GET(context) {
  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: context.site,
    items: (await getPosts()).map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: `/posts/${p.id}/`,
    })),
  });
}
