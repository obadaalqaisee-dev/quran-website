// Visit statistics run by default, without a notice; the privacy page says so and turns them off.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import { chromium, collectErrors, mockUpstream, startPagesServer } from './helpers.mjs';

let browser;
let site;
before(async () => { browser = await chromium.launch(); site = await startPagesServer(); });
after(async () => { await browser?.close(); await site?.close(); });

async function open(options = {}, init) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', reducedMotion: 'reduce', ...options });
  await mockUpstream(context, { consent: null });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const google = [];
  page.on('request', (r) => { if (/google/.test(new URL(r.url()).hostname)) google.push(r.url()); });
  const errors = collectErrors(page);
  await page.goto(site.url);
  await page.waitForSelector('html.js-ready');
  return { context, page, google, errors };
}
const reload = async (page) => { await page.reload(); await page.waitForSelector('html.js-ready'); };

test('the statistics run from the first visit; turning them off on the privacy page stops them and removes the cookies', async () => {
  const { context, page, google } = await open();
  assert.equal(await page.locator('#consentBanner').count(), 0);
  await page.waitForFunction(() => typeof window.gtag === 'function');
  await page.waitForTimeout(200);
  assert.equal(google.length, 1);
  await reload(page);
  assert.equal(google.length, 2, 'on the next visit too');
  await page.evaluate(() => { document.cookie = '_ga=GA1.1.1; path=/'; document.cookie = 'other=1; path=/'; window.location.hash = '#/privacy'; });
  await page.waitForSelector('#page-privacy:not([hidden])');
  await page.click('#privacyNo');
  assert.equal(await page.evaluate(() => document.cookie), 'other=1');
  assert.equal(await page.evaluate(() => window['ga-disable-G-PMNKGK1Y97']), true);
  await reload(page);
  assert.equal(google.length, 2, 'not loaded any more');
  await context.close();
});

test('the Global Privacy Control signal counts as a refusal', async () => {
  const { context, page, google } = await open({}, () => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }));
  assert.deepEqual(google, []);
  await context.close();
});

test('the privacy page is linked and translated', async () => {
  const { context, page } = await open();
  await page.click('footer a[href="#/privacy"]');
  await page.waitForSelector('#page-privacy:not([hidden])');
  await page.click('#toolsButton'); // the language is in the header's shared menu
  for (const [lang, text] of [['en', 'Privacy'], ['es', 'Privacidad'], ['fr', 'Confidentialité']]) {
    await page.selectOption('#langSelect', lang);
    assert.equal((await page.textContent('#page-privacy .page-title')).trim(), text);
    assert.doesNotMatch(await page.innerText('#page-privacy'), /[\u0621-\u064a]{3}/);
  }
  await context.close();
});
