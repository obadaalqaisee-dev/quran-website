// The reels page («نفحات»): moving and playing, likes/saves/comments/posts kept on the device, the Mushaf link,
// and the shared mode against the real backend (nothing public before review).
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';

import { REELS } from '../../assets/js/data/reels.js';
import { REPO, chromium, collectErrors, mockUpstream, startBackend, startPagesServer } from './helpers.mjs';

const AXE = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const VIDEO = join(REPO, 'assets/video/reels/role-models.mp4');
let browser;
let site;
before(async () => { browser = await chromium.launch(); site = await startPagesServer(); });
after(async () => { await browser?.close(); await site?.close(); });

async function open(url, { shuffled = false, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, ...options });
  if (!shuffled) await context.addInitScript(() => { Math.random = () => 0.999999; }); // leaves the clips in their written order
  await mockUpstream(context);
  const page = await context.newPage();
  page.on('dialog', (d) => d.accept());
  const errors = collectErrors(page);
  await page.goto(url);
  await page.waitForSelector('html.js-ready');
  return { context, page, errors };
}
const playing = (page) => page.evaluate(() => [...document.querySelectorAll('.reel')].filter((r) => r.querySelector('video') && !r.querySelector('video').paused).map((r) => r.dataset.id));
const waitPlaying = (page, id) => page.waitForFunction((want) => {
  const on = [...document.querySelectorAll('.reel')].filter((r) => r.querySelector('video') && !r.querySelector('video').paused);
  return on.length === 1 && on[0].dataset.id === want && on[0].querySelector('video').currentTime > 0.2;
}, id);

async function newPost(page, text, file) {
  await page.click('#reelsNew');
  await page.fill('#reelPostText', text);
  if (file) await page.setInputFiles('#reelPostVideo', file);
  await page.check('#reelPostAgree');
  await page.click('#reelPostSend');
  await page.waitForSelector('#reelPostModal', { state: 'hidden' });
}

describe('reels', () => {
  test('files exist, are web-sized, and every text has the four languages', () => {
    for (const r of REELS) {
      assert.ok(existsSync(join(REPO, r.poster)), r.poster);
      assert.ok(statSync(join(REPO, r.video)).size < 15e6, r.video);
      for (const l of ['ar', 'en', 'es', 'fr']) assert.ok(r.title[l] && r.desc[l], `${r.id} ${l}`);
    }
  });

  test('only the clip on screen plays; arrows move; leaving the page stops it; the list ends', async () => {
    const { context, page, errors } = await open(site.url);
    await page.evaluate(() => { location.hash = '#/reels'; });
    await waitPlaying(page, REELS[0].id);
    await page.focus('#reelsFeed');
    await page.keyboard.press('ArrowDown');
    await waitPlaying(page, REELS[1].id);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.evaluate(() => { location.hash = '#/adhkar'; });
    await page.waitForFunction(() => [...document.querySelectorAll('.reel video')].every((v) => v.paused));
    await page.goto(`${site.url}#/reels/${REELS[4].id}`);
    await waitPlaying(page, REELS[4].id);
    await page.focus('#reelsFeed');
    await page.keyboard.press('End');
    await page.waitForFunction(() => document.getElementById('reelsNext').disabled);
    assert.deepEqual(await playing(page), []);
    await context.close();
    assert.deepEqual(errors, []);
  });

  test('nothing starts by itself with reduced motion; a tap plays with sound and pauses a recitation', async () => {
    const { context, page } = await open(site.url, { reducedMotion: 'reduce' });
    await page.click('#miniPlay');
    await page.waitForFunction(() => !document.getElementById('audioPlayer').paused);
    await page.evaluate(() => { location.hash = '#/reels'; });
    await page.waitForTimeout(500);
    assert.deepEqual(await playing(page), []);
    await page.click('.reel:first-child .reel-tap', { position: { x: 180, y: 120 } });
    await waitPlaying(page, REELS[0].id);
    assert.deepEqual(await page.evaluate(() => [document.getElementById('audioPlayer').paused, document.querySelector('.reel video').muted]), [true, false]);
    await context.close();
  });

  test('like, save, comment and post stay on the device after a reload, and can be deleted', async () => {
    const { context, page, errors } = await open(`${site.url}#/reels`);
    const first = '.reel:first-child';
    await page.click(`${first} .reel-like`);
    await page.click(`${first} .reel-save`);
    await page.click(`${first} .reel-comments`);
    assert.match(await page.textContent('#reelCommentNote'), /هذا الجهاز فقط/);
    await page.fill('#reelCommentText', '<img src=x onerror=alert(1)>');
    await page.click('#reelCommentSend');
    await page.waitForSelector('.comment-text');
    assert.equal(await page.textContent('.comment-text'), '<img src=x onerror=alert(1)>');
    await page.click('#reelCommentsModal [data-close]');
    await newPost(page, 'منشور بفيديو', VIDEO);
    await page.waitForFunction(() => document.querySelector('.reel:first-child video')?.readyState >= 1);
    await page.reload();
    await page.waitForSelector('html.js-ready');
    assert.equal(await page.getAttribute(`${first} .reel-like`, 'aria-pressed'), 'true');
    assert.equal(await page.textContent(`${first} .reel-comments .reel-count`), '1');
    await page.click('[data-filter="saved"]');
    assert.equal(await page.locator('.reel[data-id]').count(), 1);
    await page.click('[data-filter="community"]');
    await page.waitForFunction(() => document.querySelector('.reel:first-child video')?.readyState >= 1);
    await page.click(`${first} .reel-rail .reel-act:last-child`);
    await page.waitForFunction(() => !document.querySelector('.reel[data-id]'));
    await context.close();
    assert.deepEqual(errors, []);
  });

  test('a wrong file is refused; corrupt stored data does not break the page', async () => {
    const { context, page, errors } = await open(`${site.url}#/reels`);
    await page.click('#reelsNew');
    await page.setInputFiles('#reelPostVideo', { name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('x') });
    assert.ok(await page.textContent('#reelPostError'));
    await page.evaluate(() => localStorage.setItem('reelsData', '{"likes":5,"posts":[null,{"id":3}],"comments":{"reel-sharia":"x"}}'));
    await page.reload();
    await page.waitForSelector('html.js-ready');
    assert.equal(await page.locator('.reel[data-id]').count(), REELS.length);
    await context.close();
    assert.deepEqual(errors, []);
  });

  test('the order is new each time the site is opened, and stays during the visit', async () => {
    const { context, page, errors } = await open(`${site.url}#/reels`, { shuffled: true, reducedMotion: 'reduce' });
    const order = () => page.evaluate(() => [...document.querySelectorAll('.reel[data-id]')].map((r) => r.dataset.id));
    const seen = [];
    for (let i = 0; i < 3; i += 1) {
      const now = await order();
      assert.deepEqual([...now].sort(), REELS.map((r) => r.id).sort(), 'every clip, once');
      assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('#homeReels a')].map((x) => x.getAttribute('href').split('/').pop())), now, 'the home page has the same order');
      assert.equal(now.indexOf('reel-pray-2'), now.indexOf('reel-pray-1') + 1, 'the second part follows the first');
      await page.evaluate(() => { location.hash = '#/home'; });
      await page.waitForSelector('#page-home:not([hidden])');
      await page.evaluate(() => { location.hash = '#/reels'; });
      await page.waitForSelector('#page-reels:not([hidden])');
      assert.deepEqual(await order(), now);
      seen.push(now.join());
      await page.reload();
      await page.waitForSelector('html.js-ready');
    }
    assert.equal(new Set(seen).size, 3);
    await context.close();
    assert.deepEqual(errors, []);
  });

  test('a clip opens its ayahs in the Mushaf', async () => {
    const { context, page } = await open(`${site.url}#/reels/reel-sharia`);
    assert.match(await page.textContent('[data-id="reel-sharia"] .reel-quran'), /\S+ 18$/);
    assert.doesNotMatch(await page.textContent('#reelsFeed'), /undefined/);
    await page.click('[data-id="reel-sharia"] .reel-quran');
    await page.waitForSelector('#page-quran:not([hidden]) #ayah-17');
    await context.close();
  });

  test('accessibility: the page and its dialogs, light and dark', async () => {
    for (const colorScheme of ['light', 'dark']) {
      const { context, page } = await open(`${site.url}#/reels`, { bypassCSP: true, colorScheme, reducedMotion: 'reduce' });
      await page.addScriptTag({ content: AXE });
      const check = async (selector) => {
        const found = await page.evaluate((s) => window.axe.run(s, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] }), selector);
        assert.deepEqual(found.violations.map((v) => `${v.id}: ${v.nodes[0].html}`), [], `${selector} ${colorScheme}`);
      };
      await check('#page-reels');
      await page.click('#reelsNew');
      await check('#reelPostModal');
      await page.click('#reelPostModal [data-close]');
      await page.click('.reel:first-child .reel-comments');
      await page.waitForSelector('#reelCommentList li');
      await check('#reelCommentsModal');
      await context.close();
    }
  });
});

describe('reels with the community backend', () => {
  const KEY = 'e2e-review-key-0123456789';
  let backend;
  before(async () => {
    backend = await startBackend({ port: 8791, env: { COMMUNITY_ADMIN_TOKEN: KEY, COMMUNITY_DIR: mkdtempSync(join(tmpdir(), 'community-')), SERVE_STATIC: 'true' } });
  });
  after(() => backend?.close());

  test('a video post and a comment reach other visitors only after the owner approves them', async () => {
    const url = `${backend.url}/#/reels`;
    const author = await open(url);
    await author.page.waitForFunction(() => document.querySelectorAll('.reel[data-id]').length > 0);
    await newPost(author.page, 'منشور مشترك', VIDEO);
    const post = '[data-id="post-1"]';
    assert.match(await author.page.textContent(`${post} .reel-tags`), /بانتظار المراجعة/);

    const reader = await open(url);
    await reader.page.waitForTimeout(800);
    assert.equal(await reader.page.locator(post).count(), 0);

    const owner = await open(`${backend.url}/#/reels/review`);
    await owner.page.fill('#reelReviewKey', KEY);
    await owner.page.click('#reelReviewForm button');
    await owner.page.click('#reelReviewList .btn-soft >> nth=0');
    await owner.page.waitForFunction(() => document.querySelector('#reelReviewList video')?.readyState >= 1);
    await owner.page.click('#reelReviewList .btn-primary');
    await owner.page.waitForFunction(() => !document.querySelector('#reelReviewList li'));

    await reader.page.goto(`${backend.url}/?again#/reels/post-1`);
    await reader.page.waitForFunction((s) => document.querySelector(`${s} video`)?.readyState >= 1, post);
    await reader.page.click(`${post} .reel-like`);
    await reader.page.waitForSelector(`${post} .reel-like[aria-pressed="true"]`);
    await reader.page.click(`${post} .reel-comments`);
    await reader.page.fill('#reelCommentText', 'جزاك الله خيرا');
    await reader.page.click('#reelCommentSend');
    await reader.page.waitForSelector('.comment-badge');

    await author.page.reload();
    await author.page.waitForFunction((s) => document.querySelector(`${s} .reel-count`)?.textContent === '1', post);
    await author.page.click(`${post} .reel-comments`);
    await author.page.waitForSelector('#reelCommentList .muted');
    assert.equal(await author.page.locator('.comment-text').count(), 0, 'the comment still waits for review');
    for (const s of [author, reader, owner]) { await s.context.close(); assert.deepEqual(s.errors, []); }
  });
});
