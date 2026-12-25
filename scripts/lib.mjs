import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { parse } from 'node-html-parser';

export const listFiles = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => relative(dir, join(e.parentPath, e.name)).split(sep).join('/'));

export const readPages = (dir) =>
  listFiles(dir)
    .filter((f) => f.endsWith('.html') && !f.startsWith('pagefind/'))
    .map((file) => ({
      file,
      path: '/' + file.replace(/(^|\/)index\.html$/, '$1'),
      doc: parse(readFileSync(join(dir, file), 'utf8')),
    }));

/** Checks the built site and returns a list of problems. */
export function checkSite(dir, site) {
  const errors = [];
  const pages = readPages(dir);
  const ids = new Map(pages.map((p) => [p.path, p.doc.querySelectorAll('[id]').map((el) => el.getAttribute('id'))]));
  const exists = (path) => existsSync(join(dir, path, path.endsWith('/') ? 'index.html' : ''));

  for (const { file, path, doc } of pages) {
    const fail = (message) => errors.push(`${file}: ${message}`);
    const h1 = doc.querySelectorAll('h1').length;
    if (h1 !== 1) fail(`${h1} h1 elements, expected 1`);
    const seen = new Set();
    for (const id of ids.get(path)) seen.has(id) ? fail(`repeated id "${id}"`) : seen.add(id);
    if (!doc.querySelector('meta[name="description"]')?.getAttribute('content')) fail('no description');

    if (!doc.querySelector('meta[name="robots"][content="noindex"]')) {
      const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
      if (canonical !== new URL(path, site).href) fail(`canonical is ${canonical}, expected ${new URL(path, site).href}`);
    }
    for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
      try { JSON.parse(script.textContent); } catch { fail('JSON-LD does not parse'); }
    }
    for (const meta of doc.querySelectorAll('meta[property="og:image"]')) {
      const image = new URL(meta.getAttribute('content'), site);
      if (image.origin === site && !exists(image.pathname)) fail(`missing social image ${image.pathname}`);
    }
    for (const el of doc.querySelectorAll('[href], [src]')) {
      const target = el.getAttribute('href') ?? el.getAttribute('src');
      const url = new URL(target, new URL(path, site));
      if (url.origin !== site) continue;
      const linked = decodeURIComponent(url.pathname);
      if (!exists(linked)) fail(`broken link ${target}`);
      else if (url.hash && ids.has(linked) && !ids.get(linked).includes(decodeURIComponent(url.hash.slice(1)))) fail(`broken anchor ${target}`);
    }
  }
  return errors;
}

/** "unsure" covers sites that block scripts or are having a bad day. */
export const linkStatus = (code) => (code < 400 ? 'ok' : code === 404 || code === 410 ? 'broken' : 'unsure');
