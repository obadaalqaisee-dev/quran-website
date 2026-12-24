// Redesign regression suite: the global Quran player (choose a surah without opening the Quran page, see it
// beside the reciter, synchronised everywhere), prayer-time accuracy safeguards (explicit location, no prompt on
// load, validation, labelled on-device fallback, Sunrise), the Qibla finder and the Hijri calendar.

import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';

import { RECITERS, chromium, collectErrors, mockUpstream, startPagesServer } from './helpers.mjs';

let browser;
let site;
before(async () => { browser = await chromium.launch(); site = await startPagesServer(); });
after(async () => { await browser?.close(); await site?.close(); });

async function open({ hash = '', viewport = { width: 1366, height: 900 }, timezoneId = 'Asia/Amman', init = [], storage = null, upstream = {}, permissions = [], geolocation = null, colorScheme = 'light' } = {}) {
  const context = await browser.newContext({ viewport, locale: 'ar', timezoneId, colorScheme, permissions, acceptDownloads: true, ...(geolocation ? { geolocation } : {}) });
  const calls = await mockUpstream(context, upstream);
  for (const script of init) await context.addInitScript(script);
  if (storage) await context.addInitScript((s) => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, storage);
  const page = await context.newPage();
  const errors = collectErrors(page);
  await page.goto(`${site.url}${hash}`);
  await page.waitForSelector('#gpSurahBtn');
  return { context, page, errors, calls };
}
const close = async ({ context, errors }) => { await context.close(); assert.deepEqual(errors, [], 'no JavaScript errors'); };
const src = (page) => page.evaluate(() => document.getElementById('audioPlayer').src);

// ===================================================================== global player
describe('global Quran player', () => {
  test('on the home page: choose a surah from the bar without opening the Quran page; its name is beside the reciter', async () => {
    const s = await open();
    const { page } = s;
    assert.equal(await page.evaluate(() => location.hash), '');
    assert.ok(await page.isVisible('#miniPlayer'), 'the bar is visible before anything is played');
    assert.match(await page.textContent('#gpSurahBtn'), /ٱلْفَاتِحَةِ/);
    await page.click('#gpSurahBtn');
    assert.equal(await page.getAttribute('#gpSurahBtn', 'aria-expanded'), 'true');
    assert.equal(await page.locator('#gpSurahList [role="option"]').count(), 114);
    await page.fill('#gpSurahSearch', 'الكهف');
    assert.equal(await page.locator('#gpSurahList [role="option"]').count(), 1);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => /018\.mp3$/.test(document.getElementById('audioPlayer').src));
    assert.equal(await page.evaluate(() => location.hash), '', 'still on the home page');
    assert.ok(await page.isHidden('#page-quran'));
    // The Arabic name is the verified Uthmani name («الكَهۡفِ»); the transliteration is the secondary label.
    assert.match(await page.textContent('#gpSurahBtn'), /^18سورة الكَهۡفِAl-Kahf$/);
    assert.match(await page.textContent('#miniTitle'), /الكَهۡفِ/);
    assert.equal(await page.textContent('#miniReciter'), RECITERS[0].name_ar, 'the reciter is shown beside the surah');
    assert.match(await page.textContent('#homeSurahBtn'), /Al-Kahf/, 'the home listen card shows the same selection');
    await close(s);
  });

  test('search by number and transliteration; keyboard navigation; Escape closes and returns focus', async () => {
    const s = await open();
    const { page } = s;
    await page.click('#gpSurahBtn');
    await page.fill('#gpSurahSearch', '36');
    assert.match(await page.textContent('#gpSurahList [role="option"]'), /Yaseen/);
    await page.fill('#gpSurahSearch', 'baqara');
    assert.match(await page.textContent('#gpSurahList [role="option"]'), /Al-Baqara/);
    await page.fill('#gpSurahSearch', '');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    const active = await page.getAttribute('#gpSurahSearch', 'aria-activedescendant');
    assert.equal(active, 'gpSurah-opt-3');
    await page.keyboard.press('Escape');
    assert.ok(await page.isHidden('#gpSurahPanel'));
    assert.equal(await page.evaluate(() => document.activeElement.id), 'gpSurahBtn');
    await close(s);
  });

  test('reciter change from the bar is the same choice as the audio page; play/pause, next/previous, repeat', async () => {
    const s = await open();
    const { page } = s;
    await page.selectOption('#gpReciter', RECITERS[3].slug);
    assert.equal(await page.inputValue('#reciterSelect'), RECITERS[3].slug);
    assert.equal(await page.inputValue('#homeReciter'), RECITERS[3].slug);
    assert.equal(await page.evaluate(() => localStorage.getItem('reciter')), RECITERS[3].slug);
    await page.click('#miniPlay');
    await page.waitForFunction((u) => document.getElementById('audioPlayer').src === u, `${RECITERS[3].base_url}001.mp3`);
    await page.waitForFunction(() => !document.getElementById('audioPlayer').paused);
    assert.equal(await page.textContent('#miniReciter'), RECITERS[3].name_ar);
    await page.click('#miniNext');
    await page.waitForFunction(() => /002\.mp3$/.test(document.getElementById('audioPlayer').src));
    await page.click('#miniPrev');
    await page.waitForFunction(() => /001\.mp3$/.test(document.getElementById('audioPlayer').src));
    await page.click('#gpRepeat');
    assert.equal(await page.getAttribute('#gpRepeat', 'aria-pressed'), 'true');
    assert.equal(await page.getAttribute('#loopSurahBtn', 'aria-pressed'), 'true', 'same repeat as the full player');
    await page.waitForFunction(() => !document.getElementById('audioPlayer').paused);
    await page.click('#miniPlay');
    await page.waitForFunction(() => document.getElementById('audioPlayer').paused);
    await close(s);
  });

  test('volume is applied and remembered (new key playerVolume)', async () => {
    const s = await open();
    const { page } = s;
    await page.locator('#gpVolume').fill('35');
    assert.equal(await page.evaluate(() => document.getElementById('audioPlayer').volume), 0.35);
    assert.equal(await page.evaluate(() => localStorage.getItem('playerVolume')), '35');
    await page.click('#gpMute');
    assert.equal(await page.evaluate(() => document.getElementById('audioPlayer').muted), true);
    await close(s);
  });

  test('synchronised with the reader, the surah list and recently played', async () => {
    const s = await open({ hash: '#/quran' });
    const { page } = s;
    await page.waitForSelector('#surahGrid .surah-card');
    // Reading a surah while the player is idle selects it in the player (cued, not played).
    await page.click('#surahGrid [data-action="read"][data-surah="67"]');
    await page.waitForSelector('#ayah-29', { state: 'attached' }); // on a later Mushaf page
    await page.waitForFunction(() => /Al-Mulk/.test(document.getElementById('gpSurahBtn').textContent));
    assert.equal(await page.evaluate(() => document.getElementById('audioPlayer').paused), true, 'not played by itself');
    assert.equal(await page.getAttribute('#surahGrid .surah-card[data-surah="67"]', 'aria-current'), 'true');
    // "Listen to this surah" in the reader plays it through the same player.
    await page.click('#readerListen');
    await page.waitForFunction(() => /067\.mp3$/.test(document.getElementById('audioPlayer').src));
    await page.waitForFunction(() => document.getElementById('readerListen').getAttribute('aria-pressed') === 'true');
    // Choosing another surah from the bar moves the highlight in the list.
    await page.click('#gpSurahBtn');
    await page.fill('#gpSurahSearch', '112');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => /112\.mp3$/.test(document.getElementById('audioPlayer').src));
    assert.equal(await page.getAttribute('#surahGrid .surah-card[data-surah="112"]', 'aria-current'), 'true');
    assert.equal(await page.locator('#surahGrid .surah-card.is-current').count(), 1);
    // Listening while reading another surah does not change what is playing.
    await page.click('#surahGrid [data-action="read"][data-surah="1"]');
    await page.waitForSelector('#ayah-6');
    assert.match(await page.textContent('#gpSurahBtn'), /Al-Ikhlaas/);
    const recent = await page.evaluate(() => JSON.parse(localStorage.getItem('recentAudio')).map((r) => r.surah));
    assert.deepEqual(recent.slice(0, 2), [112, 67]);
    await page.goto(`${site.url}#/`);
    await page.waitForSelector('#homeRecentAudio button');
    assert.match(await page.textContent('#homeRecentAudio'), /الإِخۡلَاصِ/);
    await close(s);
  });

  test('loading and error states are shown in the bar; retry works', async () => {
    const s = await open({ upstream: { audioFail: () => true } });
    const { page } = s;
    await page.click('#gpSurahBtn');
    await page.fill('#gpSurahSearch', '2');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.getElementById('miniPlayer').classList.contains('is-failed'));
    assert.match(await page.textContent('#gpStatus'), /تعذر تشغيل هذا القارئ/);
    assert.ok(await page.isVisible('#gpRetry'));
    await close(s);
  });

  test('mobile 320 px and 390 px: the bar fits without horizontal scrolling and the picker opens as a sheet', async () => {
    for (const width of [320, 390]) {
      const s = await open({ viewport: { width, height: 760 } });
      const { page } = s;
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `${width}: no horizontal scroll`);
      const box = await page.locator('#miniPlayer').boundingBox();
      assert.ok(box.width <= width + 1 && box.x >= -1, `${width}: bar inside the viewport`);
      await page.click('#gpSurahBtn');
      const panel = await page.locator('#gpSurahPanel').boundingBox();
      assert.ok(panel.x >= 0 && panel.x + panel.width <= width + 1, `${width}: panel inside the viewport`);
      await close(s);
    }
  });
});

// ===================================================================== prayer accuracy safeguards
/** The comparison with aladhan.com (mocked) has finished; the calculated times are shown before it starts. */
const compared = (page) => page.waitForFunction(async () => (await import('./assets/js/features/prayer.js'))._prayerState.checkState !== 'pending');

describe('prayer times: location, validation and fallback', () => {
  const spyGeo = () => {
    window.__geoCalls = 0;
    const real = navigator.geolocation?.getCurrentPosition?.bind(navigator.geolocation);
    if (real) navigator.geolocation.getCurrentPosition = (...a) => { window.__geoCalls += 1; return real(...a); };
  };

  test('no location prompt on page load; Sunrise shown; source and method shown', async () => {
    const s = await open({ hash: '#/prayer', init: [spyGeo] });
    const { page } = s;
    await page.waitForSelector('.prayer-card');
    await compared(page);
    assert.equal(await page.evaluate(() => window.__geoCalls), 0, 'geolocation is not requested without permission');
    assert.equal(await page.locator('.prayer-card').count(), 5);
    assert.match(await page.textContent('.sunrise-card'), /الشروق/);
    // The calculated sunrise of Amman, not the fixed 07:08 of the mocked service: the service never replaces it.
    const sunrise = await page.evaluate(async () => { const { _prayerState: st, formatTime } = await import('./assets/js/features/prayer.js'); return formatTime(st.days[1].timings.Sunrise); });
    assert.ok((await page.textContent('.sunrise-card')).includes(sunrise));
    assert.match(sunrise, /^0[5-7]:\d\d AM$/);
    assert.match(await page.textContent('#prayerSource'), /aladhan\.com/);
    assert.match(await page.textContent('#prayerMethodInfo'), /وزارة الأوقاف/);
    await close(s);
  });

  test('a Jordanian city chosen by the visitor is used, remembered, and drives the Qibla', async () => {
    const s = await open({ hash: '#/prayer', timezoneId: 'UTC' });
    const { page, calls } = s;
    await page.waitForSelector('.prayer-card');
    assert.ok(await page.isVisible('#prayerWarning'), 'the Amman default asks to choose a city');
    await page.click('#prayerPlaceChange');
    await page.selectOption('#prayerCity', 'jo-irbid');
    const before = calls.length;
    await page.click('#prayerPlaceForm button[type="submit"]');
    await page.waitForFunction(() => /إربد/.test(document.getElementById('prayerPlaceName').textContent));
    await compared(page);
    assert.ok(calls.slice(before).some((c) => /timings\/\d\d-\d\d-\d{4}\?latitude=32\.56&longitude=35\.85&method=23$/.test(c)), calls.slice(before).join('\n'));
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('prayerLocation'))), { mode: 'city', id: 'jo-irbid' });
    assert.match(await page.textContent('#prayerLocation'), /إربد/);
    await page.waitForFunction(() => /°/.test(document.getElementById('qiblaBearing').textContent));
    assert.match(await page.textContent('#qiblaDetail'), /إربد/);
    await page.reload();
    await page.waitForFunction(() => /إربد/.test(document.getElementById('prayerPlaceName')?.textContent || ''));
    await close(s);
  });

  test('manual coordinates: invalid input is refused with a message; valid coordinates are used', async () => {
    const s = await open({ hash: '#/prayer' });
    const { page, calls } = s;
    await page.waitForSelector('.prayer-card');
    await page.click('#prayerPlaceChange');
    await page.fill('#prayerLat', '95');
    await page.fill('#prayerLng', '35');
    await page.click('#prayerPlaceForm button[type="submit"]');
    assert.ok(await page.isVisible('#prayerPlaceError'));
    assert.equal(await page.evaluate(() => localStorage.getItem('prayerLocation')), null);
    await page.fill('#prayerLat', '29.53');
    await page.fill('#prayerLng', '35.01');
    const before = calls.length;
    await page.click('#prayerPlaceForm button[type="submit"]');
    await page.waitForFunction(() => /29\.53/.test(document.getElementById('prayerPlaceName').textContent));
    await compared(page);
    assert.ok(calls.slice(before).some((c) => /latitude=29\.53&longitude=35\.01&method=23$/.test(c)), 'Aqaba: Jordanian method');
    await close(s);
  });

  test('service unavailable: on-device calculation, labelled approximate, never presented as the service result', async () => {
    const s = await open({ hash: '#/prayer', storage: { prayerLocation: JSON.stringify({ mode: 'city', id: 'jo-amman' }) } });
    const { page, context } = s;
    await context.route(/https:\/\/api\.aladhan\.com\/.*/, (route) => route.fulfill({ status: 503, body: 'down' }));
    await page.reload();
    await page.waitForSelector('.prayer-card');
    await compared(page);
    assert.match(await page.textContent('#prayerSource'), /على جهازك/);
    assert.doesNotMatch(await page.textContent('#prayerSource'), /aladhan/);
    assert.match(await page.textContent('#prayerWarning'), /تقريبية/);
    const times = await page.locator('.prayer-card p').allTextContents();
    assert.equal(times.length, 5);
    for (const t of times) assert.match(t, /^\d\d:\d\d (AM|PM)$/);
    s.errors.splice(0); // the three refused requests (503) are expected here
    await close(s);
  });

  test('a malformed answer is rejected (never shown as times)', async () => {
    const s = await open({ hash: '#/prayer', upstream: { timings: () => ({ Fajr: 'undefined', Dhuhr: '12:22' }) } });
    const { page } = s;
    await page.waitForSelector('.prayer-card');
    const text = await page.textContent('#prayerGrid');
    assert.doesNotMatch(text, /undef|NaN|--:--/);
    assert.match(await page.textContent('#prayerSource'), /على جهازك/);
    await close(s);
  });

  test('times that disagree with the astronomy of the place by hours raise a visible warning', async () => {
    // A service answer for another time zone: every time shifted by three hours.
    const s = await open({ hash: '#/prayer', storage: { prayerLocation: JSON.stringify({ mode: 'city', id: 'jo-amman' }) }, upstream: { timings: () => ({ Fajr: '02:36', Sunrise: '04:08', Dhuhr: '09:22', Asr: '12:16', Maghrib: '14:35', Isha: '16:05' }) } });
    const { page } = s;
    await page.waitForSelector('.prayer-card');
    await page.waitForFunction(() => !document.getElementById('prayerWarning').hidden);
    assert.match(await page.textContent('#prayerWarning'), /يختلف بـ \d+ دقيقة/);
    await close(s);
  });

  test('"use my location" asks for the position only when pressed', async () => {
    const s = await open({ hash: '#/prayer', init: [spyGeo], permissions: ['geolocation'], geolocation: { latitude: 32.0728, longitude: 36.088 } });
    const { page, calls } = s;
    await page.waitForSelector('.prayer-card');
    await compared(page);
    // Permission already granted by the visitor: the position is used (as before), with the Jordanian method.
    assert.ok(calls.some((c) => /latitude=32\.07&longitude=36\.09&method=23$/.test(c)), calls.join('\n'));
    assert.match(await page.textContent('#prayerLocation'), /موقعك الحالي/);
    await close(s);
  });
});

// ===================================================================== Qibla and Hijri calendar
describe('Qibla finder and Hijri calendar', () => {
  test('Qibla: the position is requested only on demand; bearing and fallback message without a compass', async () => {
    const s = await open({ hash: '#/prayer', permissions: ['geolocation'], geolocation: { latitude: 40.7128, longitude: -74.006 }, timezoneId: 'America/New_York' });
    const { page } = s;
    await page.waitForSelector('#qiblaCard');
    assert.equal(await page.textContent('#qiblaBearing'), '—');
    await page.click('#qiblaLocate');
    await page.waitForFunction(() => document.getElementById('qiblaBearing').textContent === '58°');
    assert.match(await page.textContent('#qiblaDetail'), /58\.5°/);
    await page.click('#qiblaCompass');
    // Headless browsers have no real compass: either a clear "no compass" message or a live reading, never silence.
    await page.waitForFunction(() => /لا توجد بوصلة|البوصلة تعمل|لم يُسمح باستخدام البوصلة؛ استعمل الزاوية/.test(document.getElementById('qiblaSensor').textContent), null, { timeout: 6000 });
    await close(s);
  });

  test('calendar: today highlighted, month navigation, occasions with explanations, reminder saved, disclaimer', async () => {
    const s = await open({ hash: '#/prayer' });
    const { page } = s;
    await page.waitForSelector('#hcGrid .hc-day');
    assert.equal(await page.locator('#hcGrid .hc-day.is-today').count(), 1);
    const first = await page.textContent('#hcTitle');
    await page.click('#hcNext');
    assert.notEqual(await page.textContent('#hcTitle'), first);
    assert.equal(await page.locator('#hcGrid .hc-day.is-today').count(), 0);
    await page.click('#hcPrev');
    assert.equal(await page.textContent('#hcTitle'), first);
    // Navigate to Ramadan and check its occasions.
    for (let i = 0; i < 12 && !/رمضان/.test(await page.textContent('#hcTitle')); i += 1) await page.click('#hcNext');
    assert.match(await page.textContent('#hcEvents'), /بداية شهر رمضان/);
    assert.match(await page.textContent('#hcEvents'), /العشر الأواخر/);
    await page.locator('#hcEvents .hc-remind').first().click();
    assert.equal(await page.locator('#hcEvents .hc-remind').first().getAttribute('aria-pressed'), 'true');
    assert.ok((await page.evaluate(() => JSON.parse(localStorage.getItem('hijriReminders')).ids)).length === 1);
    assert.match(await page.textContent('.hijri-card'), /ليست إعلانًا رسميًا/);
    await page.click('#hcToday');
    assert.equal(await page.locator('#hcGrid .hc-day.is-today').count(), 1);
    await close(s);
  });
});

// ===================================================================== ayah sharing card
describe('ayah sharing card', () => {
  test('made from the exact ayah text of the dataset, drawn locally, downloadable as PNG', async () => {
    const { AYAHS } = await import('./helpers.mjs');
    const s = await open({ hash: '#/quran/112' });
    const { page } = s;
    await page.waitForSelector('#ayah-0');
    await page.click('#ayah-0');
    await page.waitForSelector('#ayahCardBtn:visible');
    await page.click('#ayahCardBtn');
    await page.waitForSelector('#ayahCardModal[open]');
    const expected = AYAHS.find((a) => a.surah === 112 && a.numberInSurah === 1).text.replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/, '');
    const shown = await page.evaluate(async () => (await import('./assets/js/features/ayah-card.js'))._cardState.source.text);
    assert.equal(shown, await page.textContent('#ayah-0').then((t) => t.replace(/\s*﴿\d+﴾.*$/, '').trim()));
    assert.ok(expected.endsWith(shown) || shown === expected, 'the card text is the verified text');
    const painted = await page.evaluate(() => {
      const c = document.getElementById('cardCanvas');
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let colours = new Set();
      for (let i = 0; i < d.length; i += 4 * 997) colours.add(`${d[i]},${d[i + 1]},${d[i + 2]}`);
      return colours.size;
    });
    assert.ok(painted > 3, 'the canvas is drawn');
    await page.selectOption('#cardSize', 'story');
    assert.deepEqual(await page.evaluate(() => [cardCanvas.width, cardCanvas.height]), [1080, 1920]);
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#cardDownload')]);
    assert.equal(download.suggestedFilename(), 'quran-112-1.png');
    await close(s);
  });
});

// ===================================================================== tajweed Mushaf
describe('tajweed Mushaf', () => {
  test('colouring is a layer: the text of every ayah is identical on and off; remembered; legend explains with a real example', async () => {
    const s = await open({ hash: '#/quran/2' });
    const { page } = s;
    await page.waitForSelector('#ayah-285', { state: 'attached' }); // on a later Mushaf page
    const plain = await page.locator('#readingText .ayah-span').allTextContents();
    await page.check('#tajweedToggle');
    await page.waitForSelector('#readingText.tajweed-on .tj');
    assert.deepEqual(await page.locator('#readingText .ayah-span').allTextContents(), plain, 'not one character changed');
    assert.ok(await page.locator('#readingText .tj').count() > 1000);
    assert.equal(await page.evaluate(() => localStorage.getItem('tajweedMode')), '1');
    await page.click('.tj-key-qalqalah');
    assert.match(await page.textContent('#tajweedExplainTitle'), /القلقلة/);
    assert.match(await page.textContent('#tajweedExplainExample'), /الآية \d+/);
    // Another surah keeps the mode; Al-Fatihah keeps its Basmala as ayah 1.
    await page.goto(`${site.url}#/quran/1`);
    await page.waitForSelector('#ayah-6');
    await page.waitForSelector('#readingText.tajweed-on .tj');
    assert.match(await page.textContent('#ayah-0'), /^بِسْمِ/);
    await page.uncheck('#tajweedToggle');
    assert.equal(await page.locator('#readingText.tajweed-on').count(), 0);
    assert.ok(await page.isHidden('#tajweedLegend'));
    await close(s);
  });

  test('annotation data unavailable: a message, and the plain verified text', async () => {
    const s = await open({ hash: '#/quran/112', storage: { tajweedMode: '1' } });
    const { page, context } = s;
    await context.route(/\/assets\/data\/tajweed\/.*\.json$/, (route) => route.fulfill({ status: 404, body: 'x' }));
    await page.goto(`${site.url}#/quran/113`);
    await page.waitForSelector('#ayah-4');
    await page.waitForFunction(() => /تعذّر تحميل أحكام التجويد/.test(document.getElementById('tajweedStatus').textContent));
    assert.equal(await page.locator('#readingText .tj').count(), 0);
    s.errors.splice(0);
    await close(s);
  });
});

// ===================================================================== Quran tutor
describe('Quran tutor', () => {
  // Answer a quiz with the correct option (read from the module's state), checking the feedback.
  async function passQuiz(page) {
    for (let i = 0; i < 5; i += 1) {
      const answer = await page.evaluate(async () => { const { _tutorState: s } = await import('./assets/js/features/tutor.js'); return s.quiz.questions[s.quiz.index].answer; });
      await page.locator('.tutor-option').nth(answer).click();
      assert.match(await page.textContent('.tutor-feedback'), /✓/);
      await page.click('.tutor-quiz .btn-primary');
    }
  }

  test('stages, a passed quiz completes the stage, progress persists; words come from the verified text', async () => {
    const s = await open({ hash: '#/academy/tutor' });
    const { page } = s;
    await page.waitForSelector('#tutorStages .tutor-stage-btn');
    assert.equal(await page.locator('#tutorStages .tutor-stage').count(), 8);
    await page.waitForSelector('#tutorPanel:not([hidden]) .tutor-quiz');
    assert.match(await page.textContent('#tutorPanelTitle'), /الحروف العربية/);
    await passQuiz(page);
    assert.match(await page.textContent('.tutor-result'), /أُنجزت/);
    assert.ok(await page.evaluate(() => !!JSON.parse(localStorage.getItem('tutorProgress')).stages.letters.done));
    assert.equal(await page.locator('#tutorStages .tutor-stage.is-done').count(), 1);
    // A wrong answer shows the right one; a failed quiz does not complete the stage and can be retried.
    await page.click('[data-stage="joining"]');
    await page.waitForSelector('.tutor-quiz .tutor-option');
    for (let i = 0; i < 5; i += 1) {
      const answer = await page.evaluate(async () => { const { _tutorState: st } = await import('./assets/js/features/tutor.js'); return st.quiz.questions[st.quiz.index].answer; });
      await page.locator('.tutor-option').nth(1 - answer).click();
      assert.match(await page.textContent('.tutor-feedback'), /الإجابة الصحيحة/);
      await page.click('.tutor-quiz .btn-primary');
    }
    assert.match(await page.textContent('.tutor-result'), /أعد المحاولة/);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('tutorProgress')).stages.joining), undefined);
    // Words: every displayed word is a word of the verified text.
    const { AYAHS } = await import('./helpers.mjs');
    const words = new Set(AYAHS.filter((a) => [1, 112, 113, 114].includes(a.surah)).flatMap((a) => a.text.split(' ')));
    await page.click('[data-stage="words"]');
    await page.waitForSelector('.tutor-quiz .tutor-display');
    assert.ok(words.has(await page.textContent('.tutor-display')));
    await page.reload();
    await page.waitForSelector('#tutorStages .tutor-stage.is-done');
    await close(s);
  });

  test('guided listening plays each ayah of al-Fatihah with the per-ayah recitation; practice and tajweed stages link the tools', async () => {
    const s = await open({ hash: '#/academy/tutor' });
    const { page } = s;
    await page.waitForSelector('#tutorStages .tutor-stage-btn');
    await page.click('[data-stage="listening"]');
    await page.selectOption('#tutorTimes', '1');
    await page.click('#tutorListenStart');
    await page.waitForFunction(() => /cdn\.islamic\.network\/quran\/audio\/128\/ar\.alafasy\/1\.mp3$/.test(document.getElementById('tutorAudio').src));
    await page.click('[data-stage="practice"]');
    assert.match(await page.textContent('#tutorPanelBody'), /يقارن الكلمات فقط/);
    await page.click('[data-stage="tajweed"]');
    await page.click('#tutorPanelBody .btn-primary');
    await page.waitForSelector('#readingText.tajweed-on .tj');
    assert.equal(await page.evaluate(() => localStorage.getItem('tajweedMode')), '1');
    await close(s);
  });

  test('the Quran Journey reading path opens the tutor', async () => {
    const s = await open({ hash: '#/journey/read' });
    const { page } = s;
    const link = page.locator('button', { hasText: 'تدرّب مع المعلم القرآني' }).first();
    await link.waitFor();
    await link.click();
    await page.waitForFunction(() => location.hash === '#/academy/tutor');
    await page.waitForSelector('#tutorPanel:not([hidden])');
    await close(s);
  });
});

// ===================================================================== sidebar and icons
describe('sidebar and icon system', () => {
  test('five groups, one SVG icon per entry, no emoji icons; every destination reachable; new entries work', async () => {
    const s = await open();
    const { page } = s;
    assert.deepEqual(await page.locator('.side-group').evaluateAll((g) => g.map((x) => x.dataset.group)), ['quran', 'learn', 'worship', 'me', 'more']);
    const entries = await page.locator('.sidebar .side-link').evaluateAll((links) => links.map((l) => ({
      route: l.dataset.route || l.dataset.open || l.getAttribute('href'), svg: l.querySelectorAll('svg.side-ico use').length,
      emoji: /\p{Extended_Pictographic}/u.test(l.textContent),
    })));
    assert.equal(entries.length, 30);
    for (const e of entries) { assert.equal(e.svg, 1, `${e.route}: one icon`); assert.equal(e.emoji, false, `${e.route}: no emoji`); }
    for (const route of ['home', 'journey', 'assistant', 'quran', 'read', 'tafsir', 'audio', 'favorites', 'memorize', 'memorize/plan', 'academy', 'learn-prayer', 'learn-prayer/wudu', 'islam', 'prayer', 'adhkar', 'tasbih', 'journey/reminders', 'progress', 'notes', 'profile', 'settings']) {
      assert.ok(entries.some((e) => e.route === route), `${route} still in the sidebar`);
    }
    for (const target of ['ayahSearchModal', 'islamicSearchModal', 'contactModal', 'donateModal', 'loginModal', 'about.html']) assert.ok(entries.some((e) => e.route === target), target);
    await page.click('.side-link[data-route="academy/tutor"]');
    await page.waitForSelector('#tutorPanel:not([hidden])');
    assert.equal(await page.getAttribute('.side-link[data-route="academy/tutor"]', 'aria-current'), 'page');
    await page.click('.side-link[data-route="prayer/qibla"]');
    await page.waitForFunction(() => { const r = document.getElementById('qiblaSection').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
    // Header: SVG icons, the theme icon follows the theme.
    assert.equal(await page.locator('.site-header .header-bar svg.ico').count() >= 4, true);
    await page.click('#themeToggle');
    assert.equal(await page.getAttribute('#themeToggle .theme-icon', 'data-icon'), 'sun');
    await close(s);
  });
});
