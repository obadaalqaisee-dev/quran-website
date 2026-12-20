// On-device astronomical prayer-time calculation (no network). Written for this project from the standard,
// published formulas (low-precision solar coordinates of the U.S. Naval Observatory / Astronomical Almanac, the
// same model used by PrayTimes.org and many prayer apps); accurate to about a minute at ordinary latitudes.
//
// Used for two things only:
//   1. a sanity check of the times returned by the prayer-time service: sunrise, Dhuhr, Asr and Maghrib do not
//      depend on the Fajr/Isha convention, so a large difference means a wrong place, day or time zone;
//   2. a clearly labelled fallback when the service is unreachable ("calculated on this device, approximate").
// It never replaces the published timetable of an authority and the interface never presents it as official.
//
// Pure functions, unit-tested in tests/unit/prayer-calc.test.mjs.

const RAD = Math.PI / 180;
const sin = (d) => Math.sin(d * RAD);
const cos = (d) => Math.cos(d * RAD);
const tan = (d) => Math.tan(d * RAD);
const asin = (x) => Math.asin(x) / RAD;
const acos = (x) => Math.acos(x) / RAD;
const atan2 = (y, x) => Math.atan2(y, x) / RAD;
const acot = (x) => Math.atan(1 / x) / RAD;
const fix = (a, b) => { const r = a - b * Math.floor(a / b); return r < 0 ? r + b : r; };

/**
 * Calculation conventions by aladhan.com method id: Fajr angle, Isha angle or fixed minutes after Maghrib,
 * and the Maghrib angle where it is not sunset. `approx` marks conventions with extra rules (seasonal or
 * Ramadan adjustments, local margins) that this model does not reproduce exactly.
 */
export const CONVENTIONS = Object.freeze({
  0: { fajr: 16, isha: 14, maghrib: 4, approx: true }, // Shia Ithna-Ashari (Jafari)
  1: { fajr: 18, isha: 18 }, // University of Islamic Sciences, Karachi
  2: { fajr: 15, isha: 15 }, // ISNA
  3: { fajr: 18, isha: 17 }, // Muslim World League
  4: { fajr: 18.5, ishaMinutes: 90, approx: true }, // Umm al-Qura (120 min in Ramadan)
  5: { fajr: 19.5, isha: 17.5 }, // Egyptian General Authority of Survey
  7: { fajr: 17.7, isha: 14, maghrib: 4.5, approx: true }, // Institute of Geophysics, University of Tehran
  8: { fajr: 19.5, ishaMinutes: 90 }, // Gulf region
  9: { fajr: 18, isha: 17.5 }, // Kuwait
  10: { fajr: 18, ishaMinutes: 90 }, // Qatar
  11: { fajr: 20, isha: 18 }, // Majlis Ugama Islam Singapura
  12: { fajr: 12, isha: 12 }, // UOIF (France)
  13: { fajr: 18, isha: 17, approx: true }, // Diyanet (Türkiye) — applies its own minute margins
  14: { fajr: 16, isha: 15 }, // Spiritual Administration of Muslims of Russia
  15: { fajr: 18, isha: 18, approx: true }, // Moonsighting Committee Worldwide — seasonal rules not modelled
  16: { fajr: 18.2, isha: 18.2 }, // Dubai
  17: { fajr: 20, isha: 18 }, // JAKIM (Malaysia)
  18: { fajr: 18, isha: 18 }, // Tunisia
  19: { fajr: 18, isha: 17 }, // Algeria
  20: { fajr: 20, isha: 18 }, // KEMENAG (Indonesia)
  21: { fajr: 19, isha: 17, approx: true }, // Morocco — applies its own minute margins
  22: { fajr: 18, isha: 17.5, approx: true }, // Comunidade Islâmica de Lisboa
  23: { fajr: 18, isha: 18, maghribMinutes: 5 }, // Ministry of Awqaf, Jordan — as aladhan.com defines method 23 (Maghrib = sunset + 5 min)
});

export const conventionFor = (method) => CONVENTIONS[method] ?? CONVENTIONS[3];

/** Julian day of a civil date at 0h UT. */
export function julianDay(year, month, day) {
  let y = year; let m = month;
  if (m <= 2) { y -= 1; m += 12; }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

/** Declination (degrees) and equation of time (hours) at a Julian day. */
export function sunPosition(jd) {
  const d = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * d, 360);
  const q = fix(280.459 + 0.98564736 * d, 360);
  const l = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360);
  const e = 23.439 - 0.00000036 * d;
  const ra = fix(atan2(cos(e) * sin(l), cos(l)) / 15, 24);
  let eqt = q / 15 - ra;
  if (eqt > 12) eqt -= 24;
  if (eqt < -12) eqt += 24;
  return { declination: asin(sin(e) * sin(l)), equation: eqt };
}

/**
 * Times (in hours UT of the given civil date) for one place and day. Values are NaN when the sun does not reach
 * the angle (high latitudes); see prayerTimesFor() for the fallback rule.
 */
function utcHours(year, month, day, lat, lng, conv, school) {
  const jd0 = julianDay(year, month, day);
  const at = (hours) => sunPosition(jd0 + hours / 24);
  const noonAt = (hours) => 12 - at(hours).equation - lng / 15;
  const angleTime = (angle, guess, before) => {
    const { declination } = at(guess);
    const noon = noonAt(guess);
    const x = (-sin(angle) - sin(declination) * sin(lat)) / (cos(declination) * cos(lat));
    if (x < -1 || x > 1) return NaN;
    const t = acos(x) / 15;
    return noon + (before ? -t : t);
  };
  // Two refinements: each time is recomputed with the sun's position at that time.
  const refine = (fn, guess) => { let v = fn(guess); if (Number.isFinite(v)) v = fn(v); return v; };
  const dhuhr = refine((h) => noonAt(h), 12 - lng / 15);
  const sunrise = refine((h) => angleTime(0.833, h, true), dhuhr - 6);
  const sunset = refine((h) => angleTime(0.833, h, false), dhuhr + 6);
  const fajr = refine((h) => angleTime(conv.fajr, h, true), dhuhr - 7);
  const asr = refine((h) => {
    const { declination } = at(h);
    const factor = school === 1 ? 2 : 1;
    return angleTime(-acot(factor + tan(Math.abs(lat - declination))), h, false);
  }, dhuhr + 3);
  const maghrib = conv.maghrib ? refine((h) => angleTime(conv.maghrib, h, false), sunset) : sunset + (conv.maghribMinutes || 0) / 60;
  const isha = conv.ishaMinutes ? maghrib + conv.ishaMinutes / 60 : refine((h) => angleTime(conv.isha, h, false), dhuhr + 7);
  return { fajr, sunrise, dhuhr, asr, maghrib, isha, sunset };
}

/** "HH:MM" of an instant on the wall clock of an IANA time zone (handles daylight saving). */
export function clockIn(instant, zone) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: zone || 'UTC', hourCycle: 'h23', hour: '2-digit', minute: '2-digit',
  }).formatToParts(instant).map((p) => [p.type, p.value]));
  return `${parts.hour}:${parts.minute}`;
}

/**
 * Offset (hours) of a zone from UT at an instant, from Intl (so daylight saving and changes of a country's
 * standard time, such as Jordan's permanent UTC+3 since 2022, come from the browser's time-zone database).
 */
export function zoneOffsetHours(zone, instant) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(instant).map((p) => [p.type, p.value]));
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute, +parts.second);
  return Math.round((asUtc - Math.floor(instant.getTime() / 1000) * 1000) / 60000) / 60;
}

/**
 * Prayer times of a place for its local civil date `{year, month, day}`, as "HH:MM" on the zone's clock
 * (rounded to the nearest minute), plus the instants.
 * High latitudes: when the sun never reaches the Fajr/Isha angle, the "angle-based" rule is used (the part of
 * the night proportional to angle/60), the common convention; `highLatitude` is then true.
 */
export function prayerTimesFor({ latitude, longitude, zone, date, method = 3, school = 0 }) {
  if (!validCoordinates(latitude, longitude)) throw new RangeError('invalid coordinates');
  const conv = conventionFor(method);
  const { year, month, day } = date;
  // The civil date is the place's, but the formulas need UT: shift by the zone offset at local noon.
  const noonGuess = new Date(Date.UTC(year, month - 1, day, 12) - (longitude / 15) * 3600e3);
  const offset = zoneOffsetHours(zone || 'UTC', noonGuess);
  const hrs = utcHours(year, month, day, latitude, longitude, conv, school);
  let highLatitude = false;
  const night = 24 - (hrs.sunset - hrs.sunrise);
  if (!Number.isFinite(hrs.fajr) && Number.isFinite(hrs.sunrise)) { hrs.fajr = hrs.sunrise - (conv.fajr / 60) * night; highLatitude = true; }
  if (!Number.isFinite(hrs.isha) && Number.isFinite(hrs.sunset)) { hrs.isha = hrs.sunset + ((conv.isha ?? 18) / 60) * night; highLatitude = true; }
  const base = Date.UTC(year, month - 1, day);
  const out = { timings: {}, instants: {}, highLatitude, offset, approximate: !!conv.approx };
  for (const [key, name] of [['fajr', 'Fajr'], ['sunrise', 'Sunrise'], ['dhuhr', 'Dhuhr'], ['asr', 'Asr'], ['maghrib', 'Maghrib'], ['isha', 'Isha']]) {
    const h = hrs[key];
    if (!Number.isFinite(h)) { out.timings[name] = null; continue; }
    const minutes = Math.round(h * 60); // nearest minute (UT minutes are whole minutes in every zone in use)
    const instant = new Date(base + minutes * 60000);
    out.instants[name] = instant;
    out.timings[name] = clockIn(instant, zone);
  }
  return out;
}

// ------------------------------------------------------------------ validation
export const validCoordinates = (lat, lng) => Number.isFinite(lat) && Number.isFinite(lng)
  && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180 && !(lat === 0 && lng === 0);

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
export const ORDER = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
const minutesOf = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

/**
 * A timetable is complete and plausible: six "HH:MM" values in the natural order of the day (only Isha may pass
 * midnight). Anything else is never shown as a result.
 */
export function validTimings(timings) {
  if (!timings || typeof timings !== 'object') return false;
  if (!ORDER.every((k) => typeof timings[k] === 'string' && HHMM.test(timings[k]))) return false;
  const m = ORDER.map((k) => minutesOf(timings[k]));
  for (let i = 1; i < 5; i += 1) if (!(m[i] > m[i - 1])) return false;
  return m[5] > m[4] || m[5] < m[0]; // Isha after Maghrib, or after midnight (before Fajr)
}

/**
 * Compare service times with the on-device calculation for the same place, day and method. Only the times that
 * do not depend on the Fajr/Isha convention are compared (sunrise, Dhuhr, Asr; Maghrib unless the method sets a
 * Maghrib angle), so a difference above `limit` minutes means a wrong place, day or time zone, not a convention.
 * Returns { ok, worst: { key, minutes } }.
 */
export function crossCheck(serviceTimings, local, { method = 3, limit = 10 } = {}) {
  const keys = ['Sunrise', 'Dhuhr', 'Asr'];
  if (!conventionFor(method).maghrib) keys.push('Maghrib'); // (a fixed Maghrib offset is modelled, so it is comparable)
  let worst = { key: null, minutes: 0 };
  for (const key of keys) {
    if (!serviceTimings?.[key] || !local?.[key]) continue;
    let diff = Math.abs(minutesOf(serviceTimings[key]) - minutesOf(local[key]));
    diff = Math.min(diff, 1440 - diff);
    if (diff > worst.minutes) worst = { key, minutes: diff };
  }
  return { ok: worst.minutes <= limit, worst };
}

// ------------------------------------------------------------------ Qibla (used by features/qibla.js)
export const KAABA = Object.freeze({ latitude: 21.422487, longitude: 39.826206 });

/** Initial great-circle bearing (degrees clockwise from true north) from a point to the Kaaba. */
export function qiblaBearing(latitude, longitude) {
  if (!validCoordinates(latitude, longitude) && !(latitude === 0 && longitude === 0)) throw new RangeError('invalid coordinates');
  const dLng = (KAABA.longitude - longitude) * RAD;
  const p1 = latitude * RAD;
  const p2 = KAABA.latitude * RAD;
  const y = Math.sin(dLng) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dLng);
  return fix(Math.atan2(y, x) / RAD, 360);
}

/** Great-circle distance (km) to the Kaaba (haversine, mean Earth radius 6371 km). */
export function distanceToKaaba(latitude, longitude) {
  const dLat = (KAABA.latitude - latitude) * RAD;
  const dLng = (KAABA.longitude - longitude) * RAD;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(latitude * RAD) * Math.cos(KAABA.latitude * RAD) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
}
