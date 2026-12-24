// Verification of the prayer-time engine for the whole world. References, none of which shares code with the site:
//   * tests/fixtures/sun-events-jpl-de421.json — sun events from NASA/JPL's DE421 ephemeris;
//   * tests/fixtures/published-timetables.json — times published by, or attributed to, prayer-time authorities.
// Results and limits are written up in docs/prayer_times_verification.md.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import tzlookup from '../../assets/vendor/tz-lookup.js';
import {
  CONVENTIONS, HIGH_LATITUDE_RULES, ORDER, cleanAdjustments, isRamadan, prayerTimesFor, validTimings, zoneOffsetHours,
} from '../../assets/js/core/prayer-calc.js';
import { _useSources, cleanPlace, describePosition, searchCities } from '../../assets/js/core/prayer-places.js';
import { COUNTRY_METHOD, METHODS, calculationFor, nearestPlace, placeById, choosablePlaces } from '../../assets/js/core/prayer-regions.js';

const json = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const jpl = json('../fixtures/sun-events-jpl-de421.json');
const published = json('../fixtures/published-timetables.json');
const cities = json('../../assets/data/cities.json');
const countries = json('../../assets/data/zone-countries.json');
const borders = json('../../assets/data/zone-borders.json');
_useSources({ cities, countries, borders, lookup: tzlookup });

const civil = (iso) => { const [year, month, day] = iso.split('-').map(Number); return { year, month, day }; };
const PLACES = Object.entries(jpl.cities).map(([name, [latitude, longitude, zone]]) => ({ name, latitude, longitude, zone }));
const of = (name, date, options = {}) => { const { latitude, longitude, zone } = PLACES.find((p) => p.name === name); return prayerTimesFor({ latitude, longitude, zone, date: civil(date), ...options }); };
const min = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const gap = (a, b) => { const d = Math.abs(min(a) - min(b)); return Math.min(d, 1440 - d); };

test('astronomy: every event of 24 cities on 9 dates is within 35 s of the JPL ephemeris (30 s of it is rounding)', () => {
  // Methods without margins expose the bare angles: 18 (18°/18°), 2 (15°/15°), 3 (18°/17°).
  const checks = [
    [{ method: 18 }, { Fajr: 'fajr18', Sunrise: 'sunrise', Dhuhr: 'noon', Asr: 'asr1', Maghrib: 'sunset' }],
    [{ method: 2, school: 1 }, { Fajr: 'fajr15', Asr: 'asr2', Isha: 'isha15' }],
    [{ method: 3 }, { Isha: 'isha17' }],
  ];
  let compared = 0;
  let limited = 0;
  for (const [name, date, ...values] of jpl.rows) {
    const events = Object.fromEntries(jpl.events.map((e, i) => [e, values[i]]));
    for (const [options, map] of checks) {
      const times = of(name, date, options);
      assert.equal(times.polar, false);
      for (const [key, event] of Object.entries(map)) {
        if (times.adjusted.includes(key)) { limited += 1; continue; }
        assert.notEqual(events[event], null, `${name} ${date} ${key}: JPL has no such event`);
        const seconds = (times.instants[key].getTime() - Date.UTC(...Object.values(civil(date)).map((v, i) => (i === 1 ? v - 1 : v)))) / 1000 - events[event];
        assert.ok(Math.abs(seconds) <= 35, `${name} ${date} ${key}: ${seconds} s`);
        compared += 1;
      }
    }
  }
  assert.ok(compared > 1900, `${compared} compared`);
  assert.ok(limited > 0 && limited < 60, `${limited} limited by the high-latitude rule`);
});

for (const table of published.tables) {
  test(`published times: ${table.place}, ${table.authority} (${table.kind}), within ${table.limit} min`, () => {
    for (const [date, row] of Object.entries(table.days)) {
      const { timings } = prayerTimesFor({ latitude: table.lat, longitude: table.lng, zone: table.zone, date: civil(date), method: table.method });
      ORDER.forEach((key, i) => {
        if (row[i]) assert.ok(gap(timings[key], row[i]) <= table.limit, `${table.place} ${date} ${key}: published ${row[i]}, calculated ${timings[key]}`);
      });
    }
  });
}

test('every method, both Asr schools, every city and date: complete, ordered, on the right civil day', () => {
  for (const [name, date] of jpl.rows) {
    for (const method of METHODS) {
      const [standard, hanafi] = [0, 1].map((school) => of(name, date, { method, school }));
      for (const times of [standard, hanafi]) {
        assert.ok(validTimings(times.timings), `${name} ${date} ${method}: ${JSON.stringify(times.timings)}`);
        for (let i = 1; i < 6; i += 1) assert.ok(times.instants[ORDER[i]] > times.instants[ORDER[i - 1]]);
        const { zone } = PLACES.find((p) => p.name === name);
        const day = new Intl.DateTimeFormat('en-CA', { timeZone: zone }).format(times.instants.Dhuhr);
        assert.equal(day, date, `${name}: Dhuhr on the requested day`);
      }
      assert.ok(hanafi.instants.Asr > standard.instants.Asr, `${name} ${date}: Hanafi Asr is later`); // by minutes only in an Icelandic December
      for (const key of ORDER) if (key !== 'Asr') assert.equal(+hanafi.instants[key], +standard.instants[key], 'only Asr depends on the school');
    }
  }
});

test('the method chosen is the one calculated: different angles give different Fajr or Isha', () => {
  const fajr = (method) => of('Cairo', '2026-06-21', { method }).instants.Fajr;
  assert.ok(fajr(5) < fajr(3) && fajr(3) < fajr(2) && fajr(2) < fajr(12)); // 19.5° < 18° < 15° < 12°
  for (const id of METHODS) assert.ok(CONVENTIONS[id], `method ${id} has a convention`);
  assert.deepEqual(Object.keys(CONVENTIONS).map(Number).sort((a, b) => a - b), [...METHODS].sort((a, b) => a - b));
});

test('Jordan: the official margins at sunrise and Maghrib, and 18° for Fajr and Isha', () => {
  const bare = of('Amman', '2026-11-16', { method: 18 });
  const jordan = of('Amman', '2026-11-16', { method: 23 });
  assert.equal(jordan.timings.Fajr, bare.timings.Fajr);
  assert.equal(jordan.timings.Isha, bare.timings.Isha);
  assert.ok([6, 7].includes((bare.instants.Sunrise - jordan.instants.Sunrise) / 60000));
  assert.ok([6, 7].includes((jordan.instants.Maghrib - bare.instants.Maghrib) / 60000));
});

test('Umm al-Qura: Isha 90 minutes after Maghrib, 120 in Ramadan', () => {
  assert.equal(isRamadan({ year: 2026, month: 2, day: 25 }), true);
  assert.equal(isRamadan({ year: 2026, month: 12, day: 24 }), false);
  const wait = (date) => { const { instants: i } = of('Makkah', date, { method: 4 }); return (i.Isha - i.Maghrib) / 60000; };
  assert.equal(wait('2026-02-25'), 120);
  assert.equal(wait('2026-12-24'), 90);
});

test('high latitudes: the three rules, in order, flagged, never a jump between neighbouring days', () => {
  const night = (rule, date = '2026-06-21') => of('Oslo', date, { method: 3, highLatitudeRule: rule });
  const [angle, seventh, middle] = HIGH_LATITUDE_RULES.map((r) => night(r));
  for (const t of [angle, seventh, middle]) { assert.equal(t.highLatitude, true); assert.deepEqual(t.adjusted, ['Fajr', 'Isha']); }
  assert.ok(middle.instants.Fajr < angle.instants.Fajr && angle.instants.Fajr < seventh.instants.Fajr);
  assert.ok(middle.instants.Isha > angle.instants.Isha && angle.instants.Isha > seventh.instants.Isha);
  const length = 86400000 - (angle.instants.Maghrib - angle.instants.Sunrise);
  assert.ok(Math.abs((seventh.instants.Isha - seventh.instants.Maghrib) - length / 7) <= 60000);
  assert.ok(Math.abs((middle.instants.Isha - middle.instants.Maghrib) - length / 2) <= 60000);
  assert.ok(Math.abs((angle.instants.Isha - angle.instants.Maghrib) - (length * 17) / 60) <= 60000);
  assert.equal(of('Oslo', '2026-12-21', { method: 3 }).highLatitude, false, 'ordinary twilight in winter');
  for (const name of ['London', 'Oslo', 'Reykjavik', 'Anchorage', 'Paris']) {
    let previous = null;
    for (let d = 0; d < 365; d += 1) {
      const date = new Date(Date.UTC(2026, 0, 1 + d)).toISOString().slice(0, 10);
      const { instants } = of(name, date, { method: 3 });
      if (previous) for (const key of ['Fajr', 'Isha']) assert.ok(Math.abs(instants[key] - previous[key] - 86400000) < 11 * 60000, `${name} ${date} ${key} moves smoothly`);
      previous = instants;
    }
  }
  for (const rule of HIGH_LATITUDE_RULES) assert.deepEqual(of('Amman', '2026-06-21', { method: 23, highLatitudeRule: rule }).timings, of('Amman', '2026-06-21', { method: 23 }).timings, 'never applied at ordinary latitudes');
});

test('polar day and night: complete times estimated from latitude 45°, and flagged', () => {
  for (const date of ['2026-06-21', '2026-12-21']) {
    const t = prayerTimesFor({ latitude: 69.6492, longitude: 18.9553, zone: 'Europe/Oslo', date: civil(date), method: 3 }); // Tromsø
    const at45 = prayerTimesFor({ latitude: 45, longitude: 18.9553, zone: 'Europe/Oslo', date: civil(date), method: 3 });
    assert.equal(t.polar, true);
    assert.deepEqual(t.timings, at45.timings);
  }
  // Every latitude and season, both poles included: a valid timetable, never NaN.
  for (let lat = -90; lat <= 90; lat += 2.5) for (let month = 1; month <= 12; month += 1) {
    const t = prayerTimesFor({ latitude: lat, longitude: 20, zone: 'UTC', date: { year: 2026, month, day: 21 }, method: 15 });
    assert.ok(ORDER.every((k) => Number.isFinite(+t.instants[k]) && /^\d\d:\d\d$/.test(t.timings[k])), `${lat} ${month}`);
  }
});

test('daylight saving: the clock moves by an hour, the sun does not', () => {
  for (const [name, before, after, shift] of [
    ['London', '2026-03-28', '2026-03-29', 60], ['London', '2026-10-24', '2026-10-25', -60],
    ['New York', '2026-03-07', '2026-03-08', 60], ['New York', '2026-10-31', '2026-11-01', -60],
    ['Cairo', '2026-04-23', '2026-04-24', 60], ['Sydney', '2026-10-03', '2026-10-04', 60], ['Amman', '2026-03-28', '2026-03-29', 0],
  ]) {
    const [a, b] = [of(name, before), of(name, after)];
    assert.ok(Math.abs(min(b.timings.Dhuhr) - min(a.timings.Dhuhr) - shift) <= 1, `${name} ${after}`);
    assert.ok(Math.abs(b.instants.Dhuhr - a.instants.Dhuhr - 86400000) <= 60000);
  }
});

test('zones a day ahead of their longitude (UTC+13, UTC+14) and quarter-hour zones', () => {
  assert.equal(zoneOffsetHours('Pacific/Kiritimati', new Date('2026-06-21T00:00:00Z')), 14);
  assert.equal(zoneOffsetHours('Asia/Kathmandu', new Date('2026-06-21T00:00:00Z')), 5.75);
  const today = of('Kiritimati', '2026-06-21').instants.Dhuhr;
  assert.equal(today.toISOString().slice(0, 10), '2026-06-20', 'noon of 21 June there is 20 June in UT');
});

test('invalid input is refused, never replaced by a default', () => {
  const ok = { latitude: 31.95, longitude: 35.91, zone: 'Asia/Amman', date: { year: 2026, month: 2, day: 28 } };
  assert.ok(prayerTimesFor(ok));
  for (const bad of [{ latitude: 91 }, { longitude: 181 }, { latitude: NaN }, { zone: null }, { zone: '' }, { zone: 'Mars/Olympus' }, { date: { year: 2026, month: 2, day: 29 } }, { date: { year: 2026, month: 13, day: 1 } }]) {
    assert.throws(() => prayerTimesFor({ ...ok, ...bad }), RangeError, JSON.stringify(bad));
  }
});

test('the visitor’s adjustments move only the chosen times, within limits', () => {
  const base = of('Cairo', '2026-12-24', { method: 5 });
  const own = of('Cairo', '2026-12-24', { method: 5, adjustments: { Fajr: 3, Isha: -2, Asr: 500 } });
  assert.deepEqual(ORDER.map((k) => (own.instants[k] - base.instants[k]) / 60000), [3, 0, 0, 0, 0, -2]);
  assert.equal(cleanAdjustments({ Fajr: '5', Asr: 'x' }).Fajr, 5);
});

test('positions: the zone and country come from the coordinates, not from the device', async () => {
  for (const [lat, lng, zone, country] of [
    [32.5556, 35.85, 'Asia/Amman', 'JO'], [31.7767, 35.2345, null, null], [61.2181, -149.9003, 'America/Anchorage', 'US'], [21.3069, -157.8583, 'Pacific/Honolulu', 'US'],
    [33.4484, -112.074, 'America/Phoenix', 'US'], [55.7558, 37.6173, 'Europe/Moscow', 'RU'], [43.1155, 131.8855, 'Asia/Vladivostok', 'RU'], [-31.9523, 115.8613, 'Australia/Perth', 'AU'],
    [-33.8688, 151.2093, 'Australia/Sydney', 'AU'], [-5.1477, 119.4327, 'Asia/Makassar', 'ID'], [59.9139, 10.7522, 'Europe/Oslo', 'NO'], [64.1466, -21.9426, 'Atlantic/Reykjavik', 'IS'],
    [1.8721, -157.4278, 'Pacific/Kiritimati', 'KI'], [43.8256, 87.6168, 'Asia/Urumqi', 'CN'],
  ]) {
    const p = await describePosition(lat, lng);
    if (zone) assert.equal(p.zone, zone, `${lat}, ${lng}`);
    if (country) assert.equal(p.country, country, `${lat}, ${lng}`);
  }
  assert.equal((await describePosition(32.56, 35.86)).city.name, 'Irbid');
  await assert.rejects(describePosition(200, 0), RangeError);
  assert.ok(nearestPlace(31.95, 35.91).km < 5 && placeById('jo-irbid'));
});

test('the reference cities of the menu lie in the zone the site gives them; Jordanian border towns too', async () => {
  const { jordan, others } = choosablePlaces();
  for (const p of [...jordan, ...others]) {
    const { zone: found } = await describePosition(p.latitude, p.longitude);
    const at = new Date('2026-01-15T12:00:00Z');
    assert.equal(zoneOffsetHours(found, at), zoneOffsetHours(p.zone, at), `${p.city_en}: ${found} / ${p.zone}`);
  }
  // Towns the coarse lookup alone puts on the other side of the border, one hour off.
  for (const [name, lat, lng] of [['Tafilah', 30.8375, 35.6044], ['Wadi Musa', 30.3216, 35.4801], ['Deir Alla', 32.1956, 35.6207], ['Karameh', 31.9546, 35.5806], ['Aqaba', 29.5267, 35.0078]]) {
    const p = await describePosition(lat, lng);
    assert.deepEqual([p.zone, p.country], ['Asia/Amman', 'JO'], name);
  }
});

test('city search: Arabic and Latin spellings, partial names, the right zone for countries with several', async () => {
  const first = async (q) => (await searchCities(q))[0];
  for (const [query, name, country, zone] of [
    ['القاهرة', 'Cairo', 'EG', 'Africa/Cairo'], ['إربد', 'Irbid', 'JO', 'Asia/Amman'], ['اوسلو', 'Oslo', 'NO', 'Europe/Oslo'], ['reykjav', 'Reykjavík', 'IS', 'Atlantic/Reykjavik'],
    ['anchorage', 'Anchorage', 'US', 'America/Anchorage'], ['Jakarta', 'Jakarta', 'ID', 'Asia/Jakarta'], ['Makassar', 'Makassar', 'ID', 'Asia/Makassar'], ['tokyo', 'Tokyo', 'JP', 'Asia/Tokyo'],
  ]) {
    const c = await first(query);
    assert.ok(c, query);
    assert.deepEqual([c.name, c.country, c.zone], [name, country, zone], query);
  }
  assert.deepEqual(await searchCities('zzzzqq'), []);
  assert.deepEqual(await searchCities('a'), []);
  assert.ok(cities.cities.length > 10_000);
});

test('the city list: valid coordinates, and zones that agree with the coordinates', () => {
  let wrong = 0;
  const at = new Date('2026-01-15T12:00:00Z');
  const offsets = new Map();
  const offset = (z) => { if (!offsets.has(z)) offsets.set(z, zoneOffsetHours(z, at)); return offsets.get(z); };
  for (const [name, lat, lng, zone, country] of cities.cities) {
    assert.ok(Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && /^[A-Z]{2}$/.test(country), name);
    if (offset(cities.zones[zone]) !== offset(tzlookup(lat, lng))) wrong += 1;
  }
  assert.ok(wrong / cities.cities.length < 0.005, `${wrong} of ${cities.cities.length} cities near a border disagree`);
});

test('saved places are checked before use; regional defaults never fall outside the offered methods', () => {
  assert.equal(cleanPlace({ mode: 'place', name: 'X', latitude: 10, longitude: 10, zone: 'Nope/Zone' }), null);
  assert.equal(cleanPlace({ mode: 'place', name: '', latitude: 10, longitude: 10, zone: 'UTC' }), null);
  assert.equal(cleanPlace({ mode: 'place', name: 'Oslo', country: 'NO', latitude: '59.9', longitude: 10.7, zone: 'Europe/Oslo' }).latitude, 59.9);
  for (const country of [...Object.keys(COUNTRY_METHOD), 'NO', 'JP', null]) assert.ok(METHODS.includes(calculationFor(country, {}).method));
});
