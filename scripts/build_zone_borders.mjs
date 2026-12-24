#!/usr/bin/env node
// Build assets/data/zone-borders.json: corrections of assets/vendor/tz-lookup.js near time-zone borders.
//
// The offline lookup is a coarse map: about 0.65 % of the world's towns, and 16 in Jordan (Tafilah, Wadi Musa…), get a
// zone with another clock. This lists the places of GeoNames (CC BY 4.0) within 12 km of a wrongly placed town with
// their real zone; core/prayer-places.js takes the nearest one before trusting the lookup.
//
// Usage: python3 scripts/build_cities.py --towns towns.json && node scripts/build_zone_borders.mjs towns.json
import { readFileSync, writeFileSync } from 'node:fs';

import { zoneOffsetHours } from '../assets/js/core/prayer-calc.js';
import tzlookup from '../assets/vendor/tz-lookup.js';

const RADIUS_KM = 12;
const towns = JSON.parse(readFileSync(process.argv[2], 'utf8')); // [latitude, longitude, zone]
const seasons = [new Date('2026-01-15T12:00Z'), new Date('2026-07-15T12:00Z')];
const known = new Map();
const clock = (zone) => {
  if (!known.has(zone)) known.set(zone, (() => { try { return seasons.map((d) => zoneOffsetHours(zone, d)).join('/'); } catch { return zone; } })());
  return known.get(zone);
};
const km = (a, b) => Math.hypot((b[1] - a[1]) * Math.cos((((a[0] + b[0]) / 2) * Math.PI) / 180), b[0] - a[0]) * 111.2;
const wrong = towns.filter(([lat, lng, zone]) => clock(tzlookup(lat, lng)) !== clock(zone));
const cells = new Map();
for (const w of wrong) { const k = `${Math.floor(w[0] * 2)},${Math.floor(w[1] * 2)}`; cells.set(k, [...(cells.get(k) || []), w]); }
const nearWrong = (p) => {
  for (let i = -1; i <= 1; i += 1) for (let j = -2; j <= 2; j += 1) {
    for (const w of cells.get(`${Math.floor(p[0] * 2) + i},${Math.floor(p[1] * 2) + j}`) || []) if (km(p, w) <= RADIUS_KM) return true;
  }
  return false;
};
const seen = new Set(); // one place per 2–3 km and zone is enough
const points = towns.filter(nearWrong).filter(([lat, lng, zone]) => { const k = `${Math.trunc(lat * 40)},${Math.trunc(lng * 40)},${zone}`; return !seen.has(k) && seen.add(k); });
const zones = [...new Set(points.map((p) => p[2]))].sort();
const out = { source: 'GeoNames (geonames.org), CC BY 4.0', radiusKm: RADIUS_KM, zones, points: points.map(([lat, lng, zone]) => [+lat.toFixed(2), +lng.toFixed(2), zones.indexOf(zone)]) };
writeFileSync(new URL('../assets/data/zone-borders.json', import.meta.url), JSON.stringify(out));
console.log(`${wrong.length} of ${towns.length} towns wrong in the lookup; ${points.length} border places`);
