import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { checkSite, linkStatus } from '../../scripts/lib.mjs';

const site = 'https://example.test';
const page = (path, body, head = `<link rel="canonical" href="${site}${path}">`) =>
  `<!doctype html><html lang="en"><head><title>t</title><meta name="description" content="d">${head}</head><body>${body}</body></html>`;

function build(files) {
  const dir = mkdtempSync(join(tmpdir(), 'site-'));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  return dir;
}
const good = {
  'index.html': page('/', '<h1 id="top">Home</h1><a href="/a/#x">a</a><a href="#top">top</a><a href="https://other.test/">o</a>'),
  'a/index.html': page('/a/', '<h1>A</h1><h2 id="x">x</h2>'),
};
const errors = (files) => checkSite(build(files), site).join('\n');

test('a consistent site has no errors', () => assert.equal(errors(good), ''));
test('finds a broken link', () => assert.match(errors({ ...good, 'b/index.html': page('/b/', '<h1>B</h1><a href="/nope/">x</a>') }), /\/nope\//));
test('finds a broken anchor', () => assert.match(errors({ ...good, 'b/index.html': page('/b/', '<h1>B</h1><a href="/a/#gone">x</a>') }), /gone/));
test('finds a missing image', () => assert.match(errors({ ...good, 'b/index.html': page('/b/', '<h1>B</h1><img src="/x.png" alt="">') }), /x\.png/));
test('finds a second H1', () => assert.match(errors({ ...good, 'b/index.html': page('/b/', '<h1>B</h1><h1>C</h1>') }), /2 h1/));
test('finds a wrong canonical URL', () => assert.match(errors({ ...good, 'b/index.html': page('/a/', '<h1>B</h1>') }), /canonical/));
test('finds a repeated id', () => assert.match(errors({ ...good, 'b/index.html': page('/b/', '<h1 id="d">B</h1><p id="d"></p>') }), /repeated id/));

test('separates broken external links from blocked ones', () => {
  assert.equal(linkStatus(200), 'ok');
  assert.equal(linkStatus(404), 'broken');
  assert.equal(linkStatus(410), 'broken');
  assert.equal(linkStatus(403), 'unsure');
  assert.equal(linkStatus(429), 'unsure');
  assert.equal(linkStatus(503), 'unsure');
});
