// The rosary inside Hisn al-Muslim, and the prayer lessons inside the academy.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { after, before, describe, test } from 'node:test';

import { chromium, autoReveal, collectErrors, mockUpstream, startPagesServer } from './helpers.mjs';

const AXE = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
let browser;
let site;
before(async () => { browser = await chromium.launch(); site = await startPagesServer(); });
after(async () => { await browser?.close(); await site?.close(); });
const text = (page, sel) => page.textContent(sel);

describe('rosary in Hisn al-Muslim; prayer learning in the academy', () => {
  test('rosary tab: saved count kept, counting, phrase and target, old entry point still works', async () => {
    const context = await browser.newContext({ locale: 'ar', reducedMotion: 'reduce' });
    await mockUpstream(context);
    await context.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('rosaryCount', '41'); sessionStorage.setItem('seeded', '1'); } });
    const page = autoReveal(await context.newPage());
    const errors = collectErrors(page);
    await page.goto(site.url);
    await page.waitForSelector('#surahGrid .surah-card');
    await page.click('.nav-links [data-open="adhkarModal"]');
    await page.click('#tab_tasbeeh');
    assert.ok(await page.isHidden('#adhkarGrid'));
    assert.equal(await text(page, '#rosaryCounter'), '41', 'existing count preserved');
    await page.locator('#tasbeehPhrases button', { hasText: 'الحمد لله' }).click();
    assert.equal(await text(page, '#tasbeehPhrase'), 'الحمد لله');
    await page.selectOption('#tasbeehTarget', { value: '33' });
    await page.click('#rosaryReset');
    for (let i = 0; i < 33; i += 1) await page.click('#rosaryCounter');
    assert.equal(await text(page, '#tasbeehProgress'), '33 من 33');
    await page.waitForFunction(() => /أتممت 33/.test(document.getElementById('toast').textContent));
    assert.equal(await page.evaluate(() => localStorage.getItem('rosaryCount')), '33');
    assert.deepEqual(JSON.parse(await page.evaluate(() => localStorage.getItem('tasbeehPrefs'))), { phrase: 'الحمد لله', target: 33 });
    // Switching back to an adhkar tab restores the list.
    await page.click('#tab_morning');
    assert.ok(await page.isVisible('#adhkarGrid'));
    await page.keyboard.press('Escape');
    // The old entry point (rosaryModal) opens the new place.
    await page.evaluate(() => { const b = document.createElement('button'); b.dataset.open = 'rosaryModal'; b.id = 'legacyOpener'; document.body.append(b); });
    await page.evaluate(() => document.getElementById('legacyOpener').click());
    assert.ok(await page.locator('#adhkarModal').evaluate((d) => d.open));
    assert.equal(await page.getAttribute('#tab_tasbeeh', 'aria-selected'), 'true');
    await page.reload();
    await page.click('.nav-links [data-open="adhkarModal"]');
    await page.click('#tab_tasbeeh');
    assert.equal(await text(page, '#rosaryCounter'), '33');
    assert.equal(await text(page, '#tasbeehPhrase'), 'الحمد لله');
    await context.close();
    assert.deepEqual(errors, []);
  });

  test('axe: Hisn al-Muslim on the rosary tab', async () => {
    const context = await browser.newContext({ bypassCSP: true, reducedMotion: 'reduce' });
    await mockUpstream(context);
    const page = autoReveal(await context.newPage());
    await page.goto(site.url);
    await page.waitForSelector('#surahGrid .surah-card');
    await page.click('.nav-links [data-open="adhkarModal"]');
    await page.click('#tab_tasbeeh');
    await page.addScriptTag({ content: AXE });
    const v = await page.evaluate(async () => (await window.axe.run({ include: ['#adhkarModal'] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map((x) => x.id));
    assert.deepEqual(v, []);
    await context.close();
  });

  test('the old side-menu entry is gone; its 4-language lesson is in the academy with the diagrams and video', async () => {
    const context = await browser.newContext({ locale: 'ar', reducedMotion: 'reduce' });
    await mockUpstream(context);
    const page = autoReveal(await context.newPage());
    const errors = collectErrors(page);
    await page.goto(site.url);
    await page.waitForSelector('#surahGrid .surah-card');
    assert.equal(await page.locator('[data-open="learnPrayerModal"]').count(), 0);
    assert.equal(await page.locator('#learnSection #lessonGrid .lesson-card').count(), 18, 'the prayer curriculum has its own page, linked from the academy');
    await page.click('#learnSection [data-id="prophet-prayer"]');
    assert.equal(await text(page, '#lessonTitle'), '🕌 صفة صلاة النبي ﷺ');
    const steps = await page.locator('#lessonBody .prayer-step h3').allTextContents();
    assert.equal(steps.length, 5);
    assert.equal(steps[0], '1. الوضوء، النية، وتكبيرة الإحرام (القيام)');
    assert.equal(await page.locator('#lessonBody .prayer-step img[src^="assets/img/prayer/"]').count(), 5);
    assert.equal(await page.getAttribute('#lessonBody .video-link', 'href'), 'https://www.youtube.com/watch?v=SKQ4wPM_nOA');
    await page.click('#lessonDone');
    await page.keyboard.press('Escape');
    // The academy's prayer course lists it first; the original translations follow the language.
    await page.selectOption('#langSelect', 'en');
    await page.click('#courseGrid [data-id="prayer"]');
    assert.match(await page.locator('#courseBody .course-lesson').first().textContent(), /Prophet|النبي/);
    await page.locator('#courseBody .course-lesson').first().click();
    assert.doesNotMatch(await text(page, '#lessonBody .prayer-step h3'), /[ء-ي]{3}/, 'English step titles');
    await context.close();
    assert.deepEqual(errors, []);
  });
});
