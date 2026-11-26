import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const routes = ['/', '/approach/', '/progress/', '/progress/why-simulation/', '/build-with-us/', '/privacy/', '/eu-first/'];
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
      if (width > 900) await expect(page.getByRole('radiogroup', { name: 'Colour theme' })).toBeVisible();
      else await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeVisible();
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `Horizontal overflow at ${width}: ${route}`);
      for (const href of await page.locator('a[href]').evaluateAll(links => links.map(link => link.getAttribute('href')))) {
        assert.ok(href && href !== '#', `Dead link at ${route}`);
      }
      if (route === '/') {
        const phase = page.locator('li').filter({ has: page.getByText('Current phase', { exact: true }) });
        await expect(phase.locator(':scope > div')).toHaveCSS('background-color', colorScheme === 'dark' ? 'rgb(36, 36, 36)' : 'rgb(233, 231, 226)');
        await expect(phase.locator(':scope > div')).toHaveCSS('color', colorScheme === 'dark' ? 'rgb(242, 240, 235)' : 'rgb(31, 30, 28)');
      }
      if ([1440, 390].includes(width)) {
        const name = route === '/' ? 'home' : route.replaceAll('/', '-').replace(/^-|-$/g, '');
        await expect(page.locator('.themeSelector [role=radio]').first()).toBeEnabled();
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
      await page.getByRole('navigation').getByRole('link', { name: 'Talk to us' }).focus();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('navigation').getByRole('link', { name: 'Talk to us' })).not.toBeFocused();
      await page.setViewportSize({ width: 390, height: 1000 });
      await menu.click();
      await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Progress', exact: true }).click();
      await expect(page).toHaveURL(base + '/progress/');
      results.push({ check: 'Mobile menu open, Escape/focus, navigate', status: 'pass' });
    }
    await context.close();
    console.log(`Responsive pages passed: ${colorScheme}, ${width}px`);
  }
  }

  const page = await browser.newPage();
  await page.goto(base + '/');
  await expect(page.getByText('When a fault appears, Evadapt names the likely cause and recommends a recovery tested against a process model. The operator decides.', { exact: true })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Three bioreactors: oxygen falls, a recommended response, and learning carried into a later batch. Equal liquid levels.', exact: true })).toHaveCount(1);
  await expect(page.getByText('When conditions change.', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'From prototype to evidence.', exact: true })).toBeVisible();
  const currentPhase = page.locator('li').filter({ has: page.getByText('Current phase', { exact: true }) });
  await expect(currentPhase.getByRole('heading', { name: 'Simulation prototype', exact: true })).toBeVisible();
  await expect(currentPhase).toHaveAttribute('aria-current', 'step');
  await expect(currentPhase.locator(':scope > div')).toHaveCSS('background-color', 'rgb(233, 231, 226)');
  assert.equal(await page.locator('main').getByRole('link').first().getAttribute('href'), '/build-with-us/');

  await page.goto(base + '/progress/');
  await page.getByRole('link', { name: 'Read the development note: testing the prototype in simulation.' }).click();
  await expect(page.getByRole('heading', { name: 'Testing the prototype in simulation', level: 1 })).toBeVisible();
  await page.goto(base + '/build-with-us/');
  await expect(page.locator('form')).toHaveCount(0);
  const email = page.locator('section[aria-labelledby="contact-heading"]').getByRole('link', { name: 'Email João', exact: true });
  assert.ok((await email.getAttribute('href')).startsWith('mailto:joao@evadapt.eu?subject='));
  await expect(page.getByRole('button', { name: 'Copy address', exact: true })).toBeVisible();
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(key => key !== 'evadapt-theme')), [], 'Only display preference storage');
  assert.equal(await page.evaluate(() => sessionStorage.length), 0, 'No message session storage');
  results.push({ check: 'Exact introduction, canonical SVG, direct email, no form or message storage', status: 'pass' });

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
