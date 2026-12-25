// Visit statistics run only with the visitor's consent, which can be withdrawn on the privacy page.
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

test('nothing is asked of Google before consent; a refusal is remembered', async () => {
  const { context, page, google, errors } = await open();
  assert.ok(await page.isVisible('#consentBanner'));
  const clear = await page.evaluate(() => document.getElementById('consentBanner').getBoundingClientRect().bottom <= document.getElementById('miniPlayer').getBoundingClientRect().top);
  assert.ok(clear, 'the notice does not cover the player');
  await page.click('#consentNo');
  assert.ok(await page.isHidden('#consentBanner'));
  await reload(page);
  assert.ok(await page.isHidden('#consentBanner'));
  assert.deepEqual(google, []);
  assert.deepEqual(errors, []);
  await context.close();
});

test('consent starts the statistics; withdrawing it on the privacy page stops them and removes the cookies', async () => {
  const { context, page, google } = await open();
  await page.click('#consentYes');
  await page.waitForFunction(() => typeof window.gtag === 'function');
  await page.waitForTimeout(200);
  assert.equal(google.length, 1);
  await reload(page);
  assert.equal(google.length, 2, 'remembered on the next visit');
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
  assert.ok(await page.isHidden('#consentBanner'));
  assert.deepEqual(google, []);
  await context.close();
});

test('the privacy page is linked and translated', async () => {
  const { context, page } = await open();
  await page.click('#consentBanner a');
  await page.waitForSelector('#page-privacy:not([hidden])');
  for (const [lang, text] of [['en', 'Privacy'], ['es', 'Privacidad'], ['fr', 'Confidentialité']]) {
    await page.selectOption('#langSelect', lang);
    assert.equal((await page.textContent('#page-privacy .page-title')).trim(), text);
    assert.doesNotMatch(await page.innerText('#page-privacy'), /[\u0621-\u064a]{3}/);
  }
  await context.close();
});
