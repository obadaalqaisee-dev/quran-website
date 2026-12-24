// Prayer times in the browser: worldwide places, settings that reach the calculation, high latitudes, offline, errors.
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';

import { chromium, collectErrors, mockUpstream, startPagesServer } from './helpers.mjs';

let site;
let browser;
before(async () => { site = await startPagesServer(); browser = await chromium.launch(); });
after(async () => { await browser?.close(); await site?.close(); });

async function open({ hash = 'prayer', at = '2026-12-24T09:00:00Z', zone = 'Asia/Amman', width = 1366, lang = 'ar', storage = {}, service = 'mock', context: extra = {} } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 860 }, timezoneId: zone, serviceWorkers: 'block', ...extra });
  await mockUpstream(context);
  if (service === 'down') await context.route(/https:\/\/api\.aladhan\.com\/.*/, (r) => r.abort());
  await context.addInitScript((s) => { for (const [k, v] of Object.entries(s)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); }, { lang, ...storage });
  const page = await context.newPage();
  await page.clock.install({ time: new Date(at) });
  const errors = collectErrors(page);
  await page.goto(`${site.url}#/${hash}`);
  await page.waitForSelector('.prayer-card, #prayerGrid .error-state', { state: 'attached' });
  return { page, context, errors, close: () => context.close() };
}
const times = (page) => page.locator('.prayer-card p').allTextContents();
const place = (name, country, latitude, longitude, zone) => ({ prayerLocation: JSON.stringify({ mode: 'place', name, latin: name, country, latitude, longitude, zone }) });
const clock24 = (extra = {}) => ({ userSettings: JSON.stringify({ timeFormat: '24', ...extra }) });

describe('places', () => {
  for (const [width, lang, typed, shown] of [[1366, 'ar', 'أوسلو', /أوسلو/], [390, 'en', 'oslo', /Oslo/]]) {
    test(`a city found by search is used with its own time zone and remembered (${lang}, ${width}px)`, async () => {
      const s = await open({ width, lang, storage: clock24() });
      await s.page.click('#prayerPlaceChange');
      await s.page.fill('#prayerCitySearch', typed);
      await s.page.clock.runFor(400);
      await s.page.locator('.city-option').first().click();
      await s.page.click('#prayerPlaceForm button[type="submit"]');
      await s.page.waitForFunction((re) => new RegExp(re).test(document.getElementById('prayerPlaceName').textContent), shown.source);
      // Oslo, 24 December 2026, MWL (18°/17°), UTC+1 — not the device's UTC+3. Sun events checked against JPL DE421.
      const list = await times(s.page);
      assert.match(list[1], /^12:1[5-9]$/);
      assert.match(list[3], /^15:1\d$/);
      await s.page.click('.prayer-details summary');
      const details = await s.page.textContent('#prayerDetails');
      assert.match(details, /Europe\/Oslo \(UTC\+1\)/);
      const saved = await s.page.evaluate(() => JSON.parse(localStorage.getItem('prayerLocation')));
      assert.deepEqual([saved.mode, saved.country, saved.zone], ['place', 'NO', 'Europe/Oslo']);
      assert.ok(await s.page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
      await s.page.reload();
      await s.page.waitForSelector('.prayer-card');
      assert.deepEqual(await times(s.page), list);
      assert.deepEqual(s.errors, []);
      await s.close();
    });
  }

  test('coordinates far from the device: the zone and the country’s method come from the coordinates', async () => {
    const s = await open({ storage: { ...clock24(), prayerLocation: JSON.stringify({ mode: 'coords', latitude: -5.1477, longitude: 119.4327 }) } });
    await s.page.click('.prayer-details summary');
    const details = await s.page.textContent('#prayerDetails');
    assert.match(details, /Asia\/Makassar \(UTC\+8\)/); // Indonesia has three zones
    assert.match(details, /الشؤون الدينية الإندونيسية/);
    await s.close();
  });

  test('if the time zone of the coordinates cannot be found, an error is shown, not another place’s times', async () => {
    const context = await browser.newContext({ timezoneId: 'Asia/Amman', serviceWorkers: 'block' });
    await mockUpstream(context);
    await context.route(/tz-lookup\.js/, (r) => r.abort());
    await context.addInitScript(() => localStorage.setItem('prayerLocation', JSON.stringify({ mode: 'coords', latitude: 59.91, longitude: 10.75 })));
    const page = await context.newPage();
    await page.goto(`${site.url}#/prayer`);
    await page.waitForSelector('#prayerGrid .error-state');
    assert.equal(await page.locator('.prayer-card').count(), 0);
    assert.equal(await page.textContent('#prayerCountdown'), '--:--:--');
    await context.close();
  });

  test('a refused position is reported, and the place shown instead is named', async () => {
    const s = await open({ storage: { prayerLocation: '{"mode":"geo"}' } });
    assert.match(await s.page.textContent('#prayerWarning'), /تعذّر تحديد موقعك.*عمّان/);
    await s.close();
  });
});

describe('settings reach the calculation', () => {
  test('method, Asr school, adjustments, 24-hour clock: all applied, shown and kept', async () => {
    const s = await open({ hash: 'settings' });
    const minutes = async () => (await s.page.evaluate(async () => Object.values((await import('./assets/js/features/prayer.js'))._prayerState.days[1].timings))).map((x) => Number(x.slice(0, 2)) * 60 + Number(x.slice(3)));
    const start = await minutes();
    await s.page.selectOption('#setAsrSchool', '1');
    await s.page.waitForFunction(async () => (await import('./assets/js/features/prayer.js'))._prayerState.calc?.school === 1);
    const hanafi = await minutes();
    assert.ok(hanafi[3] - start[3] > 20);
    assert.deepEqual([hanafi[0], hanafi[5]], [start[0], start[5]]);
    await s.page.selectOption('#setPrayerMethod', '2');
    await s.page.waitForFunction(async () => (await import('./assets/js/features/prayer.js'))._prayerState.calc?.method === 2);
    assert.ok((await minutes())[0] - start[0] > 10, 'ISNA: 15° instead of 18°');
    await s.page.selectOption('#setTimeFormat', '24');
    await s.page.click('.settings-adjust summary');
    const before = await minutes();
    await s.page.fill('[data-adjust="Fajr"]', '4');
    await s.page.locator('[data-adjust="Fajr"]').blur();
    await s.page.waitForFunction((v) => import('./assets/js/features/prayer.js').then((m) => m._prayerState.days?.[1].timings.Fajr !== v), `${String(Math.floor(before[0] / 60)).padStart(2, '0')}:${String(before[0] % 60).padStart(2, '0')}`);
    assert.equal((await minutes())[0] - before[0], 4);
    await s.page.reload();
    await s.page.evaluate(() => { location.hash = '#/prayer'; });
    await s.page.waitForSelector('.prayer-card');
    for (const x of await times(s.page)) assert.match(x, /^\d\d:\d\d$/);
    await s.page.click('.prayer-details summary');
    const details = await s.page.textContent('#prayerDetails');
    assert.match(details, /ISNA/);
    assert.match(details, /اخترتها بنفسك/);
    assert.match(details, /الحنفي/);
    assert.match(details, /الفجر \+4/);
    assert.deepEqual(s.errors, []);
    await s.close();
  });
});

describe('high latitudes, midnight and offline', () => {
  test('Oslo in June: the rule is announced, can be changed, and Isha after midnight is the next prayer', async () => {
    // 23:30 on 21 June in Oslo: Isha by the angle rule is after midnight; the old countdown skipped it.
    const s = await open({ at: '2026-06-21T21:30:00Z', zone: 'Europe/Oslo', storage: clock24({ highLatitude: 'middle' }) });
    assert.match(await s.page.textContent('#prayerWarning'), /منتصف الليل/);
    assert.equal(await s.page.textContent('#nextPrayerName'), 'العشاء');
    assert.match(await s.page.textContent('#nextPrayerTime'), /^01:\d\d$/);
    assert.match(await s.page.textContent('#prayerCountdown'), /^01:\d\d:\d\d$/);
    // After midnight, before that Isha: still Isha, on a new civil day.
    await s.page.clock.setFixedTime(new Date('2026-06-21T22:30:00Z'));
    await s.page.reload();
    await s.page.waitForSelector('.prayer-card');
    assert.equal(await s.page.textContent('#nextPrayerName'), 'العشاء');
    await s.close();
  });

  test('polar night in Tromsø: complete times, clearly marked as estimated', async () => {
    const s = await open({ zone: 'Europe/Oslo', storage: place('Tromsø', 'NO', 69.6492, 18.9553, 'Europe/Oslo') });
    assert.equal((await times(s.page)).length, 5);
    assert.doesNotMatch(await s.page.textContent('#prayerGrid'), /NaN|--|null/);
    assert.match(await s.page.textContent('#prayerWarning'), /45°/);
    await s.close();
  });

  test('after Isha the countdown runs to tomorrow’s own Fajr', async () => {
    const s = await open({ at: '2026-11-19T20:00:00Z', storage: clock24() }); // 23:00 in Amman
    const [shown, tomorrow] = await s.page.evaluate(async () => [document.getElementById('nextPrayerTime').textContent, (await import('./assets/js/features/prayer.js'))._prayerState.days[2].timings.Fajr]);
    assert.equal(shown, tomorrow);
    await s.close();
  });

  test('service unreachable: the same calculated times, the same method, and a note', async () => {
    const online = await open({ storage: clock24() });
    const expected = await times(online.page);
    await online.close();
    const s = await open({ storage: clock24(), service: 'down' });
    assert.deepEqual(await times(s.page), expected);
    await s.page.waitForFunction(() => /تقريبية/.test(document.getElementById('prayerWarning').textContent));
    assert.match(await s.page.textContent('#prayerMethodInfo'), /الأردن/);
    await s.close();
  });

  test('the home page and the prayer page show the same times and the same next prayer', async () => {
    const s = await open({ hash: '', zone: 'Asia/Karachi' });
    await s.page.waitForSelector('.home-prayer-item');
    assert.deepEqual(await s.page.locator('.home-prayer-item strong').allTextContents(), await times(s.page));
    assert.equal(await s.page.locator('.home-prayer-item.is-next span').textContent(), await s.page.locator('.prayer-card.next h3').textContent());
    await s.close();
  });
});
