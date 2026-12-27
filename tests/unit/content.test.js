import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slug, normalizeTags, assertValidPosts, readingStats, jsonLd, isCalendarDate, seriesNeighbours } from '../../src/lib/content.js';

test('slug keeps the existing URLs', () => {
  for (const [name, expected] of [['History', 'history'], ['Tech', 'tech'], ['malaysia', 'malaysia'], ['sarawak', 'sarawak']])
    assert.equal(slug(name), expected);
});

test('slug handles punctuation, symbols and Unicode', () => {
  assert.equal(slug('  Economic   History! '), 'economic-history');
  assert.equal(slug('R&D / trade'), 'r-d-trade');
  assert.equal(slug("Rahman's era"), 'rahmans-era');
  assert.equal(slug('C++'), 'c-plus-plus');
  assert.equal(slug('C#'), 'c-sharp');
  assert.equal(slug('Sejarah Melayu — Jawi جاوي'), 'sejarah-melayu-jawi-جاوي');
});

test('normalizeTags trims and drops repeats that differ only in case', () => {
  assert.deepEqual(normalizeTags([' Sabah', 'sabah', 'oil']), ['Sabah', 'oil']);
});

const post = (id, data = {}) => ({ id, data: { tags: [], related: [], ...data } });

test('accepts posts that share a tag', () => {
  assert.doesNotThrow(() => assertValidPosts([post('a', { tags: ['Sabah'] }), post('b', { tags: ['sabah'] })]));
});

test('rejects different tags that share one URL', () => {
  assert.throws(() => assertValidPosts([post('a', { tags: ['oil-palm'] }), post('b', { tags: ['oil palm'] })]), /oil-palm/);
});

test('rejects a tag with nothing to put in a URL', () => {
  assert.throws(() => assertValidPosts([post('a', { tags: ['!!!'] })]), /!!!/);
});

test('rejects a related post that is not published', () => {
  assert.throws(() => assertValidPosts([post('a', { related: ['missing'] })]), /missing/);
});

test('counts visible words, not markup', () => {
  const body = `## Two words\n\n<!-- hidden comment -->\nA [linked phrase](https://example.com/very/long/path) here.\n\n![alt](/x.png)\n\n| a | b |\n| --- | --- |\n\n<span class="x">end</span>`;
  assert.deepEqual(readingStats(body), { words: 9, minutes: 1 });
});

test('reading time rounds up at 230 words a minute', () => {
  assert.equal(readingStats('word '.repeat(231)).minutes, 2);
});

test('jsonLd cannot close its script element', () => {
  const out = jsonLd({ headline: '</script><script>alert(1)' });
  assert.ok(!out.includes('<'));
  assert.equal(JSON.parse(out).headline, '</script><script>alert(1)');
});

test('isCalendarDate rejects dates that do not exist', () => {
  assert.equal(isCalendarDate('2026-12-25'), true);
  assert.equal(isCalendarDate('2026-02-30'), false);
});

test('seriesNeighbours follows file names and ignores other posts', () => {
  const make = (id, series) => ({ id, data: { series } });
  const [a, b, c, other] = [make('s-01', 'S'), make('s-02', 'S'), make('s-10', 'S'), make('s-03')];
  const posts = [c, other, a, b];
  assert.deepEqual(seriesNeighbours(posts, a), { previous: undefined, next: b });
  assert.deepEqual(seriesNeighbours(posts, b), { previous: a, next: c });
  assert.deepEqual(seriesNeighbours(posts, c), { previous: b, next: undefined });
  assert.deepEqual(seriesNeighbours(posts, other), {});
});
