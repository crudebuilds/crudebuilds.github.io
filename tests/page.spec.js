import { expect, test } from '@playwright/test';

const open = async (page) => {
  await page.goto('/');
  await page.locator('.field.drawn').waitFor();
};

const picture = (page) => page.evaluate(() => document.querySelector('.scene').toDataURL());

/** Whether the scene looks different a moment later */
async function moves(page) {
  const before = await picture(page);
  await page.waitForTimeout(250);
  return (await picture(page)) !== before;
}

test('loads without errors and asks nobody else for anything', async ({ page, baseURL }) => {
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  page.on('response', (response) => response.status() >= 400 && problems.push(response.url()));
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith('data:') && !url.startsWith(baseURL)) problems.push(url);
  });

  await open(page);
  await page.waitForLoadState('networkidle');
  expect(problems).toEqual([]);
});

test('preloads every module, and nothing that is not there', async ({ page }) => {
  await open(page);
  const { preloaded, loaded } = await page.evaluate(() => ({
    preloaded: [...document.querySelectorAll('[rel=modulepreload]')].map((link) => link.href),
    loaded: performance
      .getEntriesByType('resource')
      .map(({ name }) => name)
      .filter((name) => name.endsWith('.js') && !name.endsWith('/main.js')),
  }));
  expect([...new Set(loaded)].sort()).toEqual(preloaded.sort());
});

test('never scrolls sideways', async ({ page }) => {
  await open(page);
  const { height } = page.viewportSize();
  for (const width of [320, 375, 560, 700, 1000]) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `at ${width} px`)
      .toBeLessThanOrEqual(0);
  }
});

test('has its links in place', async ({ page }) => {
  await open(page);
  const links = {
    'CrudeRPN on GitHub': 'https://github.com/crudebuilds/cruderpn',
    'All repositories': 'https://github.com/crudebuilds',
    'crudebuilds.de': 'https://crudebuilds.de/',
  };
  for (const [name, url] of Object.entries(links)) {
    await expect(page.getByRole('link', { name })).toHaveAttribute('href', url);
  }
  await expect(page.getByRole('link', { name: 'crudebuilds', exact: true })).toHaveAttribute(
    'href',
    'https://crudebuilds.de/',
  );
});

test('the pumpjack makes a few strokes, rests, and runs again for whoever points at a sign', async ({ page }) => {
  await open(page);
  expect(await moves(page)).toBe(true);
  await expect.poll(() => moves(page), { timeout: 20_000 }).toBe(false);

  await page.getByRole('link', { name: 'CrudeRPN on GitHub' }).focus();
  await expect.poll(() => moves(page)).toBe(true);
});

test('the pumpjack stands still for readers who asked for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.getByRole('link', { name: 'CrudeRPN on GitHub' }).focus();
  await page.waitForTimeout(300);
  expect(await moves(page)).toBe(false);
});
