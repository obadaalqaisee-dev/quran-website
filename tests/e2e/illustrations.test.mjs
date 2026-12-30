// The illustrated wudu and prayer steps, the icon system and the layout fixes, in a real browser.
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';

import { chromium, collectErrors, mockUpstream, startPagesServer } from './helpers.mjs';

let site;
let browser;
before(async () => { site = await startPagesServer(); browser = await chromium.launch(); });
after(async () => { await browser?.close(); await site?.close(); });

async function open(hash, { lang = 'ar', width = 1366, theme = 'light', storage = {} } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 860 }, timezoneId: 'Asia/Amman', serviceWorkers: 'block' });
  await mockUpstream(context);
  await context.addInitScript((s) => { for (const [k, v] of Object.entries(s)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); }, { lang, theme, ...storage });
  const page = await context.newPage();
  const errors = collectErrors(page);
  await page.goto(`${site.url}#/${hash}`);
  await page.waitForSelector('html.js-ready');
  return { page, errors, close: () => context.close() };
}
const loaded = (page, selector) => page.waitForFunction((s) => { const i = document.querySelector(s); return i?.complete && i.naturalWidth > 0; }, selector);

describe('illustrated steps', () => {
  for (const [lang, width, first, last] of [['ar', 1366, /النية والتسمية/, /الذكر بعد الوضوء/], ['en', 390, /Intention/, /The words after wudu/], ['es', 768, /La intención/, /Las palabras tras el wudu/], ['fr', 1920, /L’intention/, /Les paroles après/]]) {
    test(`wudu: twelve steps by button, in ${lang} at ${width}px, without overflow`, async () => {
      const s = await open('learn-prayer', { lang, width });
      const root = s.page.locator('#wuduTutorial');
      await root.scrollIntoViewIfNeeded();
      assert.match(await root.locator('.stepper-title').textContent(), first);
      const seen = new Set();
      for (let i = 0; i < 12; i += 1) {
        await loaded(s.page, '#wuduTutorial .stepper-figure img');
        seen.add(await root.locator('.stepper-figure img').getAttribute('src'));
        assert.ok((await root.locator('.stepper-legend li').count()) >= 1);
        assert.ok((await root.locator('.stepper-figure img').getAttribute('alt')).length > 10);
        if (i < 11) await root.locator('.stepper-nav .btn-primary').click();
      }
      assert.equal(seen.size, 12);
      assert.match(await root.locator('.stepper-title').textContent(), last);
      assert.ok(await root.locator('.stepper-nav .btn-primary').isDisabled());
      assert.ok(await s.page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
      assert.deepEqual(s.errors, []);
      await s.close();
    });
  }

  test('keyboard arrows follow the reading direction; numbered buttons jump to a step', async () => {
    const s = await open('learn-prayer');
    const root = s.page.locator('#wuduTutorial');
    await root.locator('.stepper-dot').nth(7).click();
    assert.match(await root.locator('.stepper-title').textContent(), /8\. مسح الرأس/);
    await s.page.keyboard.press('ArrowLeft'); // RTL: left is forward
    assert.match(await root.locator('.stepper-title').textContent(), /9\. مسح الأذنين/);
    assert.equal(await root.locator('.stepper-dot[aria-current="step"]').textContent(), '9');
    await s.close();
  });

  test('the drawing follows the theme', async () => {
    const s = await open('learn-prayer');
    const src = () => s.page.locator('#postureTutorial .stepper-figure img').getAttribute('src');
    assert.equal(await src(), 'assets/img/prayer/qiyam.svg');
    await s.page.click('#toolsButton');
    await s.page.click('#themeToggle');
    assert.equal(await src(), 'assets/img/prayer/qiyam.svg#dark');
    await s.page.locator('#postureTutorial .stepper-figure img').scrollIntoViewIfNeeded();
    await loaded(s.page, '#postureTutorial .stepper-figure img');
    await s.page.locator('#postureTutorial .stepper-nav .btn-primary').click();
    assert.equal(await src(), 'assets/img/prayer/takbir.svg#dark');
    await s.close();
  });

  test('every step at a glance: twelve wudu pictures and one rak‘ah in order; a picture opens its step', async () => {
    const s = await open('learn-prayer');
    assert.equal(await s.page.locator('#wuduTutorial .overview-card').count(), 12);
    await s.page.locator('#wuduTutorial .overview-card').nth(4).click();
    assert.match(await s.page.locator('#wuduTutorial .stepper-title').textContent(), /5\. غسل الوجه/);
    const srcs = await s.page.locator('#postureTutorial .overview-card img').evaluateAll((all) => all.map((i) => i.dataset.art.replace(/.*\/|\.svg/g, '')));
    assert.deepEqual(srcs, ['takbir', 'qabd', 'ruku', 'itidal', 'sujud', 'jalsa', 'sujud', 'tashahhud', 'tawarruk', 'tasleem']);
    await s.close();
  });

  test('#/wudu opens the lesson with the illustrated steps, and closing it leaves no errors', async () => {
    const s = await open('wudu');
    await loaded(s.page, '#lessonBody .stepper-figure img');
    assert.equal(await s.page.locator('#lessonBody .stepper-dot').count(), 12);
    assert.deepEqual(s.errors, []);
    await s.close();
  });
});

describe('icons and layout', () => {
  test('no page shows a bare emoji; the original text is still in textContent', async () => {
    const s = await open('');
    for (const page of ['', 'quran', 'audio', 'memorize', 'learn-prayer', 'academy', 'adhkar', 'prayer', 'progress', 'notes', 'profile', 'settings', 'journey', 'assistant', 'favorites']) {
      await s.page.evaluate((p) => { location.hash = `#/${p}`; }, page);
      await s.page.waitForTimeout(150);
      const bare = await s.page.evaluate(() => {
        const out = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const n = walker.currentNode;
          if (/\p{Emoji_Presentation}/u.test(n.data) && !n.parentElement.closest('.emo, script, style, option')) out.push(n.data.trim().slice(0, 60));
        }
        return out;
      });
      assert.deepEqual(bare, [], `#/${page}`);
    }
    assert.equal(await s.page.locator('#tab_tasbeeh').textContent(), '📿 المسبحة');
    assert.equal(await s.page.locator('#tab_tasbeeh .emo').getAttribute('aria-hidden'), 'true');
    assert.deepEqual(s.errors, []);
    await s.close();
  });

  for (const width of [390, 1366]) {
    test(`the first cards of the Mushaf page are not hidden behind the header (${width}px)`, async () => {
      const s = await open('quran', { width });
      const [card, header] = await Promise.all([s.page.locator('.stat-card').first().boundingBox(), s.page.locator('.site-header').boundingBox()]);
      assert.ok(card.y >= header.y + header.height, `${card.y} ≥ ${header.y + header.height}`);
      await s.close();
    });
  }

  test('surah names are shown whole, and the language menu follows a change made elsewhere', async () => {
    const s = await open('quran');
    const cut = await s.page.$$eval('#surahGrid h3', (all) => all.filter((e) => e.scrollWidth > e.clientWidth + 1).length);
    assert.equal(cut, 0);
    await s.page.evaluate(async () => (await import('./assets/js/core/i18n.js')).setLanguage('fr'));
    assert.equal(await s.page.locator('#langSelect').inputValue(), 'fr');
    await s.close();
  });

  test('a removed calculation method stored earlier falls back to the automatic one', async () => {
    const s = await open('prayer', { storage: { userSettings: JSON.stringify({ prayerMethod: 7, dailyGoal: 25 }) } });
    await s.page.waitForFunction(() => /الأردن/.test(document.getElementById('prayerMethodInfo').textContent));
    await s.page.evaluate(() => { location.hash = '#/settings'; });
    assert.equal(await s.page.locator('#setPrayerMethod').inputValue(), 'auto');
    assert.equal(await s.page.locator('#setPrayerMethod option[value="0"], #setPrayerMethod option[value="7"]').count(), 0);
    assert.equal(await s.page.evaluate(() => JSON.parse(localStorage.getItem('userSettings')).dailyGoal), 25);
    await s.close();
  });
});
