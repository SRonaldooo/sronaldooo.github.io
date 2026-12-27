// Runs against the built site: `npm run build` first.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const long = '/posts/malaysia-economic-history/';
const part2 = '/posts/sabah-history-02-first-written-records-and-trade/';
const pages = ['/', '/about/', '/posts/hello/', long, part2, '/topics/history/', '/tags/malaysia/', '/search/'];

const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
const watchErrors = (page) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
};

for (const path of pages) {
  test(`${path} loads without console errors or sideways scrolling on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 740 });
    const errors = watchErrors(page);
    expect((await page.goto(path)).status()).toBe(200);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await sideways(page)).toBe(false);
    expect(errors).toEqual([]);
  });
}

for (const colorScheme of ['light', 'dark']) {
  for (const path of pages) {
    test(`${path} has no accessibility violations (${colorScheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0].target}`)).toEqual([]);
    });
  }
}

test('lists link to the posts', async ({ page }) => {
  for (const path of ['/', '/topics/history/', '/tags/malaysia/']) {
    await page.goto(path);
    await expect(page.locator(`.posts a[href="${long}"]`)).toBeVisible();
  }
});

test('search finds text in a post', async ({ page }) => {
  await page.goto('/search/');
  await page.locator('#search input').fill('Melaka');
  await expect(page.locator(`.pagefind-ui__result-link[href^="${long}"]`).first()).toBeVisible();
});

test('search results have no empty image column on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/search/');
  await page.locator('#search input').fill('Sabah');
  await expect(page.locator('.pagefind-ui__result-link').first()).toBeVisible();
  await expect(page.locator('.pagefind-ui__result-thumb')).toHaveCount(0);
});

test('series posts link to the previous and next part', async ({ page }) => {
  await page.goto(part2);
  const series = page.getByRole('navigation', { name: 'Series' });
  await expect(series.locator('a[rel="prev"]')).toHaveAttribute('href', '/posts/sabah-history-01-prehistory-and-early-peoples/');
  await series.locator('a[rel="next"]').click();
  await expect(page.locator('h1')).toContainText('part 3');
  await page.goto('/posts/hello/');
  await expect(series).toHaveCount(0);
});

test('feed, sitemap, robots.txt and favicon are served', async ({ request }) => {
  for (const path of ['/rss.xml', '/sitemap-index.xml', '/robots.txt', '/favicon.svg', '/og-default.png']) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
});

test('an unknown address shows the 404 page', async ({ page }) => {
  expect((await page.goto('/no-such-page/')).status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found');
});

test('dark mode follows the system', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(23, 22, 19)');
});

test('phone contents bar opens, jumps to a section and closes', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto(long);
  const toc = page.locator('details.toc');
  await toc.locator('> summary').click();
  await toc.getByRole('link', { name: 'The bottom line' }).click();
  await expect(toc).not.toHaveAttribute('open');
  await expect(page).toHaveURL(/#the-bottom-line$/);
  await expect(toc.locator('a[aria-current="location"]')).toHaveText('The bottom line');
});

test('contents bar works from the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto(long);
  const toc = page.locator('details.toc');
  await toc.locator('> summary').focus();
  await page.keyboard.press('Enter');
  await expect(toc).toHaveAttribute('open');
  await page.keyboard.press('Escape');
  await expect(toc).not.toHaveAttribute('open');
});

test('wide tables scroll inside themselves', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto(long);
  const wide = await page.locator('article table').evaluateAll((t) => t.filter((el) => el.scrollWidth > el.clientWidth).length);
  expect(wide).toBeGreaterThan(0);
  expect(await sideways(page)).toBe(false);
});
