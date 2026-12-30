// Prayer times, Hijri date, next-prayer countdown, and prayer notifications: a warning within the last
// N minutes (10 by default, configurable in the settings) and one at prayer time, while the site is open.
//
// The times are calculated on the device (core/prayer-calc.js), so they work offline and always follow the visitor's
// settings. aladhan.com is asked for the same place, day and method as a second opinion: the result of that comparison
// is shown, and the service's times never replace the calculated ones.
//
// Where the times are for (in order): what the visitor chose (a city, coordinates); the visitor's position, only after
// asking for it or when already permitted; the reference city of the device's time zone; Amman (the original default),
// with a notice. The time zone of a chosen place or position comes from its coordinates (core/prayer-places.js), never
// from the device. If the zone cannot be determined, an error is shown: no other place's times are shown instead.
//
// How they are calculated: the convention of the place's country and its Asr school, unless the visitor chose others.
// The "next prayer" compares instants, so it is right in any time zone, across daylight-saving changes and when Isha
// falls after midnight; tomorrow's Fajr is tomorrow's own time. Verification: docs/prayer_times_verification.md.

import { getPrayerTimes } from '../core/api.js';
import { icon } from '../core/icons.js';
import { debounce, h, localDateKey, pad2 } from '../core/dom.js';
import { getLang, isArabic, locale, onLanguageChange, t } from '../core/i18n.js';
import { COUNTRY_METHOD, DEFAULT_ZONE, calculationFor, choosablePlaces, deviceTimeZone, placeById, regionForZone, wallClock } from '../core/prayer-regions.js';
import { ORDER, crossCheck, prayerTimesFor, validCoordinates } from '../core/prayer-calc.js';
import { cleanPlace, describePosition, largestCityIn, searchCities } from '../core/prayer-places.js';
import { getSettings, onSettingsChange } from '../core/settings.js';
import { KEYS, getJSON, setJSON } from '../core/storage.js';
import { toast } from '../core/toast.js';
import { chime, notify } from '../core/notify.js';
import { claimAlert, loadAlerts } from '../core/prayer-alerts.js';

const ICONS = { Fajr: 'crescent', Dhuhr: 'sun', Asr: 'cloud-sun', Maghrib: 'sunset', Isha: 'moon' };
const prayerIcon = (name) => h('span', { class: 'prayer-ico' }, icon(name));
const PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
const notifyBeforeMin = () => getSettings().notifyBefore; // default 10, as the original

const state = {
  data: null, source: null, dateKey: null, timer: null, failed: false,
  zone: null, // IANA time zone of the place the times are for (null → the device's)
  region: null, // { country, city_ar, city_en } of that place, when known
  calc: null, // { method, school } used for the times shown
  days: null, // [yesterday, today, tomorrow] of the place, as returned by prayerTimesFor()
  checkState: 'pending', // comparison with aladhan.com: 'pending' | 'done' | 'failed'
  check: null, // its result, { ok, worst: { key, minutes } }
  geoFailed: false, // the visitor's position was wanted but not available
  loadId: 0, // the latest load(); answers of earlier ones are ignored
  coords: null, // coordinates the times are for, when known
};
const el = {};

/** Current wall-clock time of the place the prayer times are for. */
const placeNow = () => wallClock(state.zone);
export const prayerLabel = (key) => t(`prayer_${key.toLowerCase()}`);

/** "HH:MM" (24 h) → "hh:mm AM/PM" like the original, or unchanged when the visitor chose the 24-hour clock. */
export function formatTime(hhmm) {
  if (!hhmm) return '--:--';
  if (getSettings().timeFormat === '24') return hhmm;
  const [hh, mm] = hhmm.split(':').map(Number);
  return `${pad2(hh % 12 || 12)}:${pad2(mm)} ${hh >= 12 ? 'PM' : 'AM'}`;
}

function at(hhmm, base = new Date()) {
  const [hh, mm] = hhmm.split(':').map(Number);
  const d = new Date(base);
  d.setHours(hh, mm, 0, 0);
  return d;
}

/** Next prayer of a timetable by the wall clock alone. The page itself uses upcomingPrayer(), which has the real dates. */
export function nextPrayer(timings, now = placeNow()) {
  if (!timings) return null;
  const isha = at(timings.Isha, now);
  if (timings.Isha < timings.Fajr && isha > now) return { key: 'Isha', time: isha }; // last night's Isha, after midnight
  for (const key of PRAYERS) {
    const time = at(timings[key], now);
    if (key === 'Isha' && timings.Isha < timings.Fajr) time.setDate(time.getDate() + 1);
    if (time > now) return { key, time };
  }
  const time = at(timings.Fajr, now);
  time.setDate(time.getDate() + 1);
  return { key: 'Fajr', time };
}

/** The first prayer after now, from the calculated instants of three days: { key, time, clock } or null while loading. */
export function upcomingPrayer(now = Date.now()) {
  for (const day of state.days || []) {
    for (const key of PRAYERS) if (day.instants[key] > now) return { key, time: day.instants[key], clock: day.timings[key] };
  }
  return null;
}

function renderGrid() {
  if (!state.data) return;
  const next = upcomingPrayer();
  const cards = PRAYERS.map((key) => h('div', {
    class: `prayer-card${next?.key === key ? ' next' : state.days[1].instants[key] <= Date.now() ? ' is-past' : ''}`,
    attrs: next?.key === key ? { 'aria-current': 'time' } : {},
  }, prayerIcon(ICONS[key]), h('h3', { text: prayerLabel(key) }), h('p', { dir: 'ltr', text: formatTime(state.data.timings[key]) })));
  // Sunrise: the end of Fajr's time (not a prayer: no notification, never the "next prayer").
  if (state.data.timings.Sunrise) {
    cards.splice(1, 0, h('div', { class: 'sunrise-card' }, prayerIcon('sunrise'),
      h('h3', { text: t('pr_sunrise') }), h('p', { dir: 'ltr', text: formatTime(state.data.timings.Sunrise) }),
      h('span', { class: 'small', text: t('pr_sunrise_note') })));
  }
  el.grid.replaceChildren(...cards);
  document.dispatchEvent(new CustomEvent('prayerupdate')); // the home page's compact list follows the grid
}

function countryName(code) {
  try { return new Intl.DisplayNames([locale()], { type: 'region' }).of(code) || code; } catch { return code; }
}

const utcOffset = (hours) => {
  const m = Math.round(Math.abs(hours) * 60);
  return `UTC${hours < 0 ? '−' : '+'}${Math.floor(m / 60)}${m % 60 ? `:${pad2(m % 60)}` : ''}`;
};

/** Everything the times depend on, in words: place, country, time zone, method, Asr, high latitudes, own corrections. */
function renderDetails() {
  if (!el.details) return;
  if (!state.days || !state.calc) { el.details.replaceChildren(); return; }
  const settings = getSettings();
  const today = state.days[1];
  const country = state.region?.country;
  const basis = settings.prayerMethod !== 'auto' ? 'pr_basis_user' : COUNTRY_METHOD[country] ? 'pr_basis_country' : 'pr_basis_general';
  const own = ORDER.filter((k) => settings.prayerAdjust[k]).map((k) => `${prayerName(k)} ${settings.prayerAdjust[k] > 0 ? '+' : '−'}${Math.abs(settings.prayerAdjust[k])}`);
  const note = { GB: 'pr_note_gb', FR: 'pr_note_fr', TN: 'pr_note_tn' }[country];
  const rows = [
    ['pr_d_place', placeLabel()],
    ['pr_d_country', country ? countryName(country) : t('pr_d_unknown')],
    ['pr_d_zone', `${state.zone} (${utcOffset(today.offset)})`],
    ['pr_d_method', `${t(`pm_${state.calc.method}`)} — ${t(basis)}`],
    ['pr_d_asr', t(state.calc.school === 1 ? 'asr_hanafi' : 'asr_standard')],
    ['pr_d_high', today.polar ? t('pr_d_high_polar') : state.highLatitude ? t('pr_d_high_on', { rule: t(`hl_${settings.highLatitude}`), prayers: today.adjusted.map(prayerName).join(isArabic() ? '، ' : ', ') }) : t('pr_d_high_off')],
    ['pr_d_own', own.length ? own.join(isArabic() ? '، ' : ', ') : t('pr_d_none')],
  ];
  el.details.replaceChildren(
    h('dl', { class: 'facts' }, ...rows.flatMap(([k, v]) => [h('dt', { text: t(k) }), h('dd', { text: v, attrs: k === 'pr_d_zone' ? { dir: 'ltr' } : {} })])),
    ...(note && settings.prayerMethod === 'auto' ? [h('p', { class: 'note', text: t(note) })] : []),
  );
}
const prayerName = (key) => (key === 'Sunrise' ? t('pr_sunrise') : prayerLabel(key));

function renderHeader() {
  if (state.source === 'zone' && state.region) {
    el.location.textContent = t('prayer_loc_zone', {
      city: getLang() === 'ar' ? state.region.city_ar : state.region.city_en, country: countryName(state.region.country),
    });
  } else if (state.source) {
    const key = { geo: 'prayer_loc_current', city: 'pr_loc_city', place: 'pr_loc_city', coords: 'pr_loc_coords' }[state.source] || 'prayer_loc_default';
    el.location.textContent = t(key, { place: placeLabel() });
  }
  if (el.method) {
    el.method.hidden = !state.calc;
    if (state.calc) {
      el.method.textContent = t('prayer_method_info', {
        method: t(`pm_${state.calc.method}`), asr: t(state.calc.school === 1 ? 'asr_hanafi' : 'asr_standard'),
      });
    }
  }
  if (el.source) {
    el.source.hidden = !state.data;
    const compared = state.checkState === 'done' ? t('pr_check_done', { min: state.check.worst.minutes }) : state.checkState === 'failed' ? t('pr_check_failed') : '';
    el.source.textContent = `${t('pr_source_device')}${compared ? ` ${compared}` : ''}`;
  }
  if (el.warning) {
    const warn = [
      state.geoFailed ? t('pr_warn_geo', { place: placeLabel() }) : '',
      state.source === 'default' ? t('pr_warn_default') : '',
      state.checkState === 'failed' ? t('pr_warn_device') : '',
      state.check && !state.check.ok ? t('pr_warn_mismatch', { prayer: t(`pr_${state.check.worst.key.toLowerCase()}`), min: state.check.worst.minutes }) : '',
      state.days?.[1].polar ? t('pr_warn_polar') : state.highLatitude ? t('pr_warn_high_lat', { rule: t(`hl_${getSettings().highLatitude}`) }) : '',
    ].filter(Boolean).join(' ');
    el.warning.textContent = warn;
    el.warning.hidden = !warn;
  }
  renderDetails();
  if (el.placeName) el.placeName.textContent = placeLabel();
  const hijri = state.data?.hijri;
  if (hijri) {
    el.hijri.textContent = `${hijri.day} ${isArabic() ? hijri.month_ar : hijri.month_en} ${hijri.year} ${t('hijri_suffix')}`;
  } else {
    try {
      el.hijri.textContent = new Intl.DateTimeFormat(`${locale()}-u-ca-islamic-umalqura`, { day: 'numeric', month: 'long', year: 'numeric' }).format(placeNow());
    } catch { /* Intl calendar unsupported */ }
  }
}

let lastPosition = 0; // when the position was last read, for travellers who keep the page open
const POSITION_AGE = 30 * 60 * 1000;

function tick() {
  if (!state.data) return;
  if (localDateKey(placeNow()) !== state.dateKey) { load(); return; } // a new day at that place: recalculate
  const now = Date.now();
  const n = upcomingPrayer(now);
  if (!n) { load(); return; }
  const diff = Math.max(0, n.time - now);
  const sec = Math.floor(diff / 1000);
  el.nextName.textContent = prayerLabel(n.key);
  el.nextTime.textContent = formatTime(n.clock);
  el.countdown.textContent = `${pad2(Math.floor(sec / 3600))}:${pad2(Math.floor((sec % 3600) / 60))}:${pad2(sec % 60)}`;
  if (sec === 0 || diff % 60000 < 1000 || state.shownNext !== n.key) { state.shownNext = n.key; renderGrid(); } // keep the "next" highlight correct
  maybeNotify(n, sec);
}

// ---------------------------------------------------------------- notifications
const notificationsEnabled = () => getJSON(KEYS.notify, false) === true
  && 'Notification' in window && Notification.permission === 'granted';

/** One tag per prayer: "it is time" replaces the reminder of the same prayer instead of standing beside it. */
function announce(prayer, day, body, { now = false } = {}) {
  if (loadAlerts().sound) chime();
  return notify(t('notify_title'), {
    body, tag: `prayer-${day}-${prayer}`, url: '#/prayer', urgent: now,
    actions: [{ url: '#/prayer', title: t('px_open') }, ...(now ? [{ url: '#/adhkar', title: t('px_adhkar') }] : [])],
  });
}

// Browsers throttle timers in background tabs (to about once a minute), so notifications must not
// depend on a tick landing in a narrow window:
//  * "before": sent once, at any moment within the last notifyBeforeMin() minutes, stating the
//    real number of minutes left (e.g. when notifications are enabled 4 minutes before a prayer);
//  * "now": sent when the upcoming prayer changes because the previous one's time has passed.
function maybeNotify(next, secondsLeft) {
  const previous = state.lastNext;
  state.lastNext = next;
  if (!notificationsEnabled()) return;
  const now = Date.now();
  if (previous && previous.time.getTime() !== next.time.getTime() && previous.time <= now
      && now - previous.time < 5 * 60 * 1000) {
    const day = localDateKey(previous.time);
    if (claimAlert(previous.key, day, 'now')) announce(previous.key, day, t('notify_now', { prayer: prayerLabel(previous.key) }), { now: true });
  }
  const day = localDateKey(next.time);
  if (secondsLeft > 0 && secondsLeft <= notifyBeforeMin() * 60 && claimAlert(next.key, day, 'before')) {
    announce(next.key, day, t('notify_before', { min: Math.ceil(secondsLeft / 60), prayer: prayerLabel(next.key) }));
  }
}

export function renderNotifyButton(button) {
  const on = notificationsEnabled();
  button.textContent = on ? t('notify_enabled_state') : t('profile_notify_btn');
  button.setAttribute('aria-pressed', String(on));
}

export async function requestPrayerNotifications(button) {
  if (!('Notification' in window)) { toast(t('toast_notify_unsupported')); return; }
  if (notificationsEnabled()) { // second press turns them off
    setJSON(KEYS.notify, false);
    renderNotifyButton(button);
    return;
  }
  const permission = await Notification.requestPermission();
  setJSON(KEYS.notify, permission === 'granted');
  toast(permission === 'granted' ? t('px_granted') : t('px_denied'), { duration: 6000 });
  renderNotifyButton(button);
}

// ---------------------------------------------------------------- location choice (new key "prayerLocation")
/** { mode: 'auto' } | { mode: 'city', id } | { mode: 'place', name, country, latitude, longitude, zone } | { mode: 'coords', latitude, longitude } | { mode: 'geo' } */
export function savedLocation() {
  const v = getJSON(KEYS.prayerLocation, null);
  if (v?.mode === 'city' && placeById(v.id)) return { mode: 'city', id: v.id };
  if (v?.mode === 'place' && cleanPlace(v)) return cleanPlace(v);
  if (v?.mode === 'coords' && validCoordinates(Number(v.latitude), Number(v.longitude))) return { mode: 'coords', latitude: Number(v.latitude), longitude: Number(v.longitude) };
  if (v?.mode === 'geo') return { mode: 'geo' };
  return { mode: 'auto' };
}
function saveLocation(value) { setJSON(KEYS.prayerLocation, value); }

const cityName = (p) => (getLang() === 'ar' ? p.city_ar : p.city_en);
const withCountry = (name, country) => (country ? `${name}${isArabic() ? '، ' : ', '}${countryName(country)}` : name);
export function placeLabel() {
  if (state.source === 'coords' && state.coords) return t('pr_place_coords', { lat: state.coords.latitude.toFixed(2), lng: state.coords.longitude.toFixed(2) });
  if (state.source === 'geo') return state.region?.city_en ? `${t('pr_place_geo')} (${withCountry(cityName(state.region), state.region.country)})` : t('pr_place_geo');
  if (state.region) return withCountry(cityName(state.region), state.region.country);
  return '';
}

function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) { reject(new Error('unsupported')); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: +pos.coords.latitude.toFixed(4), longitude: +pos.coords.longitude.toFixed(4) }),
      reject,
      { timeout: 10000, maximumAge: 30 * 60 * 1000 },
    );
  });
}

/** Has the visitor already granted the location permission? (Never prompts.) */
async function geoAlreadyGranted() {
  try { return (await navigator.permissions?.query({ name: 'geolocation' }))?.state === 'granted'; } catch { return false; }
}

const civil = (d) => ({ year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() });

// Results by every input they depend on, so nothing is ever reused for another place, day or setting.
const memo = new Map();
function calculate(place, calc, date, extra) {
  const input = { ...place.coords, zone: place.zone, date, method: calc.method, school: calc.school, ...extra };
  const key = JSON.stringify(input);
  if (!memo.has(key)) {
    if (memo.size > 60) memo.clear();
    memo.set(key, prayerTimesFor(input));
  }
  return memo.get(key);
}

const cityRegion = (c, label) => ({ country: c.country, city_ar: label || c.ar?.[0] || c.name, city_en: c.name });
const zonePlace = (source, region) => ({ source, coords: { latitude: region.latitude, longitude: region.longitude }, zone: region.zone, region });

/** The place of some coordinates; rejects when its time zone cannot be determined. */
async function placeAt(source, coords) {
  const { zone, country, city } = await describePosition(coords.latitude, coords.longitude);
  return { source, coords, zone, region: country || city ? { country, ...(city ? cityRegion(city) : {}) } : null };
}

async function resolvePlace(useLocation) {
  const pref = savedLocation();
  if (pref.mode === 'city') return zonePlace('city', placeById(pref.id));
  if (pref.mode === 'place') return { source: 'place', coords: { latitude: pref.latitude, longitude: pref.longitude }, zone: pref.zone, region: { country: pref.country, city_ar: pref.name, city_en: pref.latin } };
  if (pref.mode === 'coords') return placeAt('coords', { latitude: pref.latitude, longitude: pref.longitude });
  // The current position, only when asked for (button) or already permitted (never a prompt on page load).
  let geoFailed = false;
  if (useLocation || await geoAlreadyGranted()) {
    let coords = null;
    try { coords = await getPosition(); } catch { geoFailed = useLocation || pref.mode === 'geo'; }
    if (coords) {
      lastPosition = Date.now();
      const place = await placeAt('geo', coords);
      if (useLocation) saveLocation({ mode: 'geo' });
      return place;
    }
  } else geoFailed = pref.mode === 'geo';
  // The device's time zone: its reference city, or its largest city. Then Amman, with a notice.
  const zone = deviceTimeZone();
  const region = regionForZone(zone);
  if (region) return { ...zonePlace('zone', region), geoFailed };
  try {
    const c = await largestCityIn(zone);
    if (c) return { ...zonePlace('zone', { ...c, ...cityRegion(c) }), geoFailed };
  } catch { /* city list not available */ }
  return { ...zonePlace('default', regionForZone(DEFAULT_ZONE)), geoFailed };
}

function fail() {
  Object.assign(state, { data: null, days: null, calc: null, failed: true, check: null, checkState: 'pending' });
  el.grid.replaceChildren(h('div', { class: 'error-state' }, h('p', { text: t('prayer_error') }),
    h('button', { class: 'btn btn-soft btn-small', type: 'button', text: t('btn_retry'), on: { click: () => load() } })));
  el.nextName.textContent = '--';
  el.nextTime.textContent = '--:--';
  el.countdown.textContent = '--:--:--';
  for (const x of [el.source, el.method, el.warning]) if (x) x.hidden = true;
  el.details?.replaceChildren();
  document.dispatchEvent(new CustomEvent('prayerupdate')); // the home card shows the error too, not an endless "loading"
}

async function load({ useLocation = false } = {}) {
  state.loadId += 1;
  const id = state.loadId;
  state.lastNext = null; // a new place or method: no "prayer time now" from the previous timetable
  clearInterval(state.timer);
  let place;
  let days;
  const settings = getSettings();
  let calc;
  try {
    place = await resolvePlace(useLocation);
    if (id !== state.loadId) return; // the visitor has changed something meanwhile
    calc = calculationFor(place.region?.country ?? null, settings);
    const extra = { highLatitudeRule: settings.highLatitude, adjustments: settings.prayerAdjust };
    days = [-1, 0, 1].map((shift) => {
      const d = wallClock(place.zone);
      d.setHours(12, 0, 0, 0);
      d.setDate(d.getDate() + shift);
      return calculate(place, calc, civil(d), extra);
    });
  } catch (err) {
    if (id !== state.loadId) return;
    console.warn('[prayer] times could not be calculated', err);
    fail();
    return;
  }
  Object.assign(state, {
    failed: false, days, calc, zone: place.zone, region: place.region, source: place.source, coords: place.coords, geoFailed: !!place.geoFailed,
    data: { timings: days[1].timings, hijri: null, timezone: place.zone }, highLatitude: days[1].highLatitude,
    check: null, checkState: 'pending', shownNext: null,
  });
  state.dateKey = localDateKey(placeNow());
  // Offer "use my location" whenever the times are not for the visitor's own position.
  el.locate.hidden = state.source === 'geo' || !navigator.geolocation;
  renderHeader();
  renderGrid();
  tick();
  state.timer = setInterval(tick, 1000);
  verify(id, place, calc, settings);
}

/** Second opinion: aladhan.com for the same place, day, method and rules. Never changes the times shown. */
async function verify(id, place, calc, settings) {
  const day = placeNow();
  try {
    const answer = await getPrayerTimes(place.source === 'default' ? null : place.coords, day, calc.method, calc.school, settings.highLatitude);
    if (id !== state.loadId) return;
    const same = calculate(place, calc, civil(day), { highLatitudeRule: settings.highLatitude, asService: true });
    state.check = crossCheck(answer.timings, same.timings);
    state.checkState = 'done';
    state.data.hijri = answer.hijri;
  } catch {
    if (id !== state.loadId) return;
    state.checkState = 'failed';
  }
  renderHeader();
  document.dispatchEvent(new CustomEvent('prayerupdate'));
}

// ---------------------------------------------------------------- location form
function fillCitySelect() {
  if (!el.city) return;
  const { jordan, others } = choosablePlaces();
  const opt = (p) => h('option', { value: p.id, text: `${cityName(p)} — ${countryName(p.country)}` });
  const value = el.city.value;
  el.city.replaceChildren(
    h('option', { value: '', text: t('pr_city_choose') }),
    h('optgroup', { label: countryName('JO') }, ...jordan.map(opt)),
    h('optgroup', { label: t('pr_city_other') }, ...others.sort((a, b) => cityName(a).localeCompare(cityName(b), locale())).map(opt)),
  );
  const pref = savedLocation();
  el.city.value = pref.mode === 'city' ? pref.id : value || '';
}

let chosen = null; // the city picked in the search, until the form is submitted
let searchId = 0;
async function renderSearch() {
  const query = el.search.value;
  searchId += 1;
  const id = searchId;
  let found = [];
  let message = '';
  try {
    found = await searchCities(query);
    if (!found.length && query.trim().length >= 2) message = t('pr_search_none');
  } catch { message = t('pr_search_error'); }
  if (id !== searchId) return;
  el.searchStatus.textContent = found.length ? t('pr_search_count', { n: found.length }) : message;
  el.results.replaceChildren(...found.map((c) => h('li', {}, h('button', {
    type: 'button', class: 'city-option', on: { click: () => pickCity(c) },
  }, h('strong', { text: c.label }), h('span', { class: 'small muted', text: `${c.label === c.name ? '' : `${c.name} · `}${countryName(c.country)}` })))));
}
function pickCity(c) {
  chosen = c;
  el.search.value = withCountry(c.label, c.country);
  el.results.replaceChildren();
  el.searchStatus.textContent = t('pr_search_picked', { place: el.search.value });
  el.city.value = ''; el.lat.value = ''; el.lng.value = '';
  el.formError.hidden = true;
  el.form.querySelector('[type="submit"]').focus();
}
function resetSearch() { chosen = null; if (el.search) { el.search.value = ''; el.results.replaceChildren(); el.searchStatus.textContent = ''; } }

function initLocationForm() {
  if (!el.form) return;
  fillCitySelect();
  el.change.addEventListener('click', () => {
    const open = el.form.hidden;
    el.form.hidden = !open;
    el.change.setAttribute('aria-expanded', String(open));
    if (open) {
      const pref = savedLocation();
      if (pref.mode === 'coords') { el.lat.value = pref.latitude; el.lng.value = pref.longitude; }
      resetSearch();
      (el.search || el.city).focus();
    }
  });
  const search = debounce(renderSearch, 180);
  el.search?.addEventListener('input', () => { chosen = null; search(); });
  el.search?.addEventListener('keydown', (e) => {
    const first = el.results.querySelector('button');
    if (first && !chosen && (e.key === 'Enter' || e.key === 'ArrowDown')) { e.preventDefault(); if (e.key === 'Enter') first.click(); else first.focus(); }
  });
  el.city.addEventListener('change', () => { if (el.city.value) { el.lat.value = ''; el.lng.value = ''; resetSearch(); } });
  el.form.addEventListener('submit', (event) => {
    event.preventDefault();
    el.formError.hidden = true;
    const lat = el.lat.value.trim() === '' ? NaN : Number(el.lat.value);
    const lng = el.lng.value.trim() === '' ? NaN : Number(el.lng.value);
    if (el.lat.value.trim() !== '' || el.lng.value.trim() !== '') {
      if (!validCoordinates(lat, lng)) { el.formError.textContent = t('pr_coords_invalid'); el.formError.hidden = false; el.lat.focus(); return; }
      saveLocation({ mode: 'coords', latitude: Math.round(lat * 10000) / 10000, longitude: Math.round(lng * 10000) / 10000 });
    } else if (chosen) {
      saveLocation({ mode: 'place', name: chosen.label, latin: chosen.name, country: chosen.country, latitude: chosen.latitude, longitude: chosen.longitude, zone: chosen.zone });
    } else if (el.city.value && placeById(el.city.value)) {
      saveLocation({ mode: 'city', id: el.city.value });
    } else {
      el.formError.textContent = t('pr_city_required'); el.formError.hidden = false; (el.search || el.city).focus(); return;
    }
    el.form.hidden = true;
    el.change.setAttribute('aria-expanded', 'false');
    toast(t('pr_place_saved'));
    load();
  });
  el.auto.addEventListener('click', () => {
    saveLocation({ mode: 'auto' });
    el.city.value = ''; el.lat.value = ''; el.lng.value = '';
    el.form.hidden = true;
    el.change.setAttribute('aria-expanded', 'false');
    load();
  });
  el.formGeo.addEventListener('click', () => {
    saveLocation({ mode: 'auto' });
    el.form.hidden = true;
    el.change.setAttribute('aria-expanded', 'false');
    load({ useLocation: true });
  });
}

export function initPrayer() {
  Object.assign(el, {
    grid: document.getElementById('prayerGrid'),
    location: document.getElementById('prayerLocation'),
    hijri: document.getElementById('hijriDateDisplay'),
    method: document.getElementById('prayerMethodInfo'),
    nextName: document.getElementById('nextPrayerName'),
    nextTime: document.getElementById('nextPrayerTime'),
    countdown: document.getElementById('prayerCountdown'),
    locate: document.getElementById('prayerLocateBtn'),
    source: document.getElementById('prayerSource'),
    warning: document.getElementById('prayerWarning'),
    placeName: document.getElementById('prayerPlaceName'),
    change: document.getElementById('prayerPlaceChange'),
    form: document.getElementById('prayerPlaceForm'),
    city: document.getElementById('prayerCity'),
    lat: document.getElementById('prayerLat'),
    lng: document.getElementById('prayerLng'),
    auto: document.getElementById('prayerPlaceAuto'),
    formGeo: document.getElementById('prayerPlaceGeo'),
    formError: document.getElementById('prayerPlaceError'),
    details: document.getElementById('prayerDetails'),
    search: document.getElementById('prayerCitySearch'),
    results: document.getElementById('prayerCityResults'),
    searchStatus: document.getElementById('prayerCityStatus'),
  });
  el.locate.addEventListener('click', () => { saveLocation({ mode: 'auto' }); load({ useLocation: true }); });
  initLocationForm();
  renderHeader();
  onLanguageChange(() => { fillCitySelect(); renderHeader(); renderGrid(); tick(); });
  // A new calculation method or Asr school in the settings: recalculate straight away.
  const keyOf = (v) => JSON.stringify([v.prayerMethod, v.asrSchool, v.highLatitude, v.prayerAdjust]);
  let calcKey = keyOf(getSettings());
  let format = getSettings().timeFormat;
  onSettingsChange((next) => {
    const key = keyOf(next);
    if (key !== calcKey) { calcKey = key; load(); }
    if (next.timeFormat !== format) { format = next.timeFormat; renderGrid(); tick(); }
  });
  // A traveller coming back to the page: a new position after half an hour, or a new device time zone.
  let zoneSeen = deviceTimeZone();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    const mode = savedLocation().mode;
    const zone = deviceTimeZone();
    const moved = zone !== zoneSeen && mode === 'auto';
    zoneSeen = zone;
    if (moved || (state.source === 'geo' && Date.now() - lastPosition > POSITION_AGE)) load();
    else tick();
  });
  load();
}

/** The calculation used for the times shown ({ method, school }), or null while loading. */
export const prayerCalculation = () => state.calc;

/** Today's timings and Hijri date as loaded for the prayer page ({ timings, hijri }), or null while loading. */
export const prayerData = () => state.data;
export const prayerFailed = () => !state.data && !!state.failed;
export const placeZone = () => state.zone;
/** Any day of the place the times are for: 0 is today there. { date, timings, instants } */
export function placeDay(shift) {
  if (shift >= -1 && shift <= 1) return { date: noonOf(shift), ...state.days[shift + 1] };
  const s = getSettings();
  const date = noonOf(shift);
  return { date, ...calculate({ coords: state.coords, zone: state.zone }, state.calc, civil(date), { highLatitudeRule: s.highLatitude, adjustments: s.prayerAdjust }) };
}
function noonOf(shift) {
  const d = placeNow();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + shift);
  return d;
}
export const reloadPrayers = () => load();
export const PRAYER_KEYS = PRAYERS;

export const _prayerState = state; // for tests
