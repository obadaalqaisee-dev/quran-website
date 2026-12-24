// On-device prayer-time calculation, validation, cross-check, Qibla bearing and location helpers
// (docs/prayer_times_accuracy_audit.md). Reference values are astronomical facts that can be checked
// independently; none of them is an official timetable (see the audit for the official comparison status).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  crossCheck, distanceToKaaba, prayerTimesFor, qiblaBearing, sunPosition, julianDay, validCoordinates, validTimings, zoneOffsetHours,
} from '../../assets/js/core/prayer-calc.js';
import { JORDAN_CITIES, choosablePlaces, nearestPlace, placeById } from '../../assets/js/core/prayer-regions.js';

const mins = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
const AMMAN = { latitude: 31.9539, longitude: 35.9106, zone: 'Asia/Amman' };

test('equation of time: the known extremes (≈ −14 min mid-February, ≈ +16 min early November)', () => {
  const feb = sunPosition(julianDay(2026, 2, 11) + 0.5).equation * 60;
  const nov = sunPosition(julianDay(2026, 11, 3) + 0.5).equation * 60;
  assert.ok(feb > -15 && feb < -13.5, `February ${feb}`);
  assert.ok(nov > 16 && nov < 17, `November ${nov}`);
});

test('solar noon at Greenwich follows the equation of time', () => {
  const g = (m, d) => prayerTimesFor({ latitude: 51.4779, longitude: 0, zone: 'UTC', date: { year: 2026, month: m, day: d } }).timings.Dhuhr;
  assert.equal(g(2, 11), '12:14');
  assert.equal(g(11, 3), '11:44');
});

test('Jordan: UTC+3 all year since 2022 (no daylight saving), UTC+2 in winter before', () => {
  assert.equal(zoneOffsetHours('Asia/Amman', new Date('2026-01-15T10:00:00Z')), 3);
  assert.equal(zoneOffsetHours('Asia/Amman', new Date('2026-07-15T10:00:00Z')), 3);
  assert.equal(zoneOffsetHours('Asia/Amman', new Date('2021-01-15T10:00:00Z')), 2);
  const jan2026 = prayerTimesFor({ ...AMMAN, date: { year: 2026, month: 1, day: 15 }, method: 23 }).timings;
  const jan2021 = prayerTimesFor({ ...AMMAN, date: { year: 2021, month: 1, day: 15 }, method: 23 }).timings;
  assert.equal(mins(jan2026.Dhuhr) - mins(jan2021.Dhuhr), 60, 'same sun, one hour later on the clock');
});

test('Amman across the seasons: complete, ordered, plausible, and Fajr/Isha at 18° (Ministry of Awqaf convention)', () => {
  for (const [m, d] of [[1, 15], [3, 20], [6, 21], [9, 23], [12, 20]]) {
    const r = prayerTimesFor({ ...AMMAN, date: { year: 2026, month: m, day: d }, method: 23 });
    assert.ok(validTimings(r.timings), `${m}-${d} ${JSON.stringify(r.timings)}`);
    assert.equal(r.highLatitude, false);
    const t = r.timings;
    // Solar noon in Amman is between 12:27 and 12:52 on Jordan's clock all year.
    assert.ok(mins(t.Dhuhr) >= mins('12:27') && mins(t.Dhuhr) <= mins('12:52'), `${m}-${d} Dhuhr ${t.Dhuhr}`);
    // At 32°N the 18° twilight lasts between 75 and 105 minutes.
    const dawn = mins(t.Sunrise) - mins(t.Fajr);
    const dusk = mins(t.Isha) - mins(t.Maghrib);
    assert.ok(dawn >= 75 && dawn <= 105 && dusk >= 75 && dusk <= 105, `${m}-${d} twilight ${dawn}/${dusk}`);
  }
  const june = prayerTimesFor({ ...AMMAN, date: { year: 2026, month: 6, day: 21 }, method: 23 }).timings;
  const dec = prayerTimesFor({ ...AMMAN, date: { year: 2026, month: 12, day: 21 }, method: 23 }).timings;
  assert.ok(mins(june.Maghrib) - mins(june.Sunrise) > mins(dec.Maghrib) - mins(dec.Sunrise) + 150, 'long summer days');
});

test('other Jordanian cities: Aqaba (south-west) has a later noon than Mafraq (north-east)', () => {
  const date = { year: 2026, month: 4, day: 1 };
  const at = (id) => { const p = placeById(id); return prayerTimesFor({ latitude: p.latitude, longitude: p.longitude, zone: p.zone, date, method: 23 }).timings; };
  assert.ok(mins(at('jo-aqaba').Dhuhr) > mins(at('jo-mafraq').Dhuhr));
  for (const p of JORDAN_CITIES) assert.ok(validTimings(at(p.id)), p.id);
});

test('Asr: the Hanafi time (shadow twice the length) is later than the standard one', () => {
  const date = { year: 2026, month: 3, day: 1 };
  const std = prayerTimesFor({ ...AMMAN, date, school: 0 }).timings.Asr;
  const han = prayerTimesFor({ ...AMMAN, date, school: 1 }).timings.Asr;
  assert.ok(mins(han) - mins(std) >= 40 && mins(han) - mins(std) <= 90, `${std} → ${han}`);
});

test('fixed-interval Isha (Umm al-Qura: 90 minutes after Maghrib)', () => {
  const r = prayerTimesFor({ latitude: 21.4225, longitude: 39.8262, zone: 'Asia/Riyadh', date: { year: 2026, month: 5, day: 1 }, method: 4 });
  assert.equal(mins(r.timings.Isha) - mins(r.timings.Maghrib), 90);
});

test('daylight-saving transition: London Dhuhr moves one hour on the clock on 29 March 2026', () => {
  const at = (d) => prayerTimesFor({ latitude: 51.5074, longitude: -0.1278, zone: 'Europe/London', date: { year: 2026, month: 3, day: d } }).timings.Dhuhr;
  const diff = mins(at(29)) - mins(at(28));
  assert.ok(diff >= 59 && diff <= 61, `${at(28)} → ${at(29)}`);
});

test('high latitudes: no 18° twilight in a London summer → the angle-based rule, flagged', () => {
  const r = prayerTimesFor({ latitude: 51.5074, longitude: -0.1278, zone: 'Europe/London', date: { year: 2026, month: 6, day: 21 }, method: 3 });
  assert.equal(r.highLatitude, true);
  assert.ok(validTimings(r.timings), JSON.stringify(r.timings));
});

test('southern hemisphere and far east: Sydney in summer (UTC+11) is ordered and Isha before midnight', () => {
  const r = prayerTimesFor({ latitude: -33.8688, longitude: 151.2093, zone: 'Australia/Sydney', date: { year: 2026, month: 1, day: 10 }, method: 3 });
  assert.ok(validTimings(r.timings), JSON.stringify(r.timings));
  assert.ok(mins(r.timings.Dhuhr) > mins('12:50') && mins(r.timings.Dhuhr) < mins('13:15'), r.timings.Dhuhr);
});

test('invalid coordinates are refused, (0, 0) included (a typical "no location" value)', () => {
  for (const [lat, lng] of [[91, 0], [0, 181], [NaN, 1], [0, 0], [-91, 10]]) {
    assert.equal(validCoordinates(lat, lng), false, `${lat},${lng}`);
    assert.throws(() => prayerTimesFor({ latitude: lat, longitude: lng, zone: 'UTC', date: { year: 2026, month: 1, day: 1 } }));
  }
  assert.equal(validCoordinates(31.95, 35.91), true);
});

test('validTimings: complete, HH:MM, ordered; only Maghrib or Isha may pass midnight, once', () => {
  const ok = { Fajr: '05:36', Sunrise: '07:08', Dhuhr: '12:22', Asr: '15:16', Maghrib: '17:35', Isha: '19:05' };
  assert.ok(validTimings(ok));
  assert.ok(validTimings({ ...ok, Isha: '00:20' }));
  assert.ok(validTimings({ Fajr: '02:04', Sunrise: '02:55', Dhuhr: '13:30', Asr: '18:23', Maghrib: '00:04', Isha: '00:52' }), 'Reykjavik, 21 June');
  assert.equal(validTimings({ ...ok, Maghrib: '09:00' }), false, 'not a sunset after midnight');
  for (const bad of [{ ...ok, Isha: undefined }, { ...ok, Fajr: '5:36' }, { ...ok, Asr: '11:00' }, { ...ok, Fajr: 'unde' }, { ...ok, Maghrib: '24:10' }, null]) {
    assert.equal(validTimings(bad), false, JSON.stringify(bad));
  }
});

test('crossCheck: only convention-independent times; a wrong time zone is caught', () => {
  const local = prayerTimesFor({ ...AMMAN, date: { year: 2026, month: 6, day: 21 }, method: 23 }).timings;
  assert.equal(crossCheck(local, local, { method: 23 }).ok, true);
  const otherFajr = { ...local, Fajr: '03:20', Isha: '22:10' }; // another Fajr/Isha convention: not a fault
  assert.equal(crossCheck(otherFajr, local, { method: 23 }).ok, true);
  const shifted = Object.fromEntries(Object.entries(local).map(([k, v]) => [k, `${String((Number(v.slice(0, 2)) + 23) % 24).padStart(2, '0')}${v.slice(2)}`]));
  const r = crossCheck(shifted, local, { method: 23 });
  assert.equal(r.ok, false);
  assert.equal(r.worst.minutes, 60);
});

test('Qibla: great-circle bearings match published values; distance to the Kaaba', () => {
  assert.equal(qiblaBearing(40.7128, -74.006).toFixed(1), '58.5'); // New York
  assert.equal(qiblaBearing(51.5074, -0.1278).toFixed(1), '119.0'); // London
  assert.equal(qiblaBearing(-6.2088, 106.8456).toFixed(0), '295'); // Jakarta
  const amman = qiblaBearing(31.9539, 35.9106);
  assert.ok(amman > 160 && amman < 161.5, `Amman ${amman}`); // south-south-east
  assert.ok(Math.abs(distanceToKaaba(31.9539, 35.9106) - 1234) < 5);
  assert.ok(distanceToKaaba(21.422487, 39.826206) < 0.01);
});

test('location helpers: Jordanian cities, nearest place for a GPS position, saved ids', () => {
  assert.equal(JORDAN_CITIES.length, 12);
  assert.ok(JORDAN_CITIES.every((p) => p.zone === 'Asia/Amman' && p.country === 'JO'));
  assert.equal(nearestPlace(32.56, 35.86).place.id, 'jo-irbid');
  assert.equal(nearestPlace(29.53, 35.0).place.id, 'jo-aqaba');
  assert.equal(nearestPlace(24.7, 46.7).place.country, 'SA');
  assert.equal(placeById('jo-karak').city_en, 'Karak');
  assert.equal(placeById('tz-Africa/Cairo').country, 'EG');
  assert.equal(placeById('nope'), null);
  assert.equal(placeById('tz-Nowhere/City'), null);
  const { jordan, others } = choosablePlaces();
  assert.equal(jordan.length, 12);
  assert.ok(!others.some((p) => p.country === 'JO'));
  assert.equal(new Set(others.map((p) => p.id)).size, others.length);
});

test('Jordan: the on-device method-23 calculation agrees with aladhan.com method 23 (36 recorded samples, 2026)', async () => {
  // tests/fixtures/aladhan-jordan-method23-2026.json: responses of api.aladhan.com retrieved on 2026-12-20 for Amman,
  // Irbid and Aqaba, one date per month. A third-party reference, not the Ministry's official timetable.
  // Tolerance: 2 minutes = the two models' independent rounding to the minute plus their solar-position differences
  // (observed: 186 of 216 times identical, 29 at ±1 min, 1 at 2 min).
  const { readFileSync } = await import('node:fs');
  const ref = JSON.parse(readFileSync(new URL('../fixtures/aladhan-jordan-method23-2026.json', import.meta.url), 'utf8'));
  assert.equal(ref.samples.length, 36);
  let identical = 0;
  for (const s of ref.samples) {
    assert.equal(s.timezone, 'Asia/Amman', `${s.city} ${s.date}`);
    const [year, month, day] = s.date.split('-').map(Number);
    const local = prayerTimesFor({ latitude: s.latitude, longitude: s.longitude, zone: 'Asia/Amman', date: { year, month, day }, method: 23, asService: true }).timings; // aladhan’s own convention
    assert.equal(mins(s.timings.Maghrib) - mins(s.timings.Sunset), 5, 'method 23: Maghrib = sunset + 5 min');
    for (const k of ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']) {
      const diff = Math.abs(mins(s.timings[k]) - mins(local[k]));
      assert.ok(diff <= 2, `${s.city} ${s.date} ${k}: aladhan ${s.timings[k]} vs local ${local[k]}`);
      if (diff === 0) identical += 1;
    }
  }
  assert.ok(identical >= 180, `identical ${identical}/216`);
});
