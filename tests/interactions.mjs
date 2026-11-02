import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome', headless: true });
const stages = ['Detect', 'Adapt', 'Learn'];
let scenarios = 0;
try {
  for (const javaScriptEnabled of [false, true]) {
    for (const width of [1440, 390]) {
      const context = await browser.newContext({ javaScriptEnabled, viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      for (const [route, prefix] of [['/', 'home'], ['/approach/', 'approach']]) {
        await page.goto(base + route);
        const navigation = page.getByRole('navigation', { name: 'Bioreactor story stages', exact: true });
        await expect(navigation).toBeVisible();
        for (const stage of stages) {
          const id = `story-${prefix}-${stage.toLowerCase()}`;
          const link = navigation.getByRole('link', { name: stage, exact: true });
          await expect(link).toHaveAttribute('href', `#${id}`);
          await expect(page.locator(`#${id}`)).toHaveAttribute('tabindex', '-1');
          await link.click();
          await expect(page).toHaveURL(base + route + '#' + id);
          await expect(page.locator(`#${id}`)).toBeFocused();
          await expect(page.locator(`#${id} h3`)).toHaveCSS('text-decoration-line', 'underline');
          for (const otherStage of stages) await expect(page.locator(`#story-${prefix}-${otherStage.toLowerCase()}`)).toBeVisible();
          if (width === 390) {
            assert.ok(await page.locator(`#${id}`).evaluate(article => article.getBoundingClientRect().top < 50), 'Mobile fragments start at their vessel and caption');
          }
          scenarios++;
        }
        await page.goto(base + route + `#story-${prefix}-adapt`);
        await expect(page.locator(`#story-${prefix}-adapt h3`)).toHaveCSS('text-decoration-line', 'underline');
        await expect(page.locator(`#story-${prefix}-adapt`)).toBeInViewport();
        if (width === 1440) await expect(page.locator('img[src="/bioreactor.svg"]')).toBeInViewport({ ratio: 0.8 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'No story overflow');
      }
      await context.close();
    }
  }

  for (const reducedMotion of ['no-preference', 'reduce']) {
    const context = await browser.newContext({ viewport: { width: 390, height: 540 }, reducedMotion });
    const page = await context.newPage();
    await page.goto(base + '/');
    const menu = page.locator('button[aria-controls="main-navigation"]');
    const navigation = page.getByRole('navigation', { name: 'Main navigation', exact: true });
    for (let repeat = 0; repeat < 3; repeat++) {
      await menu.click();
      await expect(menu).toHaveAttribute('aria-expanded', 'true');
      await expect(navigation).toBeVisible();
      const animation = await navigation.evaluate(element => ({ name: getComputedStyle(element).animationName, duration: getComputedStyle(element).animationDuration, timing: getComputedStyle(element).animationTimingFunction, transition: getComputedStyle(element).transitionDuration }));
      assert.ok(parseFloat(animation.transition) <= 0.00001, 'No menu transition (including the global reduced-motion override)');
      if (reducedMotion === 'reduce') assert.equal(animation.name, 'none');
      else {
        assert.notEqual(animation.name, 'none');
        assert.equal(animation.duration, '0.18s');
        assert.equal(animation.timing, 'ease-out');
      }
      const home = navigation.getByRole('link', { name: 'Home', exact: true });
      await home.focus();
      await page.keyboard.press('Shift+Tab');
      await expect(menu).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(page.getByRole('combobox', { name: 'Colour theme' })).toBeFocused();
      await menu.focus();
      await page.keyboard.press('Tab');
      await expect(home).toBeFocused();
      await navigation.getByRole('link', { name: 'Build with us' }).focus();
      await expect(navigation.getByRole('link', { name: 'Build with us' })).toBeInViewport();
      await page.keyboard.press('Escape');
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
      await expect(menu).toBeFocused();
      await expect(navigation).toBeHidden();
      scenarios++;
    }
    await menu.click();
    await page.setViewportSize({ width: 901, height: 540 });
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(navigation).toBeVisible();
    await expect(navigation).toHaveCSS('animation-name', 'none');
    await page.setViewportSize({ width: 900, height: 540 });
    await expect(navigation).toBeHidden();
    await menu.click();
    await menu.click();
    await expect(navigation).toBeHidden();
    await context.close();
  }
  console.log(`${scenarios} focused story and menu interaction scenarios passed.`);
} finally {
  await browser.close();
}
