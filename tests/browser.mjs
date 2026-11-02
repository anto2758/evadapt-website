import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const routes = ['/', '/approach/', '/research/', '/progress/', '/progress/why-simulation/', '/build-with-us/', '/privacy/', '/eu-first/'];
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome', headless: true });
const results = [];
await mkdir('test-results', { recursive: true });
try {
  for (const colorScheme of ['light', 'dark']) {
  for (const width of [1440, 768, 390, 320]) {
    const context = await browser.newContext({ colorScheme, viewport: { width, height: 1000 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push({ route: page.url(), message: error.message }));
    for (const route of routes) {
      const response = await page.goto(base + route);
      assert.equal(response.status(), 200, route);
      await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
      await expect(page.getByRole('combobox', { name: 'Colour theme' })).toBeVisible();
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `Horizontal overflow at ${width}: ${route}`);
      for (const href of await page.locator('a[href]').evaluateAll(links => links.map(link => link.getAttribute('href')))) {
        assert.ok(href && href !== '#', `Dead link at ${route}`);
      }
      if ([1440, 390].includes(width)) {
        const name = route === '/' ? 'home' : route.replaceAll('/', '-').replace(/^-|-$/g, '');
        await page.screenshot({ path: `test-results/${name}-${colorScheme}-${width}.png`, fullPage: true });
        const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        assert.deepEqual(audit.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => n.target) })), [], `Accessibility ${width}: ${route}`);
      }
      results.push({ route, width, colorScheme, status: 'pass' });
    }
    assert.deepEqual(errors, [], `Client errors at ${width}`);
    if (width === 390) {
      await page.goto(base + '/');
      const menu = page.locator('button[aria-controls="main-navigation"]');
      await menu.click();
      await expect(menu).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Escape');
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
      await expect(menu).toBeFocused();
      await menu.click();
      await page.setViewportSize({ width: 1000, height: 1000 });
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
      await page.getByRole('navigation').getByRole('link', { name: 'Build with us' }).focus();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('navigation').getByRole('link', { name: 'Build with us' })).not.toBeFocused();
      await page.setViewportSize({ width: 390, height: 1000 });
      await menu.click();
      await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Research', exact: true }).click();
      await expect(page).toHaveURL(base + '/research/');
      results.push({ check: 'Mobile menu open, Escape/focus, navigate', status: 'pass' });
    }
    await context.close();
    console.log(`Responsive pages passed: ${colorScheme}, ${width}px`);
  }
  }

  const page = await browser.newPage();
  await page.goto(base + '/');
  await expect(page.getByText('We’re building fully autonomous AI that can respond to faults it has never encountered, learn from every batch, and adapt to the process it operates. Our goal: a plug-and-play system that brings this intelligence to any industry—without rebuilding it for every factory.', { exact: true })).toBeVisible();
  assert.equal(await page.locator('img[src="/bioreactor.svg"]').count(), 1);

  await page.goto(base + '/build-with-us/');
  const send = page.getByRole('button', { name: /Preview message/ });
  await expect(send).toBeEnabled();
  const requests = [];
  page.on('request', request => requests.push({ method: request.method(), url: request.url() }));
  await send.click();
  await expect(page.locator('#contact-name')).toBeFocused();
  await expect(page.locator('#contact-name')).toHaveAttribute('aria-invalid', 'true');
  await page.getByLabel('Your name').fill('Alex Example');
  await page.getByLabel('Email address').fill('alex@');
  await page.getByLabel('What would you like to build with us?').fill('Interested in collaborating on industrial intelligence.');
  await send.click();
  await expect(page.locator('#contact-email')).toBeFocused();
  await expect(page.locator('#contact-name')).toHaveValue('Alex Example');
  await page.getByLabel('Email address').fill('alex@example.com');
  await send.click();
  await expect(page.getByRole('status')).toHaveText('Preview complete. No message was sent.');
  await page.getByRole('button', { name: 'Edit message' }).click();
  await expect(page.getByLabel('Email address')).toHaveValue('alex@example.com');
  assert.deepEqual(requests, [], 'Contact preview must make no network requests');
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(key => key !== 'evadapt-theme')), [], 'Only the display preference may be stored');
  assert.equal(await page.evaluate(() => sessionStorage.length), 0, 'No draft session storage');
  results.push({ check: 'Exact introduction, current SVG, contact errors, preserved draft, confirmation, no transmission/storage', status: 'pass' });

  for (const route of routes) assert.equal((await page.request.get(base + route)).status(), 200);
  const missing = await page.goto(base + '/does-not-exist/');
  assert.equal(missing.status(), 404);
  await expect(page.locator('h1')).toContainText('back on track');
  const post = await page.request.post(base + '/', { data: { name: 'Example' } });
  assert.equal(post.status(), 405);
  results.push({ check: 'Direct route loads, custom 404, read-only preview server', status: 'pass' });
  await page.close();
  await writeFile('test-results/browser-report.json', JSON.stringify(results, null, 2));
  console.log(`${results.length} browser scenarios passed, including WCAG audits at desktop and mobile widths.`);
} finally { await browser.close(); }
