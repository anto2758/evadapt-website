import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome', headless: true });
try {
  const context = await browser.newContext({ colorScheme: 'dark', viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base + '/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  // On phones the theme control lives inside the menu.
  const theme = page.getByRole('radiogroup', { name: 'Colour theme' });
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  const pick = async (target, name) => { if (await menu.isVisible()) await menu.click(); await target.getByRole('radio', { name, exact: true }).click(); };
  const expectChecked = name => expect(page.locator(`.themeSelector [role=radio][aria-label="${name}"]`)).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('.headerActions .themeSelector')).toHaveCount(0);
  await expect(menu).toBeVisible();
  await expectChecked('System');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await pick(page, 'Dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'dark' });
  await pick(page, 'Light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expectChecked('Light');
  await page.goto(base + '/eu-first/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expectChecked('Light');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('European tech sovereignty');
  await pick(page, 'System');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.keyboard.press('Escape');
  await menu.click();
  await expect(theme).toBeVisible();
  await page.getByRole('radio', { name: 'Light', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  assert.deepEqual(errors, []);
  await context.close();

  const beforeHydration = await browser.newContext({ colorScheme: 'dark' });
  const initialPage = await beforeHydration.newPage();
  await initialPage.route('**/_next/**/*.js', route => route.abort());
  await initialPage.goto(base + '/');
  await expect(initialPage.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(initialPage.locator('body')).toHaveCSS('background-color', 'rgb(24, 24, 24)');
  await beforeHydration.close();

  const noJavascript = await browser.newContext({ colorScheme: 'dark', javaScriptEnabled: false });
  const staticPage = await noJavascript.newPage();
  await staticPage.goto(base + '/eu-first/');
  await expect(staticPage.locator('body')).toHaveCSS('background-color', 'rgb(24, 24, 24)');
  await expect(staticPage.getByRole('heading', { level: 1 })).toBeVisible();
  await noJavascript.close();

  const blocked = await browser.newContext({ colorScheme: 'dark' });
  await blocked.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Storage disabled', 'SecurityError'); } });
  });
  const blockedPage = await blocked.newPage();
  const blockedErrors = [];
  blockedPage.on('pageerror', error => blockedErrors.push(error.message));
  await blockedPage.goto(base + '/progress/');
  await expect(blockedPage.locator('html')).toHaveAttribute('data-theme', 'dark');
  await blockedPage.getByRole('radio', { name: 'Light', exact: true }).click();
  await expect(blockedPage.locator('html')).toHaveAttribute('data-theme', 'light');
  assert.deepEqual(blockedErrors, []);
  await blocked.close();
  console.log('Theme behaviour passed: system changes, saved overrides, navigation, reset, mobile controls, unavailable storage, pre-hydration colour and a no-JavaScript fallback.');
} finally { await browser.close(); }
