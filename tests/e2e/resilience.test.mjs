// When the connection drops, and what is fetched before it is needed.
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';

import { chromium, mockUpstream, startPagesServer } from './helpers.mjs';

let browser;
let site;
before(async () => { browser = await chromium.launch(); site = await startPagesServer(); });
after(async () => { await browser?.close(); await site?.close(); });

async function open(options = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Amman', serviceWorkers: 'block', ...options });
  await mockUpstream(context);
  const page = await context.newPage();
  const requests = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.goto(site.url);
  await page.waitForSelector('html.js-ready');
  return { context, page, requests };
}
const read = (page, surah, index, options = {}) => page.evaluate(async ([s, i, o]) => {
  window.location.hash = '#/read';
  await (await import('./assets/js/features/reader.js')).readSurah(s, i, o);
}, [surah, index, options]);

describe('connection problems', () => {
  test('an ayah whose audio cannot be loaded says so, and can be tried again', async () => {
    const { context, page } = await open();
    const block = (route) => route.abort();
    await context.route('**/cdn.islamic.network/**', block);
    await read(page, 112, 1);
    await page.waitForSelector('#ayahAudioError:not([hidden])');
    assert.match(await page.textContent('#ayahAudioError'), /تعذّر تشغيل صوت الآية/);
    await context.unroute('**/cdn.islamic.network/**', block);
    await page.click('#ayahAudioRetry');
    await page.waitForSelector('#ayahAudioError', { state: 'hidden' });
    await context.close();
  });

  test('a surah that stops while playing says so, and «try again» plays it', async () => {
    const { context, page } = await open();
    await page.click('#miniPlay');
    await page.waitForFunction(() => /^▶/.test(document.getElementById('playerSubtitle').textContent));
    await page.evaluate(() => document.getElementById('audioPlayer').dispatchEvent(new Event('error')));
    await page.waitForSelector('#gpRetry:not([hidden])');
    assert.match(await page.textContent('#gpStatus'), /انقطع الصوت/);
    await page.click('#gpRetry');
    await page.waitForFunction(() => /^▶/.test(document.getElementById('playerSubtitle').textContent) && document.getElementById('gpRetry').hidden);
    await context.close();
  });
});

test('an ayah taller than the screen counts as read when its end was on screen', async () => {
  const { context, page } = await open({ viewport: { width: 360, height: 640 } });
  await read(page, 2, 281, { play: false });
  await page.waitForSelector('#ayah-281');
  const info = await page.evaluate(() => { const e = document.getElementById('ayah-281'); return { id: Number(e.dataset.id), tall: e.getBoundingClientRect().height * 0.6 > window.innerHeight }; });
  assert.ok(info.tall);
  const logged = () => page.evaluate((id) => Object.values(JSON.parse(localStorage.getItem('readingLog') || '{}')).flat().includes(id), info.id);
  await page.evaluate(() => document.getElementById('ayah-281').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.waitForTimeout(1800);
  assert.equal(await logged(), false, 'its beginning alone is not enough');
  await page.evaluate(() => document.querySelector('#ayah-281 .ayah-number').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForFunction((id) => Object.values(JSON.parse(localStorage.getItem('readingLog') || '{}')).flat().includes(id), info.id);
  await context.close();
});

test('the home page does not fetch what only other pages need', async () => {
  const { context, page, requests } = await open();
  await page.waitForTimeout(500);
  const loaded = (part) => requests.filter((u) => u.includes(part));
  assert.deepEqual(['assistant-kb', 'islamic-kb', 'lesson-i18n', 'prayer-quiz', 'icon-512', 'tour/poster.webp'].filter((p) => loaded(p).length), []);
  assert.ok(new Set(loaded('/video/reels/')).size <= 8, 'only the first pictures of the strip');
  // The rest arrives when it is reached.
  await page.evaluate(() => { const strip = document.getElementById('homeReels'); strip.scrollIntoView({ block: 'center' }); strip.scrollLeft = -strip.scrollWidth; });
  await page.waitForFunction(() => { const img = document.querySelector('#homeReels li:last-child img'); return img.complete && img.naturalWidth > 0; });
  await page.evaluate(() => { window.location.hash = '#/tour'; });
  await page.waitForFunction(() => /poster\.webp/.test(document.getElementById('tourVideo').poster));
  await page.evaluate(() => { window.location.hash = '#/assistant'; });
  await page.waitForSelector('#assistantSuggestions .chip-btn');
  assert.ok(loaded('assistant-kb').length);
  await page.click('#toolsButton');
  await page.selectOption('#langSelect', 'en');
  await page.waitForFunction(() => performance.getEntriesByType('resource').some((r) => r.name.includes('lesson-i18n')));
  await context.close();
});
