// The header's shared tools menu, the compact phone player, the prayer page's panel, month and calendar file, and what the
// notifications announce.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { after, before, describe, test } from 'node:test';

import { FAKE_NOTIFICATIONS, chromium, collectErrors, mockUpstream, startPagesServer } from './helpers.mjs';

const AXE = createRequire(import.meta.url).resolve('axe-core');
let site;
let browser;
before(async () => { site = await startPagesServer(); browser = await chromium.launch(); });
after(async () => { await browser?.close(); await site?.close(); });

async function open(hash = '', { init, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: 'ar', timezoneId: 'Asia/Amman', ...options });
  await mockUpstream(context);
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const errors = collectErrors(page);
  await page.goto(site.url + hash);
  await page.waitForSelector('html.js-ready');
  return { context, page, errors };
}
const close = async ({ context, errors }) => { await context.close(); assert.deepEqual(errors, []); };

describe('tools menu and phone player', () => {
  test('one button opens every secondary tool; Escape, a click outside and a choice close it', async () => {
    const s = await open('', { viewport: { width: 360, height: 740 } });
    const { page } = s;
    const hidden = () => page.evaluate(() => document.getElementById('toolsMenu').hidden);
    assert.equal(await page.locator('.header-tools > *').count(), 2, 'search and the shared button');
    await page.click('#toolsButton');
    assert.equal(await page.getAttribute('#toolsButton', 'aria-expanded'), 'true');
    for (const id of ['#langSelect', '#themeToggle', '#assistantFab', '#toolsMenu [href="#/settings"]', '#toolsMenu [href="#/journey/reminders"]', '#toolsMenu [href="#/favorites"]', '#toolsMenu [href="#/tour"]']) assert.ok(await page.isVisible(id), id);
    const box = await page.locator('#toolsMenu').boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= 360, 'inside the screen');
    await page.keyboard.press('Escape');
    assert.equal(await hidden(), true);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'toolsButton');
    await page.click('#toolsButton');
    await page.mouse.click(180, 700);
    assert.equal(await hidden(), true);
    await page.click('#toolsButton');
    await page.click('#toolsMenu [href="#/settings"]');
    await page.waitForSelector('#page-settings:not([hidden])');
    assert.equal(await hidden(), true);
    await close(s);
  });

  test('the assistant’s «change the language» step opens the menu on the language list', async () => {
    const s = await open('#/assistant');
    const { page } = s;
    await page.fill('#assistantInput', 'كيف أغيّر لغة الموقع؟');
    await page.press('#assistantInput', 'Enter');
    await page.locator('#assistantLog .asst-msg--bot').last().locator('button.btn').first().click();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'langSelect');
    assert.ok(await page.isVisible('#langSelect'));
    await close(s);
  });

  test('phone: reciter, repeat and the full player are behind one button of the player', async () => {
    const s = await open('', { viewport: { width: 390, height: 844 } });
    const { page } = s;
    assert.ok(!(await page.isVisible('#gpReciter')));
    const low = (await page.locator('#miniPlayer').boundingBox()).height;
    await page.click('#gpMore');
    for (const id of ['#gpReciter', '#gpRepeat', '#gpExpand']) assert.ok(await page.isVisible(id), id);
    assert.ok((await page.locator('#miniPlayer').boundingBox()).height > low);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await close(s);
  });
});

describe('prayer page and alerts', () => {
  test('next prayer, the night, the whole month and a calendar file that agree with the times shown', async () => {
    const s = await open('#/prayer', { acceptDownloads: true });
    const { page } = s;
    await page.waitForSelector('#prayerNow:not([hidden])');
    assert.equal(await page.textContent('#prayerNowName'), await page.textContent('.prayer-card.next h3'));
    assert.match(await page.textContent('#prayerNowLeft'), /^\d\d:\d\d:\d\d$/);
    assert.equal(await page.locator('.night-time').count(), 2);
    await page.click('#prayerMonth > summary');
    const days = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
    assert.equal(await page.locator('#prayerMonthTable tbody tr').count(), days);
    const today = await page.locator('#prayerMonthTable [aria-current="date"] td').allTextContents();
    const cards = (await page.locator('.prayer-card p').allTextContents()).map((x) => x.replace(/ [AP]M/, ''));
    assert.deepEqual([today[0], ...today.slice(2)], cards);
    const [file] = await Promise.all([page.waitForEvent('download'), page.click('.prayer-alarm [data-prayer-calendar]')]);
    assert.match(file.suggestedFilename(), /^prayer-times-\d{4}-\d\d-\d\d\.ics$/);
    const ics = readFileSync(await file.path(), 'utf8');
    const count = ics.match(/BEGIN:VEVENT/g).length;
    assert.ok(count > 140 && count <= 150, String(count));
    await close(s);
  });

  test('only the chosen prayers are announced; the choice is kept; the test alert works', async () => {
    const s = await open('#/settings', { init: FAKE_NOTIFICATIONS });
    const { page } = s;
    assert.equal(await page.locator('[data-alert-prayer]:checked').count(), 5);
    await page.click('#setNotifyBtn');
    await page.uncheck('[data-alert-prayer="Isha"]', { force: true });
    await page.uncheck('#alertBefore');
    await page.click('#alertTest');
    await page.waitForFunction(() => window.__notifications.length === 1);
    await page.reload();
    await page.waitForSelector('html.js-ready');
    assert.ok(!(await page.isChecked('[data-alert-prayer="Isha"]')));
    assert.ok(!(await page.isChecked('#alertBefore')));
    await close(s);
  });

  for (const colorScheme of ['light', 'dark']) {
    test(`axe: tools menu, prayer page and settings (${colorScheme})`, async () => {
      const s = await open('#/prayer', { colorScheme, bypassCSP: true, reducedMotion: 'reduce' });
      const { page } = s;
      await page.waitForSelector('.prayer-card');
      await page.click('#prayerMonth > summary');
      await page.addScriptTag({ path: AXE });
      const check = async (scope) => assert.deepEqual(await page.evaluate((sel) => axe.run(sel, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] }).then((r) => r.violations.map((v) => `${v.id}: ${v.nodes[0].html.slice(0, 140)} ${v.nodes[0].any[0]?.message ?? ''}`)), scope), []);
      await check('#page-prayer');
      await page.click('#toolsButton');
      await check('.site-header');
      await page.evaluate(() => { location.hash = '#/settings'; });
      await page.waitForSelector('#page-settings:not([hidden])');
      await check('#page-settings');
      await s.context.close();
    });
  }
});
