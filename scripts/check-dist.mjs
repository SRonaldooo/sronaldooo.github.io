import { readFileSync } from 'node:fs';
import { checkSite } from './lib.mjs';

const site = 'https://sronaldooo.github.io';
const errors = checkSite('dist', site);

// Every URL that robots.txt, the sitemap and the RSS feed advertise must exist.
const urls = (file, pattern) => [...readFileSync(`dist/${file}`, 'utf8').matchAll(pattern)].map((m) => m[1]);
const sitemaps = urls('robots.txt', /^Sitemap:\s*(\S+)/gm);
if (!sitemaps.length) errors.push('robots.txt names no sitemap');
const listed = [
  ...sitemaps,
  ...urls('sitemap-index.xml', /<loc>([^<]+)<\/loc>/g),
  ...urls('sitemap-0.xml', /<loc>([^<]+)<\/loc>/g),
  ...urls('rss.xml', /<link>([^<]+)<\/link>/g),
];
for (const url of listed) {
  const { pathname } = new URL(url);
  try { readFileSync(`dist${decodeURIComponent(pathname)}${pathname.endsWith('/') ? 'index.html' : ''}`); }
  catch { errors.push(`advertised URL does not exist: ${url}`); }
  if (url.endsWith('/search/') || url.includes('/404')) errors.push(`should not be advertised: ${url}`);
}

if (errors.length) console.error(errors.join('\n')), process.exit(1);
console.log(`Built site OK: ${listed.length} advertised URLs, no broken internal links`);
