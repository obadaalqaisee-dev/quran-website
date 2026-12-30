// Records the video tour from the site itself.
//
//   node scripts/tour/record.mjs --lines <tour.json>                      the text for scripts/narrate_reels.py
//   node scripts/tour/record.mjs --voice <dir> --recitations <dir> --work <dir> [--only id,id]
//   node scripts/tour/record.mjs --voice <dir> --work <dir> --assemble    tour.mp4, subtitles, chapters and posters
//
// Each chapter is a separate recording, as long as its narration. Third-party answers come from the verified data
// (tests/e2e/helpers.mjs), the audio player gets the reciter's real file, and the microphone is simulated: no recording
// of a person is used. The page's own sound is not recorded. Afterwards run scripts/end_card.mjs on tour.mp4.
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';

import { FAKE_SPEECH, REPO, chromium, mockUpstream, startPagesServer } from '../../tests/e2e/helpers.mjs';
import { TOUR } from './script.mjs';

const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? null : process.argv[i + 1] ?? true; };
const OUT = join(REPO, 'assets/video/tour');
const PAUSE = 0.35;
const DRY = Boolean(arg('dry')); // only walks through the page, with a picture at the end of each line
const SLOW = DRY ? 1 : 2.5; // the page runs this much slower than the video, so that every movement gets enough frames
if (arg('lines')) {
  writeFileSync(arg('lines'), JSON.stringify({ tour: TOUR.flatMap((c, i) => [...(i ? [PAUSE] : []), ...c.lines.map((l) => l.sound ?? l.en)]) }));
  process.exit();
}
const voice = JSON.parse(readFileSync(join(arg('voice'), 'tour.json'), 'utf8'));
let n = 0;
const CHAPTERS = TOUR.map((c, i) => {
  const at = i ? voice.lines[n++][0] : 0;
  return { ...c, at, times: c.lines.map(() => voice.lines[n++]) };
});
CHAPTERS.forEach((c, i) => { c.length = (CHAPTERS[i + 1]?.at ?? voice.total) - c.at; });
const WORK = arg('work');
mkdirSync(WORK, { recursive: true });

// ---------------------------------------------------------------------------------------- what the screen shows
const card = (title, sub, small) => `<div class="tour-card"><h1>${title}</h1><p lang="ar">${sub}</p><i></i><small>${small}</small></div>`;
const SHOW = {
  welcome: { stage: card('The Noble <b>Quran</b>', 'القرآن الكريم', 'Read &nbsp;·&nbsp; Listen &nbsp;·&nbsp; Memorise &nbsp;·&nbsp; Understand') },
  end: { stage: card('The Noble <b>Quran</b>', 'القرآن الكريم', 'Begin with a single ayah') },
  home: { open: 'quran', before: async (p) => { // a visitor who has read and saved a place
    for (const [surah, ayah] of [[36, 0], [67, 0], [18, 3]]) {
      await p.locator(`.surah-card[data-surah="${surah}"] [data-action="read"]`).dispatchEvent('click'); await p.waitForSelector(`#ayah-${ayah}`, { state: 'attached' }); await p.waitForTimeout(400);
      await p.locator(`#ayah-${ayah}`).dispatchEvent('click'); await p.locator('#saveBookmarkBtn').dispatchEvent('click'); await p.waitForTimeout(300);
      await p.evaluate(() => { document.getElementById('ayahPlayer').pause(); location.hash = '#/quran'; });
    }
    await p.evaluate(() => { location.hash = '#/home'; }); await p.waitForTimeout(3500); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  }, async run(t) {
    await t.line(0, 0.8); await t.look('.home-prayer'); await t.wait(1.8); await t.look('.home-quran');
    await t.line(1); await t.look('#homePlay'); await t.wait(1.6); await t.look('#homeDailyTitle', 0.3);
    await t.line(2); await t.scroll(0); await t.point('.side-link[data-route="quran"]'); await t.wait(1); await t.point('.side-link[data-route="reels"], .side-link[data-route="audio"]'); await t.click('#toolsButton'); await t.wait(1.3); await t.key('Escape');
    await t.line(3, -0.2); for (const r of ['prayer', 'islam', 'academy', 'learn-prayer']) { await t.go(r); await t.wait(0.75); }
  } },
  read: { open: 'quran', async run(t) {
    await t.line(0, 0.5); await t.type('#searchInput', 'kahf'); await t.wait(1); await t.point('.surah-card[data-surah="18"]'); await t.wait(0.4); await t.click('.surah-card[data-surah="18"] [data-action="read"]');
    await t.line(1, 0.2); await t.look('#mushafSheet', 0.02); await t.wait(1.6); await t.look('#pageNav', 0.75); await t.click('#pageNext'); await t.wait(0.9); await t.look('#mushafSheet', 0.02);
    await t.line(2); await t.look('#ayahControls', 0.1); await t.click('#fontLarger'); await t.click('#fontLarger'); await t.click('.reader-tools > summary'); await t.choose('#readingTheme', 'sepia'); await t.point('#juzSelect');
    await t.line(3); await t.click('.reader-tools > summary'); await t.click('#tajweedToggle'); await t.look('#tajweedLegend', 0.12); await t.click('#tajweedLegendList button >> nth=1'); await t.wait(1.2); await t.click('#tajweedLegendList button >> nth=1'); await t.look('#mushafSheet', 0.05);
  } },
  tafsir: { open: 'quran', before: async (p) => { await p.click('.surah-card[data-surah="94"] [data-action="read"]'); await p.waitForSelector('.ayah-span'); await p.evaluate(() => document.getElementById('mushafSheet').scrollIntoView({ block: 'center' })); }, async run(t) {
    await t.line(0); await t.point('#ayah-4'); await t.line(1, -0.1); await t.click('#ayah-4', { stay: true }); await t.look('#ayah-4', 0.35);
    await t.line(1, 4.3); await t.click('#ayah-5', { stay: true }); await t.look('#ayah-5', 0.35);
    await t.line(2); await t.look('#tafsirWrapper', 0.3); await t.wait(1.6); await t.look('.translation-section', 0.45);
    await t.line(3); await t.click('#saveBookmarkBtn'); await t.wait(0.4); await t.click('#ayahNoteBtn'); await t.click('#ayahNoteBtn'); await t.click('#ayahCardBtn');
    await t.line(4, -0.3); await t.key('Escape'); await t.open('ayahSearchModal'); await t.type('#ayahSearchInput', 'الصابرين'); await t.click('#ayahSearchForm button[type="submit"]'); await t.wait(1);
  } },
  listen: { open: 'audio', async run(t) {
    await t.line(0, 0.1); await t.look('#audioSurahBtn', 0.3); await t.click('#audioSurahBtn'); await t.type('#audioSurahPanel input', '20'); await t.click('#audioSurahPanel [role="option"]:visible'); await t.choose('#reciterSelect', /Shat/i);
    await t.line(1, -0.35); await t.point('#miniPlay'); await t.wait(1); await t.point('#audioSurahBtn');
    await t.line(2); await t.go('prayer'); await t.wait(0.5); await t.point('#miniPlay'); await t.wait(1); await t.go('adhkar'); await t.wait(0.4); await t.go('audio'); await t.look('#reciterSelect', 0.5); await t.point('#sleepTimer');
  } },
  memorise: { open: 'memorize', async run(t) {
    await t.line(0, 1); await t.choose('#voiceSurahSelect', '112'); await t.wait(1); await t.click('#micBtn'); await t.look('#micBtn', 0.06);
    await t.line(1, -1.2); const say = (s) => t.page.evaluate((w) => window.__speak(w), s);
    for (const s of ['قل هو الله أحد', 'الله الصمد', 'لم يلد ولم يولد', 'ولم يكن له كفوا أحد']) { await say(s); await t.wait(1.35); }
    await t.line(2); await t.scroll(0); await t.choose('#labMode', 1); await t.wait(0.6); await t.click('#labTabPlan'); await t.wait(0.6); await t.look('#labPanePlan .plan-card >> nth=1', 0.2);
    await t.line(3); await t.click('#labTabRecite'); await t.look('.lab-setup', 0.3);
  } },
  'prayer-lessons': { open: 'learn-prayer', async run(t) {
    await t.line(0, 1.2); await t.look('#lessonGrid', 0.12); await t.wait(1); await t.point('#lessonGrid button >> nth=1');
    await t.line(1, -0.5); await t.look('#wuduTutorial', 0.12); await t.point('#wuduTutorial .overview-card >> nth=3');
    await t.line(2, -0.4); await t.look('#postureTutorial', 0.12); await t.wait(0.5); await t.click('#postureTutorial .overview-card >> nth=4'); await t.wait(1.2);
  } },
  academy: { open: 'academy', async run(t) {
    await t.line(0, 0.8); await t.look('#courseGrid', 0.2); await t.point('#courseGrid .course-card >> nth=1'); await t.wait(0.9); await t.point('#courseGrid .course-card >> nth=3');
    await t.line(1); await t.look('#tutorSection', 0.1); await t.click('#tutorStages button >> nth=0'); await t.wait(1); await t.look('#tutorPanel', 0.15);
  } },
  times: { open: 'prayer', async run(t) {
    await t.line(0, 0.2); await t.look('.prayer-place', 0.35); await t.click('#prayerPlaceChange'); await t.type('#prayerCitySearch', 'Makkah'); await t.click('#prayerCityResults button >> nth=0', { stay: true }); await t.click('#prayerPlaceForm button[type="submit"]', { stay: true }); await t.look('#prayerLocation', 0.35);
    await t.line(1, 0.1); await t.look('#prayerNow', 0.14); await t.point('#prayerNowLeft'); await t.wait(1.5); await t.point('#prayerNight'); await t.wait(0.5); await t.click('#prayerMonth > summary'); await t.look('#prayerMonth', 0.1);
    await t.line(2, 0.1); await t.go('settings'); await t.wait(0.2); await t.look('#alertPrayers', 0.4); await t.click('[data-alert-prayer="Dhuhr"]', { stay: true }); await t.wait(1.2); await t.go('prayer'); await t.look('.prayer-alarm', 0.35); await t.point('[data-prayer-calendar]');
    await t.line(3, -0.3); await t.look('#hijriSection', 0.08); await t.wait(0.5); await t.point('#hcEvents');
  } },
  adhkar: { open: 'adhkar', async run(t) {
    await t.line(0, 1); await t.click('#tab_evening'); await t.wait(0.5); await t.click('#tab_morning'); await t.look('#adhkarModal .tabs', 0.15);
    await t.line(1, -0.6); await t.scroll(120); await t.click('#tab_tasbeeh'); await t.look('#rosaryCounter', 0.5); for (let i = 0; i < 3; i++) await t.click('#rosaryCounter');
  } },
  reels: { open: 'reels/reel-musa', async run(t) {
    await t.line(0, 3.4); await t.click('#reelsNext');
    await t.line(0, 7.2); await t.go('reels/reel-al-aqsa');
    await t.line(1); await t.click('[data-id="reel-al-aqsa"] .reel-save'); await t.wait(0.7); await t.click('[data-id="reel-al-aqsa"] .reel-quran'); await t.wait(1);
  } },
  journey: { open: 'journey', async run(t) {
    await t.line(0, 1); await t.look('#journeyPaths', 0.1); await t.point('.jr-path >> nth=1'); await t.wait(0.8); await t.point('.jr-path >> nth=2');
    await t.line(1, -0.2); await t.go('progress'); await t.wait(1); await t.look('#journeyGrid', 0.2); await t.wait(1); await t.look('#insightsGrid', 0.2);
    await t.line(2); await t.go('profile'); await t.look('#backupTitle', 0.35); await t.point('#backupExport');
    await t.line(3, -0.3); await t.go('privacy'); await t.look('#privacyState', 0.3);
  } },
  assistant: { open: 'assistant', async run(t) {
    await t.line(0, 0.8); await t.type('#assistantInput', 'What is Islam?'); await t.key('Enter'); await t.wait(1.2); await t.point('#assistantLog .asst-msg--bot >> nth=-1');
  } },
  anywhere: { open: 'quran', async run(t) {
    await t.line(0, 0.1); await t.click('#toolsButton'); for (const l of ['ar', 'es', 'fr', 'en']) { await t.choose('#langSelect', l); } await t.click('#themeToggle');
    await t.line(1, -0.35); await t.phones(); 
  } },
};

// ------------------------------------------------------------------------------------------------- the recorder
const CURSOR = `<svg viewBox="0 0 24 24" width="30" height="30"><path d="M5 2.5v17l4.6-4.3 3 6.6 3-1.4-3-6.4h6.3z" fill="#fff" stroke="#48111f" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
function helpers(page, chapter) {
  const sleep = (s) => page.waitForTimeout(Math.max(0, s * 1000 * SLOW));
  const t = {
    page, x: 900, y: 420, start: Date.now(),
    wait: sleep,
    line: (k, plus = 0) => sleep(chapter.times[k][0] - chapter.at + plus - (Date.now() - t.start) / 1000 / SLOW),
    async point(sel, again) {
      const box = await page.locator(sel).first().boundingBox({ timeout: 1500 });
      if (!box) throw new Error(`not visible: ${sel}`);
      const pinned = await page.locator(sel).first().evaluate((e) => { for (; e; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) return true; return false; });
      if (!again && !pinned && (box.y < 70 || box.y + Math.min(box.height, 60) > 610)) { await t.look(sel, 0.4); return t.point(sel, true); }
      t.x = box.x + Math.min(box.width * 0.5, 420); t.y = box.y + Math.min(box.height * 0.5, 60);
      await page.evaluate(([x, y]) => { document.getElementById('tour-cursor').style.transform = `translate(${x}px,${y}px)`; }, [t.x, t.y]);
      await page.mouse.move(t.x, t.y); return sleep(0.45);
    },
    async click(sel, { stay } = {}) {
      await t.point(sel);
      await page.evaluate(() => { const c = document.getElementById('tour-cursor'); c.classList.remove('tap'); void c.offsetWidth; c.classList.add('tap'); });
      if (stay) await page.locator(sel).first().dispatchEvent('click'); else await page.mouse.click(t.x, t.y);
      return sleep(0.25);
    },
    async look(sel, at = 0.25) { // scrolls smoothly until the element is at this height of the window
      await page.locator(sel).first().evaluate((e, [k, slow]) => new Promise((done) => {
        let box = e.closest('dialog[open]'); if (!box || box.scrollHeight <= box.clientHeight + 4 || box.classList.contains('dialog--page')) box = document.scrollingElement;
        const from = box.scrollTop, to = Math.max(0, Math.min(box.scrollHeight - box.clientHeight, from + e.getBoundingClientRect().top - innerHeight * k - 40)), t0 = performance.now();
        const step = () => { const p = Math.min(1, (performance.now() - t0) / 750 / slow), s = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2; box.scrollTo({ top: from + (to - from) * s, behavior: 'instant' }); if (p < 1) requestAnimationFrame(step); else done(); };
        requestAnimationFrame(step);
      }), [at, SLOW], { timeout: 1500 });
    },
    scroll: (y) => page.evaluate((v) => { window.scrollTo({ top: v, behavior: 'instant' }); }, y).then(() => sleep(0.3)),
    go: (route) => page.evaluate((r) => { location.hash = `#/${r}`; }, route).then(() => sleep(0.35)),
    async type(sel, text) { await t.click(sel); await page.locator(sel).first().fill(''); await page.locator(sel).first().pressSequentially(text, { delay: 75 * SLOW }); },
    async choose(sel, value) {
      await t.point(sel);
      const v = await page.locator(sel).first().evaluate((s, [x, re]) => (re ? [...s.options].find((o) => new RegExp(re, 'i').test(o.text)).value : typeof x === 'number' ? s.options[x].value : x), [value instanceof RegExp ? null : value, value instanceof RegExp ? value.source : null]);
      await page.locator(sel).first().selectOption(v); return sleep(0.3);
    },
    key: (k) => page.keyboard.press(k).then(() => sleep(0.2)),
    open: (id) => page.evaluate((d) => document.querySelector(`[data-open="${d}"], [data-dialog="${d}"], [aria-controls="${d}"]`).click(), id).then(() => sleep(0.4)),
    async phones() { await page.evaluate(() => { document.getElementById('tour-phones').classList.add('on'); document.getElementById('tour-cursor').style.opacity = 0; }); },
  };
  return t;
}

const EXTRA = `
#tour-cursor{position:fixed;left:-4px;top:-2px;z-index:99999;pointer-events:none;transform:translate(900px,420px);transition:transform .42s cubic-bezier(.45,.05,.3,1);filter:drop-shadow(0 3px 5px #0006)}
#tour-cursor.tap::after{content:"";position:absolute;left:-14px;top:-14px;width:36px;height:36px;border-radius:50%;border:3px solid #d9b566;animation:tour-tap .5s ease-out both}
@keyframes tour-tap{from{transform:scale(.3);opacity:1}to{transform:scale(1.5);opacity:0}}
#tour-label{position:fixed;left:50%;top:84px;z-index:99998;transform:translateX(-50%);padding:9px 26px;border-radius:99px;background:#420e1cf2;border:1px solid #d9b566;color:#fff;font:700 19px Cairo,sans-serif;pointer-events:none;animation:tour-label 3.2s ease both;box-shadow:0 10px 30px #0005}
@keyframes tour-label{0%{opacity:0;translate:0 -14px}12%,80%{opacity:1;translate:0 0}100%{opacity:0}}
#tour-phones{position:fixed;inset:0;z-index:99997;display:flex;justify-content:center;align-items:center;gap:54px;background:linear-gradient(160deg,#521222,#2d0913);opacity:0;pointer-events:none;transition:opacity .5s}
#tour-phones.on{opacity:1}#tour-phones div{width:304px;height:620px;border-radius:42px;border:9px solid #0c0507;box-shadow:0 0 0 2px #d9b56699,0 30px 60px #0008;overflow:hidden;translate:0 60px;transition:translate .8s cubic-bezier(.2,.8,.3,1)}
#tour-phones.on div{translate:0 0}#tour-phones div:nth-child(2){transition-delay:.12s}#tour-phones div:nth-child(3){transition-delay:.24s}
#tour-phones iframe{width:390px;height:820px;border:0;transform:scale(.7334);transform-origin:0 0}`;
const STAGE = (html) => `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="assets/css/main.css"><style>
body{margin:0;height:100vh;overflow:hidden;background:#2d0913}.sky{position:absolute;inset:0;background:url(assets/img/backdrop.svg) center bottom/cover;animation:z 14s linear both}@keyframes z{to{transform:scale(1.07)}}
.tour-card{position:absolute;inset:0;display:grid;align-content:start;justify-items:center;padding-top:96px;color:#fff;text-align:center;text-shadow:0 3px 18px #0009}
.tour-card h1{font:700 76px/1.2 Amiri,serif}.tour-card b{color:#e5c274}.tour-card p{font:400 50px/1.5 Amiri,serif;color:#f0d79d;margin-top:4px}.tour-card i{width:300px;height:2px;margin:16px 0 20px;background:linear-gradient(90deg,#0000,#d9b566,#0000)}.tour-card small{font:600 24px Cairo,sans-serif}
.tour-card>*{animation:u .9s ease both}.tour-card p{animation-delay:.25s}.tour-card i{animation-delay:.45s}.tour-card small{animation-delay:.65s}@keyframes u{from{opacity:0;transform:translateY(18px)}}</style></head><body><div class="sky"></div>${html}</body></html>`;

async function record(chapter, site) {
  const show = SHOW[chapter.id];
  const dir = join(WORK, chapter.id);
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ args: ['--force-device-scale-factor=1.5', '--window-size=1280,720', '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars'] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5, locale: 'en-GB', timezoneId: 'Asia/Amman', bypassCSP: true, serviceWorkers: 'block' });
  await context.addInitScript(() => { if (!localStorage.getItem('lang')) { localStorage.setItem('lang', 'en'); localStorage.setItem('theme', 'light'); } });
  await context.addInitScript((slow) => { // clocks and media at the same pace as the recording
    const Real = Date, t0 = Real.now(), now = () => t0 + (Real.now() - t0) / slow;
    window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } };
    addEventListener('play', (e) => { e.target.playbackRate = 1 / slow; }, true);
  }, SLOW);
  if (chapter.id === 'tafsir') await context.addInitScript(() => localStorage.setItem('userSettings', '{"alwaysTafsir":true}'));
  await context.addInitScript(FAKE_SPEECH);
  await mockUpstream(context);
  await context.route(/api\.aladhan\.com/, async (route) => { // the real service, so that the date and the comparison are true (NODE_USE_ENV_PROXY=1 behind a proxy)
    try { const r = await fetch(route.request().url()); await route.fulfill({ status: r.status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: await r.text() }); } catch { await route.abort().catch(() => {}); }
  });
  await context.route(/mp3quran\.net\/.*\/(\d{3})\.mp3/, (route) => {
    const f = join(String(arg('recitations')), '4', `${/(\d{3})\.mp3/.exec(route.request().url())[1]}.mp3`);
    return existsSync(f) ? route.fulfill({ status: 200, contentType: 'audio/mpeg', body: readFileSync(f) }) : route.fallback();
  });
  // The test browser has no H.264 decoder: it gets the clips as WebM (<work>/clips/<name>.webm).
  await context.route(/video\/reels\/[\w-]+\.mp4/, (route) => {
    const f = join(WORK, 'clips', `${/([\w-]+)\.mp4/.exec(route.request().url())[1]}.webm`);
    return existsSync(f) ? route.fulfill({ status: 200, contentType: 'video/webm', body: readFileSync(f) }) : route.fallback();
  });
  context.setDefaultTimeout(DRY ? 4000 : 10000);
  const page = await context.newPage();
  if (show.stage) {
    await context.route(/tour-stage$/, (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: STAGE(show.stage) }));
    await page.goto(`${site.url}tour-stage`);
  } else {
    await page.goto(`${site.url}#/${show.open}`);
    await page.waitForSelector('html.js-ready');
    await page.addStyleTag({ content: EXTRA });
    await show.before?.(page);
    await page.evaluate(({ cursor, title, phones }) => {
      const add = (id, html) => { const d = document.createElement('div'); d.id = id; d.innerHTML = html; document.body.append(d); d.popover = undefined; return d; };
      add('tour-cursor', cursor); add('tour-label', '').textContent = title;
      if (phones) add('tour-phones', ['home', 'prayer', 'reels/reel-al-aqsa'].map((r) => `<div><iframe src="?p=${r[0]}#/${r}"></iframe></div>`).join(''));
    }, { cursor: CURSOR, title: chapter.title.en, phones: chapter.id === 'anywhere' });
  }
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(chapter.id === 'anywhere' ? 3500 : 700);
  await page.evaluate(() => document.getAnimations({ subtree: true }).filter((a) => /^(tour-label|z|u)$/.test(a.animationName)).forEach((a) => { a.currentTime = 0; }));
  const cdp = await context.newCDPSession(page);
  await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / SLOW });
  const frames = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    // The next picture is sent after the answer: about 30 for each second of the video, and no more.
    setTimeout(() => cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}), Math.max(0, SLOW * 30 - 12));
    writeFileSync(join(dir, `${frames.length}.jpg`), Buffer.from(data, 'base64')); frames.push(metadata.timestamp);
  });
  const t = helpers(page, chapter);
  if (DRY) {
    for (const k of ['line', 'point', 'click', 'look', 'type', 'choose', 'go', 'open', 'key']) {
      const real = t[k]; let shot = 0;
      t[k] = async (...a) => {
        const from = Date.now();
        if (k === 'line') { const left = chapter.times[a[0]][0] - chapter.at + (a[1] ?? 0) - (Date.now() - t.start) / 1000; if (left < -0.2) console.log(chapter.id, 'line', a[0], 'late by', (-left).toFixed(1)); }
        await real(...a);
        if (k === 'line') await page.screenshot({ path: join(WORK, `dry-${chapter.id}-${shot++}.png`), scale: 'css' });
        else if (Date.now() - from > 1900) console.log(chapter.id, k, String(a[0]), `${Date.now() - from} ms`);
      };
    }
    t.start = Date.now();
    try { await show.run?.(t); } catch (e) { console.log(chapter.id, 'PROBLEM', e.message.split('\n')[0]); }
    await page.screenshot({ path: join(WORK, `dry-${chapter.id}-9.png`), scale: 'css' });
    console.log(chapter.id, 'done at', ((Date.now() - t.start) / 1000).toFixed(1), 'of', chapter.length.toFixed(1));
    return browser.close();
  }
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 93, everyNthFrame: 1 });
  t.start = Date.now();
  const t0 = t.start / 1000;
  let problem = null;
  try { await show.run?.(t); } catch (e) { problem = e.message.split('\n')[0]; await page.screenshot({ path: join(dir, 'problem.png') }); }
  await page.waitForTimeout(Math.max(0, chapter.length * 1000 * SLOW - (Date.now() - t.start)));
  const late = (Date.now() - t.start) / 1000 / SLOW - chapter.length;
  await cdp.send('Page.stopScreencast');
  await browser.close();
  const list = frames.map((f, i) => { const a = Math.max(0, i ? (f - t0) / SLOW : 0), b = i + 1 < frames.length ? Math.max(0, (frames[i + 1] - t0) / SLOW) : chapter.length + 0.2; return `file ${i}.jpg\nduration ${Math.max(0.001, b - a).toFixed(4)}`; });
  writeFileSync(join(dir, 'list.txt'), `${list.join('\n')}\nfile ${frames.length - 1}.jpg\n`);
  await promisify(execFile)('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', join(dir, 'list.txt'), '-vf', 'fps=30,scale=1920:1080:flags=lanczos:out_range=tv,format=yuv420p,setsar=1', '-t', chapter.length.toFixed(4), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', join(WORK, `${chapter.id}.mp4`)]);
  if (!problem) rmSync(dir, { recursive: true, force: true });
  const gaps = frames.slice(1).map((f, i) => (f - frames[i]) / SLOW).filter((g) => g < 0.25).sort((a, b) => a - b);
  console.log(chapter.id, `${(1 / gaps[gaps.length >> 1]).toFixed(0)} fps`, `${chapter.length.toFixed(1)}s`, `${frames.length} frames`, late > 0.3 ? `LATE ${late.toFixed(1)}s` : '', problem ? `PROBLEM ${problem}` : '');
}

// ------------------------------------------------------------------------------------------------- the final files
function assemble() {
  const stamp = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
  const wrap = (s) => { if (s.length <= 52) return s; const mid = s.length / 2, cut = [...s.matchAll(/ /g)].map((m) => m.index).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0]; return `${s.slice(0, cut)}\n${s.slice(cut + 1)}`; };
  for (const l of ['en', 'ar', 'es']) {
    // Over the player at the foot of the page, the words go to the top.
    writeFileSync(join(OUT, `${l}.vtt`), `WEBVTT\n${CHAPTERS.flatMap((c) => c.lines.map((x, i) => (x.sound ? '' : `\n${stamp(c.times[i][0] - 0.12)} --> ${stamp(c.times[i][1] + 0.1)}${c.id === 'listen' ? ' line:1' : ''}\n${wrap(x[l])}\n`))).join('')}`);
  }
  writeFileSync(join(REPO, 'assets/js/data/tour.js'), `// Chapters of the video tour (seconds from the start), in the four interface languages. Written by scripts/tour/record.mjs.\nexport const TOUR_CHAPTERS = Object.freeze([\n${CHAPTERS.map((c) => `  { at: ${+c.at.toFixed(2)}, ${Object.entries(c.title).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ')} },`).join('\n')}\n]);\n`);
  const inputs = CHAPTERS.flatMap((c) => ['-i', join(WORK, `${c.id}.mp4`)]);
  const fades = CHAPTERS.map((c, i) => `[${i}:v]fade=in:d=0.2:color=0x420e1c,fade=out:st=${(c.length - 0.2).toFixed(3)}:d=0.2:color=0x420e1c[v${i}]`).join(';');
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-i', join(arg('voice'), 'tour.wav'), '-filter_complex',
    `${fades};${CHAPTERS.map((_, i) => `[v${i}]`).join('')}concat=n=${CHAPTERS.length}:v=1[v];[${CHAPTERS.length}:a]loudnorm=I=-16:TP=-1.5,aresample=44100,aformat=channel_layouts=stereo[a]`,
    '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', join(OUT, 'tour.mp4')], { stdio: 'inherit' });
}

if (arg('assemble')) assemble();
else {
  const only = arg('only')?.split(',');
  const site = await startPagesServer();
  const queue = CHAPTERS.filter((c) => !only || only.includes(c.id));
  await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) await record(queue.shift(), site); }));
  await site.close();
}
