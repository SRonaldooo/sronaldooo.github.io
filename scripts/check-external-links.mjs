// Warns about external links that no longer work. Never fails the build.
import { appendFileSync } from 'node:fs';
import { readPages, linkStatus } from './lib.mjs';

const own = 'https://sronaldooo.github.io';
const links = [...new Set(readPages('dist').flatMap(({ doc }) => doc.querySelectorAll('a[href]').map((a) => a.getAttribute('href'))))]
  .filter((href) => /^https?:/.test(href) && !href.startsWith(own));

async function check(url) {
  let result;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'link-check' } });
      await response.body?.cancel();
      result = { url, status: linkStatus(response.status), detail: response.status };
    } catch (error) {
      result = { url, status: 'unsure', detail: error.cause?.code ?? error.name };
    }
    if (result.status !== 'unsure') break;
    await new Promise((resolve) => setTimeout(resolve, 3000 * (attempt + 1)));
  }
  return result;
}

const results = [];
const queue = [...links];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) results.push(await check(queue.shift())); }));

const list = (status) => results.filter((r) => r.status === status).map((r) => `- ${r.detail} ${r.url}`);
const report = [
  `Checked ${results.length} external links: ${list('ok').length} work, ${list('broken').length} broken, ${list('unsure').length} could not be checked.`,
  '\n### Broken (404 or 410)', ...list('broken'),
  '\n### Could not check (blocked, rate limited or unreachable)', ...list('unsure'),
].join('\n');
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
if (list('broken').length) console.log(`::warning::${list('broken').length} broken external links`);
