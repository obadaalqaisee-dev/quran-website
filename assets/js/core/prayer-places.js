// Places anywhere in the world for the prayer times: the time zone and country of a position, and a city search.
//
// * The time zone comes from the coordinates (assets/vendor/tz-lookup.js, time-zone boundaries), never from the
//   device: a visitor may choose another country's city, travel, or have a wrongly set device.
// * Cities, their time zones and their Arabic spellings come from GeoNames (assets/data/cities.json, built by
//   scripts/build_cities.py). Both files are loaded only when they are needed, and work offline once loaded.

import { normalizeArabic, normalizeLatin } from './arabic.js';
import { validCoordinates, validZone } from './prayer-calc.js';

let dataPromise = null;
let lookupPromise = null;
let countryPromise = null;
let borderPromise = null;

/** For tests: { cities, lookup, countries, borders } used instead of the files. */
export function _useSources({ cities, lookup, countries, borders }) {
  if (borders) borderPromise = Promise.resolve(borders);
  if (countries) countryPromise = Promise.resolve(countries);
  if (cities) dataPromise = Promise.resolve(prepare(cities));
  if (lookup) lookupPromise = Promise.resolve(lookup);
}

function prepare(raw) {
  return {
    cities: raw.cities.map(([name, latitude, longitude, zone, country, ar]) => ({ name, latitude, longitude, zone: raw.zones[zone], country, ar: ar || [] })),
  };
}

const getFile = (path) => fetch(path).then((r) => { if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.json(); });
function loadCountries() {
  countryPromise ??= getFile('assets/data/zone-countries.json');
  countryPromise.catch(() => { countryPromise = null; });
  return countryPromise;
}
function loadBorders() {
  borderPromise ??= getFile('assets/data/zone-borders.json');
  borderPromise.catch(() => { borderPromise = null; });
  return borderPromise;
}
function loadData() {
  dataPromise ??= getFile('assets/data/cities.json').then(prepare);
  dataPromise.catch(() => { dataPromise = null; }); // a failed download is tried again next time
  return dataPromise;
}
function loadLookup() {
  lookupPromise ??= import('../../vendor/tz-lookup.js').then((m) => m.default);
  lookupPromise.catch(() => { lookupPromise = null; });
  return lookupPromise;
}

// Names renamed recently in the time-zone database: older browsers only know the former name.
const FORMER = { 'Europe/Kyiv': 'Europe/Kiev', 'America/Nuuk': 'America/Godthab', 'Pacific/Kanton': 'Pacific/Enderbury', 'America/Ciudad_Juarez': 'America/Ojinaga', 'Asia/Qostanay': 'Asia/Almaty' };
const usable = (zone) => (validZone(zone) ? zone : validZone(FORMER[zone]) ? FORMER[zone] : null);

const RAD = Math.PI / 180;
export function distanceKm(a, b) {
  const s = Math.sin(((b.latitude - a.latitude) * RAD) / 2) ** 2
    + Math.cos(a.latitude * RAD) * Math.cos(b.latitude * RAD) * Math.sin(((b.longitude - a.longitude) * RAD) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(s)));
}

/** Near a time-zone border the lookup map is too coarse: the nearest listed place there decides (scripts/build_zone_borders.mjs). */
function borderZone(borders, latitude, longitude) {
  let best = borders.radiusKm;
  let zone = null;
  for (const [lat, lng, z] of borders.points) {
    if (Math.abs(lat - latitude) > 0.2) continue;
    const km = distanceKm({ latitude, longitude }, { latitude: lat, longitude: lng });
    if (km < best) { best = km; zone = borders.zones[z]; }
  }
  return zone;
}

/**
 * What a position is: { zone, country, city } — the IANA zone from the coordinates, the country of that zone, and the
 * nearest listed city within 50 km (null in open country or at sea). Rejects when the zone or its country cannot be
 * looked up, because the country selects the calculation method and that must not change silently.
 */
export async function describePosition(latitude, longitude) {
  if (!validCoordinates(latitude, longitude)) throw new RangeError('invalid coordinates');
  const [lookup, countries, borders] = await Promise.all([loadLookup(), loadCountries(), loadBorders()]);
  const name = borderZone(borders, latitude, longitude) ?? lookup(latitude, longitude);
  const zone = usable(name);
  if (!zone) throw new Error(`unknown time zone ${name}`);
  const country = countries[name] ?? null; // null at sea
  let city = null;
  try {
    const data = await loadData();
    let best = 50;
    for (const c of data.cities) {
      if (Math.abs(c.latitude - latitude) > 0.5 || c.country !== (country ?? c.country)) continue;
      const km = distanceKm(c, { latitude, longitude });
      if (km < best) { best = km; city = c; }
    }
  } catch { /* only the name of the nearest city is missing */ }
  return { zone, country: country ?? city?.country ?? null, city };
}

/** The largest listed city of a time zone, for a device whose zone is not in the short reference list. */
export async function largestCityIn(zone) {
  const data = await loadData();
  return data.cities.find((c) => c.zone === zone || FORMER[c.zone] === zone) ?? null; // sorted by population
}

/**
 * Cities matching what the visitor typed (Arabic or Latin letters, accents and diacritics ignored), largest first, names
 * that start with the text before names that contain it. `label` is the spelling that matched.
 */
export async function searchCities(query, limit = 12) {
  const ar = normalizeArabic(query).trim();
  const latin = normalizeLatin(query);
  if (ar.length < 2 && latin.length < 2) return [];
  const data = await loadData();
  const starts = [];
  const contains = [];
  for (const c of data.cities) {
    const variant = ar.length >= 2 ? c.ar.find((v) => normalizeArabic(v).startsWith(ar)) : null;
    const name = latin.length >= 2 ? normalizeLatin(c.name) : '';
    if (variant) starts.push({ ...c, label: variant });
    else if (name && name.startsWith(latin)) starts.push({ ...c, label: c.name });
    else if (contains.length < limit) {
      const inside = ar.length >= 3 ? c.ar.find((v) => normalizeArabic(v).includes(ar)) : null;
      if (inside) contains.push({ ...c, label: inside });
      else if (latin.length >= 3 && name.includes(latin)) contains.push({ ...c, label: c.name });
    }
    if (starts.length >= limit) break;
  }
  return [...starts, ...contains].slice(0, limit);
}

/** Is a stored place (settings, backup file) complete and usable? Returns it cleaned, or null. */
export function cleanPlace(v) {
  const latitude = Number(v?.latitude);
  const longitude = Number(v?.longitude);
  if (!validCoordinates(latitude, longitude) || !validZone(v?.zone)) return null;
  const text = (x) => String(x ?? '').slice(0, 80);
  if (!text(v.name)) return null;
  return { mode: 'place', name: text(v.name), latin: text(v.latin || v.name), country: /^[A-Z]{2}$/.test(v.country) ? v.country : null, latitude, longitude, zone: v.zone };
}
