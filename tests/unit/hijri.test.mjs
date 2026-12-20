// Hijri calendar helpers: conversion with the browser's calendar data, month grids, occasions and their limits.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { CALENDARS, OCCASIONS, dueReminders, hijriOf, monthOf, occasionsOn } = await import('../../assets/js/features/hijri-calendar.js');

test('Umm al-Qura conversion of known dates', () => {
  assert.deepEqual(hijriOf(new Date(2026, 11, 20)), { year: 1448, month: 7, day: 11 });
  assert.deepEqual(hijriOf(new Date(2025, 2, 1)), { year: 1446, month: 9, day: 1 }); // 1 Ramadan 1446 (Umm al-Qura)
});

test('the adjustment shifts the Hijri date by whole days', () => {
  const d = new Date(2026, 11, 20);
  assert.equal(hijriOf(d, CALENDARS[0], 1).day, 12);
  assert.equal(hijriOf(d, CALENDARS[0], -1).day, 10);
});

test('the calendars can differ (calculated dates are conventions)', () => {
  const days = new Set();
  for (let i = 0; i < 60; i += 1) {
    const d = new Date(2026, 0, 1 + i);
    days.add(CALENDARS.map((c) => hijriOf(d, c).day).join('|'));
  }
  assert.ok([...days].some((k) => new Set(k.split('|')).size > 1), 'some days differ between conventions');
});

test('a month has 29 or 30 consecutive days starting at 1', () => {
  for (const cal of CALENDARS) {
    const m = monthOf(new Date(2026, 5, 1), cal, 0);
    assert.ok(m.length === 29 || m.length === 30, `${cal}: ${m.length}`);
    assert.deepEqual(m.map((x) => x.hijri.day), Array.from({ length: m.length }, (_, i) => i + 1));
  }
});

test('occasions by Hijri date; 13 Dhu al-Hijjah is a day of Tashreeq, not a White Day', () => {
  const ids = (month, day) => occasionsOn({ month, day }).map((o) => o.id).sort();
  assert.deepEqual(ids(9, 1), ['ramadan']);
  assert.deepEqual(ids(12, 9), ['arafah']);
  assert.deepEqual(ids(12, 10), ['eid_adha']);
  assert.deepEqual(ids(1, 10), ['ashura']);
  assert.deepEqual(ids(4, 14), ['white_days']);
  assert.deepEqual(ids(12, 13), ['tashreeq']);
  assert.deepEqual(ids(12, 14), ['white_days']);
  assert.ok(OCCASIONS.find((o) => o.id === 'mawlid').note, 'Mawlid carries a caution note');
});

test('reminders: today and tomorrow, once a day', () => {
  // 30 Sha'ban 1446 → tomorrow 1 Ramadan (Umm al-Qura: 28 Feb 2025).
  const now = new Date(2025, 1, 28, 9);
  assert.deepEqual(dueReminders(now, { ids: ['ramadan'] }, { calendar: CALENDARS[0], adjust: 0 }), [{ id: 'ramadan', when: 'tomorrow' }]);
  assert.deepEqual(dueReminders(now, { ids: ['ramadan'], last: '2025-02-28' }, { calendar: CALENDARS[0], adjust: 0 }), []);
  assert.deepEqual(dueReminders(now, { ids: [] }, { calendar: CALENDARS[0], adjust: 0 }), []);
});
