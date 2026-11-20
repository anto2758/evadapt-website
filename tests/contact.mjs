import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
let browser;
before(async () => { browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome', headless: true }); });
after(async () => { await browser?.close(); });

async function openContact(options = {}) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  await page.goto(`${base}/build-with-us/`);
  await expect(page.getByRole('radio', { name: 'System', exact: true })).toBeEnabled();
  return { context, page };
}

// A missing subject or an accidental form would break the direct-email contract.
test('direct email links address the chosen audience without a website form', async () => {
  const { context, page } = await openContact();
  try {
    const general = page.locator('section[aria-labelledby="contact-heading"]').getByRole('link', { name: 'Email João', exact: true });
    const href = new URL(await general.getAttribute('href'));
    assert.equal(href.protocol, 'mailto:');
    assert.equal(href.pathname, 'joao@evadapt.eu');
    assert.equal(href.searchParams.get('subject'), 'Evadapt — let’s talk');
    for (const [id, subject] of [['cofounders', 'Evadapt — co-founder conversation'], ['incubators', 'Evadapt — investor or incubator conversation'], ['manufacturers', 'Evadapt — recurring batch problem']]) {
      const link = page.locator(`#${id} a[href^="mailto:"]`);
      const audienceHref = new URL(await link.getAttribute('href'));
      assert.equal(audienceHref.pathname, 'joao@evadapt.eu');
      assert.equal(audienceHref.searchParams.get('subject'), subject);
      await page.goto(`${base}/build-with-us/#${id}`);
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
    await expect(page.locator('main form, main input, main textarea')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'LinkedIn', exact: true })).toHaveAttribute('href', 'https://www.linkedin.com/in/jpgoncalves24/');
  } finally { await context.close(); }
});

// Exercise the actual clipboard in an isolated browser context, never an email client.
test('copy waits for an explicit action and copies only the visible email without submission or storage', async () => {
  const { context, page } = await openContact({ permissions: ['clipboard-read', 'clipboard-write'] });
  try {
    await page.evaluate(() => navigator.clipboard.writeText('unchanged before action'));
    await page.reload();
    const button = page.getByRole('button', { name: 'Copy address', exact: true });
    await expect(button).toBeEnabled();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'unchanged before action');
    const requests = [];
    page.on('request', request => {
      if (request.method() !== 'GET' || ['fetch', 'xhr', 'ping'].includes(request.resourceType())) requests.push(request.url());
    });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('status')).toHaveText('Email address copied.');
    await expect(page.getByRole('status')).toHaveAttribute('aria-live', 'polite');
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'joao@evadapt.eu');
    assert.deepEqual(requests, [], 'Copying must not submit data or call an endpoint');
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(key => key !== 'evadapt-theme')), []);
    assert.equal(await page.evaluate(() => sessionStorage.length), 0);
  } finally { await context.close(); }
});

for (const clipboardState of ['denied', 'unavailable']) {
  test(`${clipboardState} clipboard leaves a selectable address and an honest status`, async () => {
    const { context, page } = await openContact();
    try {
      await page.evaluate(state => {
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: state === 'unavailable' ? undefined : { writeText: async () => { throw new DOMException('Denied', 'NotAllowedError'); } } });
      }, clipboardState);
      await page.getByRole('button', { name: 'Copy address', exact: true }).click();
      await expect(page.getByRole('status')).toHaveText('Copy unavailable. Select the email address above.');
      const address = page.locator('main').getByText('joao@evadapt.eu', { exact: true });
      await expect(address).toBeVisible();
      assert.notEqual(await address.evaluate(element => getComputedStyle(element).userSelect), 'none');
      await address.evaluate(element => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      });
      assert.equal(await page.evaluate(() => window.getSelection().toString()), 'joao@evadapt.eu');
    } finally { await context.close(); }
  });
}

// Keep the address and fixed-dark panel usable on the narrowest supported layout.
test('contact remains readable and accessible in both themes at 320px', async () => {
  for (const colorScheme of ['light', 'dark']) {
    const { context, page } = await openContact({ colorScheme, viewport: { width: 320, height: 844 } });
    try {
      await page.evaluate(() => document.fonts.ready);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Contact overflow in ${colorScheme}`);
      await expect(page.locator('section[aria-labelledby="contact-heading"]').getByRole('link', { name: 'Email João', exact: true })).toBeVisible();
      const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      assert.deepEqual(audit.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })), []);
      await page.screenshot({ path: `/private/tmp/evadapt-contact-${colorScheme}-320.png`, fullPage: true });
    } finally { await context.close(); }
  }
});
