// Builds with a temporary draft post and makes sure nothing from it reaches the site.
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { listFiles } from './lib.mjs';

const fixture = 'src/content/posts/zz-draft-fixture.md';
const marker = 'zzdraftmarker';
writeFileSync(fixture, `---
title: ${marker} title
description: ${marker} description
date: 2026-01-01
topic: Random
tags: [${marker}tag]
draft: true
---

${marker} body
`, { flag: 'wx' });

let leaks;
try {
  execSync('npm run build', { stdio: 'pipe' });
  leaks = listFiles('dist').filter((file) => {
    let data = readFileSync(`dist/${file}`);
    if (data[0] === 0x1f && data[1] === 0x8b) data = gunzipSync(data); // Pagefind index files
    return `${file}\n${data}`.toLowerCase().includes(marker) || file.includes('zz-draft-fixture');
  });
} finally {
  rmSync(fixture);
  rmSync('dist', { recursive: true, force: true }); // never leave a build made with the fixture
}
if (leaks.length) console.error(`Draft leaked into: ${leaks.join(', ')}`), process.exit(1);
console.log('Drafts OK: nothing from a draft reaches the built site');
