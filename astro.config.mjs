import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://sronaldooo.github.io',
  integrations: [sitemap({ filter: (page) => !page.endsWith('/search/') })],
});
