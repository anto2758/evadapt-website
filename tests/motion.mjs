import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4187';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'no-preference' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    const story = page.locator('[data-motion-story]');
    await expect(story).toHaveAttribute('data-enhanced', 'true');
    assert.ok(await page.evaluate(async () => {
      const source = new DOMParser().parseFromString(await (await fetch('/bioreactor.svg')).text(), 'image/svg+xml');
      const inline = document.querySelector('[data-motion-story] svg');
      const geometry = root => [...root.querySelectorAll('path,ellipse,rect,circle,g')].map(element => [element.tagName, ...['d', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'transform'].map(name => element.getAttribute(name))]);
      return JSON.stringify(geometry(source)) === JSON.stringify(geometry(inline));
    }), 'Animated illustration preserves canonical geometry');
    const nav = story.getByRole('navigation', { name: 'Bioreactor story stages' });
    for (const stage of ['Learn', 'Detect', 'Adapt']) {
      await nav.getByRole('link', { name: stage, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`#story-home-${stage.toLowerCase()}$`));
      await expect(nav.getByRole('link', { name: stage, exact: true })).toHaveAttribute('aria-current', 'step');
      await expect(page.locator(`#story-home-${stage.toLowerCase()}`)).toBeFocused();
    }
    if (width === 1440) {
      await nav.getByRole('link', { name: 'Detect', exact: true }).click();
      const trace = story.locator('svg').first().locator('[data-draw="0"]');
      await expect(trace).toHaveAttribute('pathLength', '1');
      const before = await trace.getAttribute('stroke-dashoffset');
      await expect.poll(() => trace.getAttribute('stroke-dashoffset')).not.toBe(before);
      await expect(trace).not.toHaveAttribute('pathLength');
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(story).toHaveAttribute('data-enhanced', 'false');
    assert.ok(await story.locator('[data-draw]').evaluateAll(paths => paths.every(path => !path.hasAttribute('pathLength') && !path.hasAttribute('stroke-dasharray') && !path.hasAttribute('stroke-dashoffset'))), 'Reduced motion restores solid original traces after stage changes');
    for (const title of ['Oxygen starts to fall.', 'More air. Less feed.', 'Recognise it earlier next time.']) {
      await expect(story.getByRole('heading', { name: title, exact: true })).toBeVisible();
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.deepEqual(errors, []);
    await page.close();
  }
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await page.goto(base + '/#story-home-learn');
  await expect(page.getByRole('heading', { name: 'Recognise it earlier next time.' })).toBeVisible();
  await expect(page.locator('#home-title')).toBeVisible();
  console.log('Motion checks passed: stages, fragment focus, runtime reduced motion, mobile overflow, no-JavaScript content.');
} finally { await browser.close(); }
