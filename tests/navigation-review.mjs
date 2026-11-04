import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4187';
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome', headless: true });
try {
  for (const reducedMotion of ['reduce', 'no-preference']) for (const viewport of [{ width: 390, height: 540 }, { width: 844, height: 390 }]) {
    const context = await browser.newContext({ viewport, reducedMotion });
    const page = await context.newPage();
    await page.goto(base + '/');
    const menu = page.getByRole('button', { name: 'Menu', exact: true });
    await menu.click();
    const navigation = page.getByRole('navigation', { name: 'Main navigation', exact: true });
    await navigation.hover();
    await page.mouse.wheel(0, 550);
    await page.waitForTimeout(300);
    await expect(page.getByRole('button', { name: 'Close', exact: true })).toBeInViewport();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    assert.ok(await page.locator('main').evaluate(element => element.inert), 'Underlying content is inert while the menu is open');
    const last = navigation.getByRole('link', { name: 'Build with us', exact: true });
    await last.focus();
    await expect(last).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(menu).toBeFocused();
    assert.equal(await page.locator('main').evaluate(element => element.inert), false);

    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 600); });
    // Programmatic activation covers restoring a menu opened while the page is already scrolled.
    await menu.evaluate(element => element.click());
    await expect(page.getByRole('button', { name: 'Close', exact: true })).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(600);
    await menu.evaluate(element => element.click());
    await page.setViewportSize({ width: 1000, height: 540 });
    await expect(page.locator('.menuToggle')).toHaveAttribute('aria-expanded', 'false');
    assert.ok(await page.evaluate(() => scrollY > 0), 'Resizing must not reset the underlying page to its top');
    assert.equal(await page.locator('body').evaluate(element => element.style.position), '');
    assert.equal(await page.locator('main').evaluate(element => element.inert), false);
    await context.close();
  }
  const noJs = await browser.newContext({ viewport: { width: 390, height: 540 }, javaScriptEnabled: false });
  const page = await noJs.newPage();
  await page.goto(base + '/eu-first/');
  const navigation = page.getByRole('navigation', { name: 'Main navigation', exact: true });
  await expect(navigation.getByRole('link', { name: 'Approach', exact: true })).toBeVisible();
  await navigation.getByRole('link', { name: 'Approach', exact: true }).click();
  await expect(page).toHaveURL(base + '/approach/');
  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeHidden();
  await noJs.close();
  console.log('Navigation review passed: contained scrolling, close/focus, inert content, scroll restoration, resize cleanup and no-JavaScript routes.');
} finally { await browser.close(); }
