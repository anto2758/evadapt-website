import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4187';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const [width, height] of [[320, 667], [390, 844], [768, 900], [1440, 1000]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'no-preference' });
    await page.goto(base);
    await page.evaluate(() => document.fonts.ready);
    const story = page.locator('[data-motion-story]');
    await expect(story).toHaveAttribute('data-enhanced', 'true');
    const positions = [.22, .32, 1 / 3, .34, .35, .36, .55, .66, 2 / 3, .68, .69, .7, .88, .95];
    for (const progress of [...positions, ...positions.toReversed()]) {
      await story.evaluate((e, progress) => scrollTo({ top: scrollY + e.getBoundingClientRect().top + (e.offsetHeight - innerHeight) * progress, behavior: 'instant' }), progress);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const state = await story.evaluate(root => {
        const visible = e => getComputedStyle(e).visibility !== 'hidden' && Number(getComputedStyle(e).opacity) > .001;
        return {
          stage: root.dataset.activeStage,
          // The vessel stays registered while its operating state changes.
          frames: [...root.querySelectorAll('[data-story-frame]')].filter(visible).map(e => e.dataset.storyFrame),
          clearestFrame: [...root.querySelectorAll('[data-story-frame]')].sort((a, b) => getComputedStyle(b).opacity - getComputedStyle(a).opacity)[0].dataset.storyFrame,
          clearestCaption: [...root.querySelectorAll('article[data-stage]')].sort((a, b) => getComputedStyle(b).opacity - getComputedStyle(a).opacity)[0].dataset.stage,
          selected: [...root.querySelectorAll('nav a')].filter(e => getComputedStyle(e).borderBottomColor === 'rgb(238, 120, 60)').map(e => e.textContent),
        };
      });
      const name = ['Detect', 'Adapt', 'Learn'][Number(state.stage)];
      if (width > 900) {
        assert.deepEqual(state.frames, ['0','1','2'], 'The desktop panorama keeps all three vessels visible');
      } else {
        assert.deepEqual(state.frames, [state.stage], 'One operating state is visible at each scroll position');
        assert.equal(state.clearestFrame, state.stage, `Clearest frame matches stage at ${width}px, progress ${progress}`);
        assert.equal(state.clearestCaption, name, `Clearest caption matches frame at ${width}px, progress ${progress}`);
      }
      assert.deepEqual(state.selected, [name], `One selected stage at ${width}px`);
      if (width < 700) {
        await expect(story.locator('article[data-stage="' + name + '"]')).toBeInViewport({ ratio: 1 });
        await expect(story.locator('[data-story-viewport]')).toBeInViewport({ ratio: 1 });
      }
    }
    if (width < 700) {
      assert.ok((await story.locator('[data-story-viewport]').boundingBox()).height <= 390, 'Phone frame leaves room for the explanation');
      const record = await story.locator('[data-experience]').boundingBox();
      assert.ok(record.width >= 14 && record.height >= 20, 'The moving record remains legible on phones');
      await page.goto(base);
      const intro = page.getByText('We’re building fully autonomous AI that can respond to faults it has never encountered, learn from every batch, and adapt to the process it operates. Our goal: a plug-and-play system that brings this intelligence to any industry—without rebuilding it for every factory.', { exact: true });
      assert.ok((await intro.boundingBox()).y > (await page.locator('[data-opening-action]').boundingBox()).y, 'Founder action precedes the introduction on phones');
      assert.ok(await intro.evaluate(e => Boolean(e.compareDocumentPosition(document.querySelector('[data-opening-action]')) & Node.DOCUMENT_POSITION_PRECEDING)), 'Reading order matches the mobile layout');
    }
    await page.close();
  }
  console.log('Design review regressions passed: registered chapter boundaries forward/reverse, one selected stage, mobile composition and introduction order.');
} finally { await browser.close(); }
