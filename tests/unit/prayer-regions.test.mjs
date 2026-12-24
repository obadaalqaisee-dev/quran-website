// Regional prayer-time settings: method by country, Asr school, time-zone regions and the place's wall clock.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  COUNTRY_METHOD, METHODS, calculationFor, methodForCountry, regionForZone, schoolForCountry, wallClock,
} from '../../assets/js/core/prayer-regions.js';
import { nextPrayer } from '../../assets/js/features/prayer.js';
import { PRAYER_STRINGS } from '../../assets/js/data/translations-prayer.js';

test('each country follows its official authority (aladhan.com method ids)', () => {
  const expected = { SA: 4, AE: 16, KW: 9, QA: 10, JO: 23, PS: 23, EG: 5, TN: 18, DZ: 19, MA: 21, TR: 13, PK: 1, MY: 17, SG: 11, ID: 20, RU: 14, FR: 12, US: 2, GB: 15, IR: 3 };
  for (const [cc, id] of Object.entries(expected)) assert.equal(methodForCountry(cc), id, cc);
  assert.equal(methodForCountry('ZZ'), 3, 'unknown country → Muslim World League');
  for (const id of Object.values(COUNTRY_METHOD)) assert.ok(METHODS.includes(id), `method ${id} offered in the settings`);
  assert.ok(!METHODS.includes(6), 'aladhan.com has no method 6');
  assert.equal(new Set(METHODS).size, METHODS.length);
});

test('Hanafi Asr in South and Central Asia, the standard Asr elsewhere', () => {
  for (const cc of ['PK', 'IN', 'BD', 'AF', 'UZ']) assert.equal(schoolForCountry(cc), 1, cc);
  for (const cc of ['SA', 'EG', 'JO', 'PS', 'MA', 'TR', 'MY', 'US']) assert.equal(schoolForCountry(cc), 0, cc);
});

test('the settings override the region; "auto" follows it', () => {
  assert.deepEqual(calculationFor('PK', {}), { method: 1, school: 1 });
  assert.deepEqual(calculationFor('PK', { prayerMethod: 'auto', asrSchool: 'auto' }), { method: 1, school: 1 });
  assert.deepEqual(calculationFor('PK', { prayerMethod: 3, asrSchool: 0 }), { method: 3, school: 0 });
  assert.deepEqual(calculationFor(null, { prayerMethod: 'auto', asrSchool: 'auto' }), { method: 3, school: 0 });
  assert.deepEqual(calculationFor('SA', { prayerMethod: 0, asrSchool: 'auto' }), { method: 0, school: 0 });
});

test('time zones map to a country and a plausible reference city', async () => {
  assert.deepEqual(regionForZone('Asia/Riyadh'), { zone: 'Asia/Riyadh', country: 'SA', latitude: 24.7136, longitude: 46.6753, city_ar: 'الرياض', city_en: 'Riyadh' });
  assert.equal(regionForZone('Asia/Hebron').country, 'PS');
  assert.equal(regionForZone('Asia/Jerusalem').city_ar, 'القدس');
  assert.equal(regionForZone('UTC'), null);
  assert.equal(regionForZone(null), null);
  // Every zone in the table resolves in this runtime, so wallClock never silently falls back.
  const src = (await import('node:fs')).readFileSync(new URL('../../assets/js/core/prayer-regions.js', import.meta.url), 'utf8');
  for (const [, zone] of src.matchAll(/^\s+'([A-Za-z_]+\/[A-Za-z_/]+)': \['/gm)) {
    const r = regionForZone(zone);
    assert.ok(r && Math.abs(r.latitude) <= 90 && Math.abs(r.longitude) <= 180, zone);
    assert.doesNotThrow(() => new Intl.DateTimeFormat('en', { timeZone: zone }), zone);
  }
});

test('wallClock gives the time of the place; the next prayer is computed on it', () => {
  const now = new Date(Date.UTC(2026, 11, 18, 9, 0, 0)); // 09:00 UTC
  const riyadh = wallClock('Asia/Riyadh', now);
  assert.deepEqual([riyadh.getHours(), riyadh.getMinutes(), riyadh.getDate()], [12, 0, 18]);
  const karachi = wallClock('Asia/Karachi', now);
  assert.equal(karachi.getHours(), 14);
  const ny = wallClock('America/New_York', now); // UTC-5 in December
  assert.deepEqual([ny.getHours(), ny.getDate()], [4, 18]);
  const timings = { Fajr: '04:50', Dhuhr: '12:22', Asr: '15:20', Maghrib: '17:45', Isha: '19:15' };
  const n = nextPrayer(timings, riyadh);
  assert.equal(n.key, 'Dhuhr');
  assert.equal((n.time - riyadh) / 60000, 22);
});

test('every new prayer string exists in the four languages, with every method named', () => {
  const keys = Object.keys(PRAYER_STRINGS.ar);
  for (const lang of ['en', 'es', 'fr']) assert.deepEqual(Object.keys(PRAYER_STRINGS[lang]).sort(), [...keys].sort(), lang);
  for (const id of METHODS) for (const lang of ['ar', 'en', 'es', 'fr']) assert.ok(PRAYER_STRINGS[lang][`pm_${id}`], `${lang} pm_${id}`);
  for (const lang of ['ar', 'en', 'es', 'fr']) {
    assert.match(PRAYER_STRINGS[lang].prayer_loc_zone, /\{city\}.*\{country\}/);
    assert.match(PRAYER_STRINGS[lang].prayer_method_info, /\{method\}.*\{asr\}/);
  }
});
