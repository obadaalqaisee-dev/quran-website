// The site's prayer-time engine: an astronomical calculation on the device, for any place and date, with no network.
//
// Written for this project from the standard published formulas (low-precision solar coordinates of the U.S. Naval
// Observatory / Astronomical Almanac). Checked against the JPL DE421 ephemeris (tests/unit/prayer-global.test.mjs) and
// against published timetables (docs/prayer_times_verification.md).
//
// These are the times the site shows. aladhan.com is only a second opinion (crossCheck). A calculation is not the
// published timetable of an authority: horizon height, local margins and announcements can differ by minutes.
//
// Pure functions, no DOM.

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
 * Calculation conventions by aladhan.com method id.
 *   fajr, isha          angles of the sun below the horizon (degrees)
 *   ishaMinutes         fixed minutes after Maghrib instead of an angle (ramadanIshaMinutes: during Ramadan)
 *   adjust              minutes the authority itself adds to the astronomical time (temkin, ihtiyat)
 *   seasonal            Moonsighting Committee: seasonal twilight limits
 *   service             the margins aladhan.com itself uses for the id, so that the cross-check compares like with like
 * Margins come from published timetables, from aladhan.com (16, 22) or from the Adhan library (13, 15).
 * What was compared, and what was not, is in docs/prayer_times_verification.md.
 */
export const CONVENTIONS = Object.freeze({
  1: { fajr: 18, isha: 18 }, // University of Islamic Sciences, Karachi
  2: { fajr: 15, isha: 15 }, // ISNA
  3: { fajr: 18, isha: 17 }, // Muslim World League
  4: { fajr: 18.5, ishaMinutes: 90, ramadanIshaMinutes: 120 }, // Umm al-Qura
  5: { fajr: 19.5, isha: 17.5 }, // Egyptian General Authority of Survey
  8: { fajr: 19.5, ishaMinutes: 90 }, // Gulf region
  9: { fajr: 18, isha: 17.5 }, // Kuwait
  10: { fajr: 18, ishaMinutes: 90 }, // Qatar
  11: { fajr: 20, isha: 18, adjust: { Fajr: 1, Sunrise: 1, Dhuhr: 2, Asr: 1, Maghrib: 1, Isha: 1 } }, // Majlis Ugama Islam Singapura
  12: { fajr: 12, isha: 12 }, // UOIF (France)
  13: { fajr: 18, isha: 17, adjust: { Sunrise: -7, Dhuhr: 5, Asr: 4, Maghrib: 7 } }, // Diyanet (Türkiye), with its temkin
  14: { fajr: 16, isha: 15 }, // Spiritual Administration of Muslims of Russia
  15: { fajr: 18, isha: 18, seasonal: true, adjust: { Dhuhr: 5, Maghrib: 3 } }, // Moonsighting Committee Worldwide
  16: { fajr: 18.2, isha: 18.2, adjust: { Dhuhr: 3, Maghrib: 3 }, service: { Dhuhr: 3, Maghrib: 3 } }, // Dubai
  // JAKIM (Malaysia): 18° for Fajr since the 116th Muzakarah (November 2019); it was 20°, which aladhan.com still uses.
  17: { fajr: 18, isha: 18, adjust: { Fajr: 2, Dhuhr: 3, Asr: 2, Maghrib: 2, Isha: 2 } },
  18: { fajr: 18, isha: 18 }, // Tunisia
  19: { fajr: 18, isha: 17 }, // Algeria
  20: { fajr: 20, isha: 18, adjust: { Fajr: 3, Sunrise: -3, Dhuhr: 4, Asr: 3, Maghrib: 3, Isha: 3 } }, // KEMENAG (Indonesia), with its ihtiyat
  21: { fajr: 19, isha: 17, adjust: { Sunrise: -3, Dhuhr: 5, Maghrib: 4 }, service: { Dhuhr: 5, Maghrib: 5 } }, // Morocco
  22: { fajr: 18, ishaMinutes: 77, adjust: { Dhuhr: 5, Maghrib: 3 }, service: { Dhuhr: 5, Maghrib: 3 } }, // Comunidade Islâmica de Lisboa
  // Ministry of Awqaf, Jordan. Its table for Amman (10–19 November 2026) has sunrise 6–7 minutes before and Maghrib 6–7
  // minutes after a sea-level horizon, and the other times within a minute of 18°/18°. aladhan.com adds 5 min to Maghrib only.
  23: { fajr: 18, isha: 18, adjust: { Sunrise: -6.5, Dhuhr: 0.5, Asr: 0.5, Maghrib: 6.5 }, service: { Maghrib: 5 } },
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

/** Altitude of the sun's centre at sunrise and sunset: refraction 34' + semi-diameter 16' at a level horizon. */
export const HORIZON = -0.833;

/**
 * The solar day of a place, in hours UT counted from 0h UT of `jd0`. `noon` is a first guess of the solar noon. Values are NaN when the sun does not
 * reach the altitude that day. Each event is refined with the sun's position at the event itself until it is stable.
 */
function solarDay(jd0, noonGuess, lat, lng, angles, school) {
  const at = (hours) => sunPosition(jd0 + hours / 24);
  // Solar noon on the same day as the guess (the equation of time only moves it by minutes).
  const turn = Math.round((noonGuess - (12 - lng / 15)) / 24) * 24;
  const noonAt = (hours) => 12 - at(hours).equation - lng / 15 + turn;
  const event = (altitudeAt, guess, before) => {
    let v = guess;
    for (let i = 0; i < 5; i += 1) {
      const { declination } = at(v);
      const x = (sin(altitudeAt(declination)) - sin(declination) * sin(lat)) / (cos(declination) * cos(lat));
      if (!(x >= -1 && x <= 1)) return NaN;
      const next = noonAt(v) + ((before ? -1 : 1) * acos(x)) / 15;
      if (Math.abs(next - v) < 1e-5) return next;
      v = next;
    }
    return v;
  };
  let noon = noonAt(noonGuess);
  noon = noonAt(noon);
  const fixed = (altitude) => () => altitude;
  return {
    noon,
    fajr: event(fixed(-angles.fajr), noon - 7, true),
    sunrise: event(fixed(HORIZON), noon - 6, true),
    // Asr: the shadow equals the object's length (twice for the Hanafis) plus its shadow at noon.
    asr: event((declination) => acot((school === 1 ? 2 : 1) + tan(Math.abs(lat - declination))), noon + 3, false),
    sunset: event(fixed(HORIZON), noon + 6, false),
    isha: angles.isha ? event(fixed(-angles.isha), noon + 7, false) : NaN,
  };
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

/** How Fajr and Isha are limited where twilight is long or never ends (settings; 'angle' is the default). */
export const HIGH_LATITUDE_RULES = Object.freeze(['angle', 'seventh', 'middle']);
/** From here on 18° twilight can last all night in summer; below it, the rules are not applied to a time that exists. */
export const HIGH_LATITUDE = 48;
/** Where the sun does not rise or set that day, the times of this latitude are used (Islamic Fiqh Council, 1406 AH). */
export const POLAR_REFERENCE = 45;

const ADJUSTABLE = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
export const MAX_ADJUSTMENT = 30;

/** Share of the night (sunset → sunrise) after which Isha, or before which Fajr, is capped. */
const nightShare = (rule, angle) => ({ middle: 1 / 2, seventh: 1 / 7 })[rule] ?? angle / 60;

const daysInYear = (y) => ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365);
const dayOfYear = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000) + 1;

/**
 * Moonsighting Committee Worldwide (Khalid Shaukat): minutes of twilight before sunrise / after sunset by latitude and
 * season, interpolated between the solstices and equinoxes.
 */
function seasonalTwilight(lat, year, doy, evening) {
  const since = (() => { // days since the winter solstice of the hemisphere
    const v = doy + (lat >= 0 ? 10 : (daysInYear(year) === 366 ? -173 : -172));
    const n = daysInYear(year);
    return ((v % n) + n) % n;
  })();
  const k = Math.abs(lat) / 55;
  const [a, b, c, d] = (evening ? [25.6, 2.05, -9.21, 6.14] : [28.65, 19.44, 32.74, 48.1]).map((v) => 75 + v * k);
  const mix = (from, to, start, length) => from + ((to - from) / length) * (since - start);
  if (since < 91) return mix(a, b, 0, 91);
  if (since < 137) return mix(b, c, 91, 46);
  if (since < 183) return mix(c, d, 137, 46);
  if (since < 229) return mix(d, c, 183, 46);
  if (since < 275) return mix(c, b, 229, 46);
  return mix(b, a, 275, 91);
}

/** Is this civil date in Ramadan, by the Umm al-Qura calendar? */
export function isRamadan({ year, month, day }) {
  try {
    const m = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { month: 'numeric', timeZone: 'UTC' })
      .formatToParts(new Date(Date.UTC(year, month - 1, day, 12))).find((x) => x.type === 'month')?.value;
    return Number(m) === 9;
  } catch { return false; }
}

/** Whole minutes in −30…30 for each time; anything else is 0. */
export function cleanAdjustments(value) {
  return Object.fromEntries(ADJUSTABLE.map((k) => {
    const v = Number(value?.[k]);
    return [k, Number.isInteger(v) && Math.abs(v) <= MAX_ADJUSTMENT ? v : 0];
  }));
}

/**
 * Prayer times of a place for its local civil date `{year, month, day}`.
 *
 * @param {object} o  latitude, longitude, zone (IANA, required), date, method (id), school (0 standard, 1 Hanafi),
 *                    highLatitudeRule ('angle' | 'seventh' | 'middle'), adjustments ({ Fajr: ±min, … }),
 *                    asService: true → only what aladhan.com models, for the cross-check
 * @returns timings "HH:MM" on the zone's clock, instants (Date), and what was done to get them:
 *          highLatitude (Fajr/Isha limited by the rule), adjusted (['Fajr', 'Isha']), polar (times of latitude 45°), offset (hours from UT)
 * Throws RangeError on invalid input; never returns a partial or invented timetable.
 */
export function prayerTimesFor({
  latitude, longitude, zone, date, method = 3, school = 0, highLatitudeRule = 'angle', adjustments = null, asService = false,
}) {
  if (!validCoordinates(latitude, longitude)) throw new RangeError('invalid coordinates');
  if (!validZone(zone)) throw new RangeError('invalid time zone');
  const { year, month, day } = date;
  const civilUtc = new Date(Date.UTC(year, month - 1, day));
  if (civilUtc.getUTCFullYear() !== year || civilUtc.getUTCMonth() !== month - 1 || civilUtc.getUTCDate() !== day) throw new RangeError('invalid date');
  const conv = conventionFor(method);
  // The solar noon that falls on the civil date of the zone: zones such as Pacific/Kiritimati (UTC+14 at 157° W) are a
  // day ahead of their longitude, so the date alone does not say which noon is meant.
  const offset = zoneOffsetHours(zone, new Date(civilUtc.getTime() + (12 - longitude / 15) * 3600e3));
  let noonGuess = 12 - longitude / 15;
  while (noonGuess + offset < 0) noonGuess += 24;
  while (noonGuess + offset >= 24) noonGuess -= 24;

  const jd0 = julianDay(year, month, day);
  const at = (lat) => dayTimes({ lat, longitude, jd0, noonGuess, conv, school, date, highLatitudeRule, asService });
  // Where the sun does not rise or set, or the day or night lasts only minutes, the times of latitude 45° are used.
  let result = at(latitude);
  const polar = !result;
  if (polar) result = at(Math.sign(latitude || 1) * POLAR_REFERENCE);
  const extra = cleanAdjustments(adjustments);
  const out = { timings: {}, instants: {}, highLatitude: result.limited.length > 0, adjusted: result.limited, polar, offset, rule: highLatitudeRule };
  for (const key of ORDER) {
    const instant = new Date(civilUtc.getTime() + (result.minutes[key] + extra[key]) * 60000);
    out.instants[key] = instant;
    out.timings[key] = clockIn(instant, zone);
  }
  return out;
}

/** Minutes from 0h UT of the date for the six times at a latitude, or null when that day has no usable sunrise, Asr or sunset. */
function dayTimes({ lat, longitude, jd0, noonGuess, conv, school, date, highLatitudeRule, asService }) {
  const sun = solarDay(jd0, noonGuess, lat, longitude, conv, school);
  if (![sun.sunrise, sun.noon, sun.asr, sun.sunset].every(Number.isFinite)) return null;
  const h = { Fajr: sun.fajr, Sunrise: sun.sunrise, Dhuhr: sun.noon, Asr: sun.asr, Maghrib: sun.sunset, Isha: sun.isha };
  const limited = [];
  const night = 24 - (sun.sunset - sun.sunrise);
  const limit = (key, bound, later) => { if (!(later ? h[key] >= bound : h[key] <= bound)) { h[key] = bound; limited.push(key); } };
  if (conv.seasonal && !asService && Math.abs(lat) < 55) {
    const doy = dayOfYear(date.year, date.month, date.day);
    limit('Fajr', sun.sunrise - seasonalTwilight(lat, date.year, doy, false) / 60, true);
    limit('Isha', sun.sunset + seasonalTwilight(lat, date.year, doy, true) / 60, false);
    limited.length = 0; // the committee's ordinary rule, not a high-latitude adjustment
  } else {
    const rule = conv.seasonal && !asService ? 'seventh' : highLatitudeRule; // the committee uses 1/7 from 55°
    const applies = (v) => !Number.isFinite(v) || Math.abs(lat) >= HIGH_LATITUDE;
    if (applies(h.Fajr)) limit('Fajr', sun.sunrise - nightShare(rule, conv.fajr) * night, true);
    if (conv.isha && applies(h.Isha)) limit('Isha', sun.sunset + nightShare(rule, conv.isha) * night, false);
  }
  // The authority's own margins, then Isha counted from the Maghrib shown.
  for (const [k, min] of Object.entries((asService ? conv.service : conv.adjust) || {})) h[k] += min / 60;
  if (conv.ishaMinutes) {
    const ramadan = conv.ramadanIshaMinutes && !asService && isRamadan(date);
    h.Isha = h.Maghrib + (ramadan ? conv.ramadanIshaMinutes : conv.ishaMinutes) / 60;
  }
  const minutes = Object.fromEntries(ORDER.map((k) => [k, Math.round(h[k] * 60)])); // nearest minute
  return ORDER.every((k, i) => Number.isFinite(minutes[k]) && (!i || minutes[k] > minutes[ORDER[i - 1]])) ? { minutes, limited } : null;
}

// ------------------------------------------------------------------ validation
export const validCoordinates = (lat, lng) => Number.isFinite(lat) && Number.isFinite(lng)
  && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180 && !(lat === 0 && lng === 0);

/** A zone name the browser's time-zone database knows. */
export function validZone(zone) {
  if (typeof zone !== 'string' || !zone) return false;
  try { new Intl.DateTimeFormat('en', { timeZone: zone }); return true; } catch { return false; }
}

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
export const ORDER = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
const minutesOf = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

/**
 * A timetable is complete and plausible: six "HH:MM" values in the natural order of the day. The sequence may pass
 * midnight once, at Maghrib or Isha (in Iceland the June sunset is after midnight), and must end before the next Fajr.
 * Anything else is never shown as a result.
 */
export function validTimings(timings) {
  if (!timings || typeof timings !== 'object') return false;
  if (!ORDER.every((k) => typeof timings[k] === 'string' && HHMM.test(timings[k]))) return false;
  const m = ORDER.map((k) => minutesOf(timings[k]));
  let day = 0;
  for (let i = 1; i < 6; i += 1) {
    if (m[i] + day <= m[i - 1]) {
      if (i < 4 || day) return false;
      day = 1440;
    }
    m[i] += day;
  }
  return m[5] - m[0] <= 1440 && m[4] - m[3] < 720;
}

/**
 * Compare service times with the on-device calculation (made with `asService: true`) for the same place, day and
 * method. Only the times that do not depend on the Fajr/Isha convention are compared, so a difference above `limit` minutes means a wrong place, day or time zone, not a convention.
 * Returns { ok, worst: { key, minutes } }.
 */
export function crossCheck(serviceTimings, local, { limit = 10 } = {}) {
  const keys = ['Sunrise', 'Dhuhr', 'Asr'];
  keys.push('Maghrib');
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
