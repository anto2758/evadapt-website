import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4187';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const stages = ['Detect', 'Adapt', 'Learn'];
try {
  for (const [width, height] of [[390, 844], [320, 667], [768, 900], [1440, 1000]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'no-preference', isMobile: width < 700, hasTouch: width < 700 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    await page.evaluate(() => document.fonts.ready);
    const story = page.locator('[data-motion-story]');
    await expect(story).toHaveAttribute('data-enhanced', 'true');
    const frame = story.locator('[data-story-viewport]');
    await expect(frame).toBeVisible();
    assert.ok(await page.evaluate(async () => {
      const source = new DOMParser().parseFromString(await (await fetch('/bioreactor.svg')).text(), 'image/svg+xml');
      const inline = document.querySelector('[data-motion-story] svg');
      const geometry = root => [...root.querySelectorAll('path,ellipse,rect,circle,g')].map(e => [e.tagName, ...['d','cx','cy','r','rx','ry','x','y','width','height','transform'].map(name => e.getAttribute(name))]);
      return JSON.stringify(geometry(source)) === JSON.stringify(geometry(inline));
    }), 'The approved static illustration geometry is preserved');
    const bounds = await story.evaluate(e => ({ top: scrollY + e.getBoundingClientRect().top, height: e.offsetHeight }));
    assert.ok(await page.locator('h1 .motionLine').count() >= 2, 'Headlines use responsive line masks');
    await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), bounds.top - height * .75);
    await page.waitForTimeout(100);
    const entranceWidth = (await frame.boundingBox()).width;
    const scroll = async progress => {
      await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), bounds.top + (bounds.height - height) * progress);
      await page.waitForTimeout(700); // scrub smoothing settles
    };
    // Removing the phone sticky layout or scroll-linked timeline must fail these checks.
    const positions = [];
    for (const [index, progress] of [.22, .55, .88].entries()) {
      await scroll(progress);
      await expect(story).toHaveAttribute('data-active-stage', String(index));
      await expect(story.locator(`[data-story-frame="${index}"]`)).toHaveCSS('opacity', '1');
      const caption = page.locator(`#story-home-${stages[index].toLowerCase()}`);
      await expect(caption).toBeInViewport({ ratio: 1 });
      const box = await caption.boundingBox();
      assert.ok(box.width > 250, 'Captions must have a readable column on phones');
      positions.push((await frame.boundingBox()).y);
    }
    assert.ok((await frame.boundingBox()).width > entranceWidth * 1.1, 'The reactor expands visibly as it enters');
    const record = story.locator('[data-experience]');
    await scroll(.74);
    const recordStart = await record.evaluate(e => e.getCTM().e);
    await scroll(.9);
    assert.ok(await record.evaluate(e => e.getCTM().e) > recordStart + 50, 'Experience travels into the next batch');
    await scroll(.74);
    assert.ok(Math.abs(await record.evaluate(e => e.getCTM().e) - recordStart) < 2, 'Experience reverses with scroll');
    assert.ok(Math.max(...positions) - Math.min(...positions) < 3, 'The illustration remains anchored throughout all chapters');
    await scroll(1 / 3);
    assert.ok(await story.locator('[data-story-frame]').evaluateAll(frames => Math.max(...frames.map(frame => Number(getComputedStyle(frame).opacity))) >= .45), 'A chapter boundary must never leave an empty orange frame');
    const trace = story.locator('[data-story-frame="0"] [data-draw="0"]');
    const visibleLength = () => trace.evaluate(e => parseFloat(getComputedStyle(e).strokeDasharray));
    await scroll(.11); const first = await visibleLength();
    await scroll(.18); const second = await visibleLength();
    assert.ok(second - first > 15, 'Finger movement advances the oxygen trace');
    await page.waitForTimeout(400);
    assert.ok(Math.abs(await visibleLength() - second) < .1, 'Stopping the scroll holds the exact story state');
    await scroll(.11);
    assert.ok(Math.abs(await visibleLength() - first) < 1, 'Reverse scrolling reverses the trace');
    const nav = story.getByRole('navigation', { name: 'Bioreactor story stages' });
    for (const stage of ['Learn', 'Detect', 'Adapt']) {
      await nav.getByRole('link', { name: stage, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`#story-home-${stage.toLowerCase()}$`));
      await expect(nav.getByRole('link', { name: stage, exact: true })).toHaveAttribute('aria-current', 'step');
      await expect(page.locator(`#story-home-${stage.toLowerCase()}`)).toBeFocused();
    }
    await page.goBack();
    await expect(nav.getByRole('link', { name: 'Detect', exact: true })).toHaveAttribute('aria-current', 'step');
    await scroll(.88);
    await expect(nav.getByRole('link', { name: 'Learn', exact: true })).toHaveAttribute('aria-current', 'step');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(story).toHaveAttribute('data-enhanced', 'false');
    assert.ok(await story.locator('[data-draw]').evaluateAll(paths => paths.every(path => !path.style.strokeDasharray && !path.style.strokeDashoffset)), 'Preference changes restore original strokes');
    for (const stage of stages) await expect(page.locator(`#story-home-${stage.toLowerCase()}`)).toBeVisible();
    await expect(page.locator('#research-title')).toHaveCSS('opacity', '1');
    assert.equal(await page.locator('.motionLine').count(), 0, 'Reduced motion restores original heading markup');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(story).toHaveAttribute('data-enhanced', 'true');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.deepEqual(errors, []);
    await page.close();
  }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });
  await page.goto(base + '/#story-home-learn');
  await expect(page.locator('[data-motion-story]')).toHaveAttribute('data-active-stage', '2');
  await page.setViewportSize({ width: 390, height: 540 });
  await expect(page.locator('[data-motion-story]')).toHaveAttribute('data-enhanced', 'false');
  await page.getByRole('link', { name: 'Adapt', exact: true }).click();
  await expect(page.locator('#story-home-adapt')).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('[data-motion-story]')).toHaveAttribute('data-active-stage', '1');
  await page.close();
  const shared = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });
  await shared.goto(base + '/research/');
  await expect(shared.locator('h1 .motionLine').first()).toBeVisible();
  await expect(shared.locator('h1 .motionLine').first()).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  await shared.getByRole('button', { name: 'Menu', exact: true }).evaluate(button => button.click());
  await shared.waitForTimeout(80);
  const lastLink = shared.locator('#main-navigation .navCta');
  const opening = await lastLink.evaluate(e => getComputedStyle(e).transform);
  await shared.waitForTimeout(850);
  assert.notEqual(await lastLink.evaluate(e => getComputedStyle(e).transform), opening, 'Mobile menu links settle in sequence');
  await shared.keyboard.press('Escape');
  await expect(shared.getByRole('button', { name: 'Menu', exact: true })).toBeFocused();
  await shared.goto(base);
  await expect(shared.locator('h1 .motionLine').first()).toBeVisible();
  const phase = shared.locator('[data-current-phase]');
  const phaseBefore = await phase.evaluate(e => getComputedStyle(e).transform);
  await phase.scrollIntoViewIfNeeded();
  await shared.waitForTimeout(1000);
  assert.notEqual(await phase.evaluate(e => getComputedStyle(e).transform), phaseBefore, 'The current phase has its own entrance');
  const closing = shared.locator('[data-closing-content]');
  await closing.evaluate(e => scrollTo(0, scrollY + e.parentElement.getBoundingClientRect().top - innerHeight * .9));
  await shared.waitForTimeout(150);
  const closingBefore = await closing.evaluate(e => getComputedStyle(e).transform);
  await closing.evaluate(e => scrollTo(0, scrollY + e.parentElement.getBoundingClientRect().top - innerHeight * .3));
  await shared.waitForTimeout(150);
  assert.notEqual(await closing.evaluate(e => getComputedStyle(e).transform), closingBefore, 'The closing reveal tracks scrolling');
  await shared.close();
  const staticPage = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await staticPage.goto(base + '/#story-home-learn');
  for (const id of ['home-title', 'research-title', 'progress-title', 'home-founder', 'build-title']) await expect(staticPage.locator(`#${id}`)).toBeVisible();
  for (const stage of stages) await expect(staticPage.locator(`#story-home-${stage.toLowerCase()}`)).toBeVisible();
  console.log('Motion checks passed: sticky mobile/tablet/desktop scene, scroll-linked trace advance/hold/reverse, readable captions, stage links/history/focus, direct entry, resize, runtime reduced motion, canonical geometry, no-JS content, expanding entrance, moving experience record, shared heading masks, staggered menu, phase entrance and closing reveal.');
} finally { await browser.close(); }
