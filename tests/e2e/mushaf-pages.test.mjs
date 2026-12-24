// The reader shows the Quran in the pages of the Madinah Mushaf.
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';

import { AYAHS, chromium, collectErrors, mockUpstream, startPagesServer } from './helpers.mjs';

let site;
let browser;
before(async () => { site = await startPagesServer(); browser = await chromium.launch(); });
after(async () => { await browser?.close(); await site?.close(); });

async function open(surah, { width = 1366, lang = 'ar', touch = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 860 }, hasTouch: touch, serviceWorkers: 'block' });
  await mockUpstream(context);
  await context.addInitScript((l) => { if (!localStorage.getItem('lang')) localStorage.setItem('lang', l); }, lang);
  const page = await context.newPage();
  const errors = collectErrors(page);
  await page.goto(`${site.url}#/quran/${surah}`);
  await page.waitForSelector('#ayah-0', { state: 'attached' });
  return { page, errors, close: () => context.close() };
}
const number = (page) => page.textContent('#pageNumber');
const shown = (page) => page.locator('#readingText .ayah-span:visible').evaluateAll((all) => all.map((e) => Number(e.dataset.index) + 1));

describe('Mushaf pages', () => {
  test('al-Baqarah opens on page 2 with ayahs 1–5; the whole surah is in the document, once and in order', async () => {
    const s = await open(2);
    assert.equal(await number(s.page), '2');
    assert.deepEqual(await shown(s.page), [1, 2, 3, 4, 5]);
    const all = await s.page.locator('#readingText .ayah-span').evaluateAll((e) => e.map((x) => Number(x.dataset.index)));
    assert.deepEqual(all, Array.from({ length: 286 }, (_, i) => i));
    assert.equal(await s.page.locator('.mushaf-page').count(), 48); // pages 2–49
    await s.close();
  });

  test('next, previous, arrow keys (left = next, as in print) and moving into the next and previous surah', async () => {
    const s = await open(2, { lang: 'en' });
    await s.page.click('#pageNext');
    assert.equal(await number(s.page), '3');
    assert.ok(await s.page.isHidden('#readingBasmala'), 'the basmala belongs to the first page only');
    await s.page.keyboard.press('ArrowLeft');
    assert.equal(await number(s.page), '4');
    await s.page.keyboard.press('ArrowRight');
    await s.page.click('#pagePrev');
    assert.equal(await number(s.page), '2');
    assert.ok(await s.page.isVisible('#readingBasmala'));
    await s.page.click('#pagePrev'); // al-Fatihah
    await s.page.waitForFunction(() => document.getElementById('pageNumber').textContent === '1');
    assert.ok(await s.page.isDisabled('#pagePrev'));
    await s.page.click('#pageNext');
    await s.page.waitForFunction(() => document.getElementById('pageNumber').textContent === '2');
    assert.deepEqual(s.errors, []);
    await s.close();
  });

  test('page 604 is complete: al-Ikhlas, al-Falaq and an-Nas, letter for letter', async () => {
    const s = await open(113);
    await s.page.waitForFunction(() => document.querySelectorAll('.page-ayah').length === 10); // 4 + 6, besides the 5 of al-Falaq
    assert.equal(await number(s.page), '604');
    assert.ok(await s.page.isDisabled('#pageNext'));
    const text = async (sel) => (await s.page.locator(sel).allTextContents()).map((x) => x.replace(/\s*﴿\d+﴾.*$/, '').trim());
    const source = (n) => AYAHS.filter((a) => a.surah === n).map((a) => a.text);
    const expected = [112, 114].flatMap(source);
    const got = await text('.page-ayah');
    got.forEach((x, i) => assert.ok(expected[i].endsWith(x) && x.length > 3, `${i}: ${x}`));
    assert.equal(await s.page.locator('#mushafSheet .basmala:visible').count(), 3);
    await s.page.locator('.page-ayah[data-surah="114"]').first().click();
    await s.page.waitForFunction(() => /114$/.test(document.getElementById('readingLabel').textContent.trim()));
    await s.close();
  });

  test('the page turns with the recitation, by swipe, and the continuous view is still there and remembered', async () => {
    const s = await open(2, { width: 390, touch: true });
    await s.page.evaluate(async () => (await import('./assets/js/features/reader.js')).playAyah(5, { audio: false })); // 2:6 is on page 3
    assert.equal(await number(s.page), '3');
    await s.page.evaluate(() => {
      const el = document.getElementById('mushafSheet');
      const at = (x) => [new Touch({ identifier: 1, target: el, clientX: x, clientY: 300 })];
      el.dispatchEvent(new TouchEvent('touchstart', { touches: at(80), changedTouches: at(80) }));
      el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: at(260) }));
    });
    assert.equal(await number(s.page), '4');
    assert.ok(await s.page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
    await s.page.uncheck('#readerPagesCheck');
    assert.equal((await shown(s.page)).length, 286);
    assert.ok(await s.page.isHidden('#pageNav'));
    await s.page.reload();
    await s.page.waitForSelector('#ayah-285');
    await s.page.check('#readerPagesCheck');
    assert.ok((await shown(s.page)).length < 20);
    await s.close();
  });
});
