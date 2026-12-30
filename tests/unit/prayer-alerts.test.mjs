// Prayer notifications: which are wanted, never sent twice; the calendar file; the night's middle and last third.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { claimAlert, cleanAlerts, loadAlerts, nightTimes, prayerCalendar, updateAlerts } = await import('../../assets/js/core/prayer-alerts.js');
beforeEach(() => store.clear());

test('defaults: every prayer, both notices, no sound; damaged data never breaks it', () => {
  const defaults = { off: [], before: true, now: true, sound: false, sent: [] };
  for (const raw of [null, 5, [], 'x', { off: 'Fajr', sent: 3 }]) assert.deepEqual(cleanAlerts(raw), defaults);
  assert.deepEqual(cleanAlerts({ off: ['Isha', 'Lunch'], sent: [1, 'a'] }), { ...defaults, off: ['Isha'], sent: ['a'] });
});

test('a notice is sent once, also after a reload, and only when it is wanted', () => {
  assert.equal(claimAlert('Dhuhr', '2026-12-30', 'before'), true);
  assert.equal(claimAlert('Dhuhr', '2026-12-30', 'before'), false);
  assert.equal(claimAlert('Dhuhr', '2026-12-30', 'now'), true);
  assert.equal(claimAlert('Dhuhr', '2026-12-31', 'before'), true);
  updateAlerts({ off: ['Asr'], before: false });
  assert.equal(claimAlert('Asr', '2026-12-30', 'now'), false);
  assert.equal(claimAlert('Isha', '2026-12-30', 'before'), false);
  assert.equal(claimAlert('Isha', '2026-12-30', 'now'), true);
  for (let i = 0; i < 60; i += 1) claimAlert('Fajr', `d${i}`, 'now');
  assert.ok(loadAlerts().sent.length <= 24);
});

test('calendar file: UTC times, alarms before and at the time, escaped and folded lines', () => {
  const events = [{ key: 'Fajr', title: 'صلاة الفجر', at: new Date('2026-12-30T03:09:00Z') }];
  const ics = prayerCalendar(events, { name: 'مواقيت، الصلاة', place: 'Amman, Jordan', before: 10, now: new Date('2026-12-29T00:00:00Z') });
  assert.match(ics, /^BEGIN:VCALENDAR\r\n[\s\S]*END:VCALENDAR\r\n$/);
  assert.match(ics, /DTSTART:20261230T030900Z/);
  assert.match(ics, /UID:fajr-20261230@quran-website/);
  assert.match(ics, /LOCATION:Amman\\, Jordan/);
  assert.deepEqual(ics.match(/TRIGGER:[^\r]+/g), ['TRIGGER:-PT10M', 'TRIGGER:PT0M']);
  const long = prayerCalendar([{ ...events[0], title: 'صلاة '.repeat(40) }], { name: 'x', now: new Date(0) });
  for (const line of long.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.ok(long.replace(/\r\n /g, '').includes('صلاة '.repeat(40)));
});

test('the night is counted from Maghrib to Fajr', () => {
  const { midnight, lastThird } = nightTimes(new Date('2026-12-30T15:00:00Z'), new Date('2026-12-31T03:00:00Z'));
  assert.equal(midnight.toISOString(), '2026-12-30T21:00:00.000Z');
  assert.equal(lastThird.toISOString(), '2026-12-30T23:00:00.000Z');
});
