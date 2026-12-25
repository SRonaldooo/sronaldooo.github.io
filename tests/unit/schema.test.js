import { test } from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'astro/zod';
import { postSchema } from '../../src/lib/schema.js';

const schema = postSchema(z, ['History', 'Tech']);
const base = { title: 'T', description: 'D', date: new Date('2026-12-25'), topic: 'History' };
const ok = (extra) => schema.safeParse({ ...base, ...extra }).success;

test('a post with only the old fields is still valid', () => {
  const data = schema.parse(base);
  assert.deepEqual([data.tags, data.related, data.draft, data.featured, data.language], [[], [], false, false, 'en']);
  assert.equal(data.status, undefined); // nothing is labelled reviewed by default
});

test('rejects blank title, description and tag', () => {
  assert.equal(ok({ title: '  ' }), false);
  assert.equal(ok({ description: '' }), false);
  assert.equal(ok({ tags: [' '] }), false);
});

test('rejects a missing or unreadable date', () => {
  assert.equal(ok({ date: null }), false);
  assert.equal(ok({ date: 'soon' }), false);
});

test('rejects an update dated before publication', () => {
  assert.equal(ok({ updated: new Date('2026-12-24') }), false);
  assert.equal(ok({ updated: new Date('2026-12-25') }), true);
});

test('allows only the listed types and statuses', () => {
  assert.equal(ok({ type: 'research', status: 'developing' }), true);
  assert.equal(ok({ type: 'poem' }), false);
  assert.equal(ok({ status: 'done' }), false);
});

test('drops repeated tags', () => {
  assert.deepEqual(schema.parse({ ...base, tags: ['a', 'A'] }).tags, ['a']);
});
