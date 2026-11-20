import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4187';
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, colorScheme: theme, reducedMotion: 'reduce' });
    for (const route of ['/', '/approach/', '/research/', '/progress/', '/eu-first/', '/build-with-us/', '/progress/why-simulation/', '/privacy/', '/not-a-page/']) {
      await page.goto(base + route);
      assert.equal(await page.locator('body').evaluate(e => /\p{Extended_Pictographic}|\p{Regional_Indicator}|\uFE0F|\u20E3/u.test(e.textContent)), false, `No emoji: ${route}`);
      await expect(page.locator('[data-story-overview]')).toHaveCount(0);
      for (const control of await page.locator('.themeSelector, .menuToggle').all()) {
        if (await control.isVisible()) await expect(control).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      }
      for (const action of await page.locator('.navCta').all()) {
        if (await action.isVisible()) await expect(action).toHaveCSS('background-color', theme === 'dark' ? 'rgb(242, 240, 235)' : 'rgb(32, 32, 32)');
      }
      const buttons = page.locator('.button, .navCta, [data-button], .themeSelector, nav[aria-label="Bioreactor story stages"] a');
      for (const button of await buttons.all()) {
        if (!await button.isVisible() || await button.evaluate(e => e.matches('.menuToggle, .themeSelector, .navCta') || Boolean(e.closest('.themeSelector')))) continue;
        if (await button.evaluate(e => Boolean(e.closest('nav[aria-label="Bioreactor story stages"]')) || e.matches('.buttonOutline'))) { await expect(button).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)'); continue; }
        await expect(button).toHaveCSS('background-color', 'rgb(238, 120, 60)');
        await expect(button).toHaveCSS('color', 'rgb(10, 10, 10)');
      }
    }
    await page.close();
  }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });
  for (const route of ['/research/', '/progress/', '/eu-first/', '/build-with-us/', '/progress/why-simulation/']) {
    await page.goto(base + route);
    const group = page.locator('[data-motion-group]').last();
    await expect(group).toHaveAttribute('data-motion-ready', 'true');
    const child = group.locator(':scope > *').last();
    const before = await child.evaluate(e => getComputedStyle(e).transform);
    await group.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1100);
    assert.notEqual(await child.evaluate(e => getComputedStyle(e).transform), before, `Coordinated section movement: ${route}`);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(group).not.toHaveAttribute('data-motion-ready', 'true');
    await expect(child).toHaveCSS('transform', 'none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }
  for (const route of ['/']) {
    await page.goto(base + route);
    await expect(page.locator('[data-motion-story]')).toHaveAttribute('data-enhanced', 'true');
    await expect(page.locator('[data-story-overview]')).toHaveCount(0);
    await page.getByRole('link', { name: 'Learn', exact: true }).click();
    await expect(page.locator('[data-motion-story]')).toHaveAttribute('data-active-stage', '2');
    await expect(page.locator('article[data-stage="Learn"]')).toBeFocused();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('[data-motion-story]')).toHaveAttribute('data-enhanced', 'false');

    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: width === 320 ? 667 : 844 });
    await page.goto(base + '/approach/');
    await expect(page.locator('[data-motion-layout]')).toHaveAttribute('data-motion-layout', 'walkthrough');
    const scene = page.locator('#story-approach-adapt');
    const drawing = scene.locator('svg');
    assert.ok((await drawing.boundingBox()).height > 220, 'Approach keeps a readable drawing on small phones');
    const trace = scene.locator('[data-draw="1"][data-trace]');
    await scene.evaluate(e => scrollTo({ top: scrollY + e.getBoundingClientRect().top - innerHeight * .75, behavior: 'instant' }));
    await page.waitForTimeout(150);
    const before = await trace.evaluate(e => parseFloat(getComputedStyle(e).strokeDasharray));
    await scene.evaluate(e => scrollTo({ top: scrollY + e.getBoundingClientRect().top - innerHeight * .2, behavior: 'instant' }));
    await page.waitForTimeout(150);
    assert.ok(await trace.evaluate(e => parseFloat(getComputedStyle(e).strokeDasharray)) > before + 15, 'Approach diagram responds to scrolling');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('[data-motion-layout]')).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }
  const transitionEvents = [];
  page.on('console', message => { if (message.text().startsWith('preview-transition:')) transitionEvents.push(message.text()); });
  await page.addInitScript(() => {
    addEventListener('pageswap', event => console.log('preview-transition:swap:' + Boolean(event.viewTransition)));
    addEventListener('pagereveal', event => console.log('preview-transition:reveal:' + Boolean(event.viewTransition)));
  });
  await page.goto(base);
  await page.waitForTimeout(1000);
  const supportsTransitions = await page.evaluate(() => 'CSSViewTransitionRule' in window && 'onpagereveal' in window);
  await page.getByRole('link', { name: 'Talk to us about a pilot', exact: true }).first().click();
  await expect(page).toHaveURL(base + '/build-with-us/');
  await expect(page.getByRole('link', { name: 'Email João', exact: true })).toBeVisible();
  if (supportsTransitions) {
    await expect.poll(() => transitionEvents.includes('preview-transition:reveal:true')).toBe(true);
    assert.ok(transitionEvents.includes('preview-transition:swap:true'));
  }
  await page.close();
  console.log('Preview completion checks passed: charcoal header action, orange filled buttons, text story tabs, emoji-free content, distinct page sections, no duplicate overviews and runtime reduced motion.');
} finally { await browser.close(); }
