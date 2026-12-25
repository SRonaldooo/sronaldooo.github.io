// Checks post source files, before Astro has a chance to silently overwrite or reinterpret them.
import { readFileSync, existsSync } from 'node:fs';
import { listFiles } from './lib.mjs';
import { slug, isCalendarDate } from '../src/lib/content.js';

const dir = 'src/content/posts';
const errors = [];
const urls = new Map();
for (const file of listFiles(dir).filter((f) => f.endsWith('.md'))) {
  const url = file.slice(0, -3).split('/').map(slug).join('/');
  if (urls.has(url)) errors.push(`${file} and ${urls.get(url)} would both become /posts/${url}/`);
  urls.set(url, file);

  const frontmatter = readFileSync(`${dir}/${file}`, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  for (const [, key, value] of frontmatter.matchAll(/^(date|updated):\s*["']?(\d{4}-\d{2}-\d{2})/gm)) {
    if (!isCalendarDate(value)) errors.push(`${file}: ${key} ${value} is not a real date`);
  }
  const cover = frontmatter.match(/^cover:\s*["']?([^"'\r\n]+)/m)?.[1].trim();
  if (cover && !existsSync(`public${cover}`)) errors.push(`${file}: cover ${cover} is not in public/`);
}
if (errors.length) console.error(errors.join('\n')), process.exit(1);
console.log(`Content OK: ${urls.size} posts`);
