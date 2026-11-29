import { test, expect } from '@playwright/test';

test('/blog lists the posts, with no archive', async ({ page }) => {
  const res = await page.goto('/blog');
  expect(res?.status()).toBe(200);
  expect(await page.locator('[data-current] li a').count()).toBeGreaterThan(0);
  await expect(page.locator('[data-archive]')).toHaveCount(0);
});

test('old archive posts are gone', async ({ request }) => {
  const res = await request.get('/blog/2016-piano-tiles-bot');
  expect(res.status()).toBe(404);
});

test('code in posts scrolls inside its box', async ({ page, request }) => {
  await page.goto('/blog');
  const current = page.locator('[data-current] li a');
  const n = await current.count();
  test.skip(n === 0, 'no current posts yet');
  const href = await current.first().getAttribute('href');
  await page.goto(href!);
  const pre = page.locator('main article pre').first();
  if (await pre.count()) expect(await pre.evaluate((e) => getComputedStyle(e).overflowX)).toBe('auto');
});

test('rss.xml is valid XML with one item per current post', async ({ page, request }) => {
  const res = await request.get('/rss.xml');
  expect(res.headers()['content-type']).toContain('xml');
  const xml = await res.text();
  await page.goto('/blog');
  const current = await page.locator('[data-current] li a').count();
  const items = await page.evaluate((x) => {
    const doc = new DOMParser().parseFromString(x, 'application/xml');
    if (doc.querySelector('parsererror')) return -1;
    return doc.querySelectorAll('item').length;
  }, xml);
  expect(items).toBe(current);
});
