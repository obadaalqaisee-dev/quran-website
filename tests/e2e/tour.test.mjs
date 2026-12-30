// The video tour page: files, subtitle choice in step with the interface language, chapters, one voice at a time.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { after, before, describe, test } from 'node:test';

import { TOUR_CHAPTERS } from '../../assets/js/data/tour.js';
import { REPO, chromium, collectErrors, mockUpstream, startPagesServer } from './helpers.mjs';

let browser;
let site;
before(async () => { browser = await chromium.launch(); site = await startPagesServer(); });
after(async () => { await browser?.close(); await site?.close(); });

const showing = (page) => page.evaluate(() => [...document.getElementById('tourVideo').textTracks].filter((t) => t.mode === 'showing').map((t) => t.language));

describe('video tour', () => {
  test('files exist; the three subtitle files have the same cues; chapters are ordered and translated', () => {
    for (const f of ['tour.mp4', 'poster.webp']) assert.ok(existsSync(`${REPO}/assets/video/tour/${f}`), f);
    const times = (l) => [...readFileSync(`${REPO}/assets/video/tour/${l}.vtt`, 'utf8').matchAll(/^(\S+) --> (\S+)/gm)].map((m) => m[0]);
    assert.ok(times('en').length > 30);
    assert.deepEqual(times('ar'), times('en'));
    assert.deepEqual(times('es'), times('en'));
    TOUR_CHAPTERS.forEach((c, i) => {
      assert.ok(i === 0 ? c.at === 0 : c.at > TOUR_CHAPTERS[i - 1].at);
      for (const l of ['ar', 'en', 'es', 'fr']) assert.ok(c[l], `${c.at} ${l}`);
    });
  });

  test('opened from the sidebar; subtitles follow the language until the visitor chooses; cues load', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await mockUpstream(context);
    const page = await context.newPage();
    const errors = collectErrors(page);
    await page.goto(site.url);
    await page.click('.side-link[data-route="tour"]');
    await page.waitForSelector('#page-tour:not([hidden]) #tourVideo');
    assert.deepEqual(await showing(page), ['ar']);
    await page.waitForFunction(() => [...document.getElementById('tourVideo').textTracks].find((t) => t.language === 'ar').cues?.length > 30);
    const language = async (l) => { await page.click('#toolsButton'); await page.selectOption('#langSelect', l); await page.keyboard.press('Escape'); };
    await language('es');
    assert.deepEqual(await showing(page), ['es']);
    assert.equal(await page.textContent('.tour-chapter >> nth=0 >> span'), TOUR_CHAPTERS[0].es);
    await page.click('[data-sub="en"]');
    await language('ar');
    assert.deepEqual(await showing(page), ['en'], 'the visitor’s choice is kept');
    assert.equal(await page.getAttribute('[data-sub="en"]', 'aria-pressed'), 'true');
    await page.click('[data-sub=""]');
    assert.deepEqual(await showing(page), []);
    assert.equal(await page.locator('.tour-chapter').count(), TOUR_CHAPTERS.length);
    // A chapter starts the video at its time, even before anything was loaded.
    await page.click('.tour-chapter >> nth=2');
    await page.waitForFunction((at) => { const v = document.getElementById('tourVideo'); return !v.paused && v.currentTime >= at && v.currentTime < at + 10; }, TOUR_CHAPTERS[2].at);
    await page.waitForSelector('li:nth-child(3) > .tour-chapter[aria-current="true"]');
    await context.close();
    assert.deepEqual(errors, []);
  });

  test('starting the tour pauses a recitation', async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 800 } });
    await mockUpstream(context);
    const page = await context.newPage();
    await page.goto(`${site.url}#/tour`);
    await page.click('#miniPlay');
    await page.waitForFunction(() => !document.getElementById('audioPlayer').paused);
    await page.evaluate(() => document.getElementById('tourVideo').dispatchEvent(new Event('play')));
    await page.waitForFunction(() => document.getElementById('audioPlayer').paused);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal overflow on a phone');
    await context.close();
  });

  test('the home page opens with the video on the first screen; it plays there and stops when leaving', async () => {
    for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
      const context = await browser.newContext({ viewport });
      await mockUpstream(context);
      const page = await context.newPage();
      const errors = collectErrors(page);
      await page.goto(site.url);
      await page.waitForSelector('html.js-ready');
      const box = await page.locator('#homeTourVideo').boundingBox();
      assert.ok(box.y >= 0 && box.y + box.height < viewport.height - 136, `visible without scrolling at ${viewport.width}px: ${JSON.stringify(box)}`);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.click('#homeTourPlay');
      await page.waitForFunction(() => document.getElementById('homeTourVideo').currentTime > 0.5);
      assert.ok(await page.isHidden('#homeTourPlay'));
      assert.deepEqual(await page.evaluate(() => [...document.getElementById('homeTourVideo').textTracks].filter((t) => t.mode === 'showing').map((t) => t.language)), ['ar']);
      await page.evaluate(() => { location.hash = '#/adhkar'; });
      await page.waitForFunction(() => document.getElementById('homeTourVideo').paused);
      await context.close();
      assert.deepEqual(errors, []);
    }
  });
});
