// Prayer times, Hijri date, next-prayer countdown, and prayer notifications: a warning within the last
// N minutes (10 by default, configurable in the settings) and one at prayer time, while the site is open.
//
// Where the times are for (in order): the visitor's position (geolocation); else the reference city of the
// device's time zone (core/prayer-regions.js); else Amman, Jordan (the original default).
// How they are calculated: the authority of the visitor's country (Umm al-Qura in Saudi Arabia, the
// Egyptian authority in Egypt, the Jordanian ministry in Jordan and Palestine…) and its Asr school, unless
// the visitor chose another method or school in the settings.
// The countdown and the "next prayer" use the wall clock of the place the times are for, so they stay
// right even when the device is set to another time zone.
//
// Accuracy audit (docs/prayer_times_accuracy_audit.md):
//  * the visitor can choose the place explicitly (a Jordanian city, a reference city, or coordinates); a GPS
//    position is used only after the visitor asked for it (or had already granted the permission);
//  * the country — hence the official method — of a GPS position comes from the time zone the service reports
//    for it (or the nearest known city), not from the device's time zone;
//  * malformed answers are rejected; the times are cross-checked against an on-device astronomical calculation
//    (core/prayer-calc.js) and a large difference is shown as a warning;
//  * when the service cannot be reached, the on-device calculation is shown, labelled as approximate;
//  * the source and method are always shown; Sunrise is shown (it is not a prayer, so it has no notification).

import { getPrayerTimes } from '../core/api.js';
import { h, localDateKey, pad2 } from '../core/dom.js';
import { getLang, isArabic, locale, onLanguageChange, t } from '../core/i18n.js';
import { DEFAULT_ZONE, calculationFor, choosablePlaces, deviceTimeZone, nearestPlace, placeById, regionForZone, wallClock } from '../core/prayer-regions.js';
import { crossCheck, prayerTimesFor, validCoordinates } from '../core/prayer-calc.js';
import { getSettings, onSettingsChange } from '../core/settings.js';
import { KEYS, getJSON, setJSON } from '../core/storage.js';
import { toast } from '../core/toast.js';

const PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
const notifyBeforeMin = () => getSettings().notifyBefore; // default 10, as the original

const state = {
  data: null, source: null, dateKey: null, timer: null, failed: false, notified: new Set(),
  zone: null, // IANA time zone of the place the times are for (null → the device's)
  region: null, // { country, city_ar, city_en } of that place, when known
  calc: null, // { method, school } used for the times shown
  origin: null, // 'service' (aladhan.com, directly or through the backend) | 'device' (on-device calculation)
  check: null, // result of the cross-check with the on-device calculation
  coords: null, // coordinates the times are for, when known
};
const el = {};

/** Current wall-clock time of the place the prayer times are for. */
const placeNow = () => wallClock(state.zone);
export const prayerLabel = (key) => t(`prayer_${key.toLowerCase()}`);

/** "HH:MM" (24 h) → "hh:mm AM/PM" like the original. */
export function formatTime(hhmm) {
  if (!hhmm) return '--:--';
  const [hh, mm] = hhmm.split(':').map(Number);
  return `${pad2(hh % 12 || 12)}:${pad2(mm)} ${hh >= 12 ? 'PM' : 'AM'}`;
}

function at(hhmm, base = new Date()) {
  const [hh, mm] = hhmm.split(':').map(Number);
  const d = new Date(base);
  d.setHours(hh, mm, 0, 0);
  return d;
}

export function nextPrayer(timings, now = placeNow()) {
  if (!timings) return null;
  for (const key of PRAYERS) {
    const time = at(timings[key], now);
    if (time > now) return { key, time };
  }
  const time = at(timings.Fajr, now);
  time.setDate(time.getDate() + 1);
  return { key: 'Fajr', time };
}

function renderGrid() {
  if (!state.data) return;
  const next = nextPrayer(state.data.timings);
  const cards = PRAYERS.map((key) => h('div', {
    class: `prayer-card${next?.key === key ? ' next' : ''}`,
    attrs: next?.key === key ? { 'aria-current': 'time' } : {},
  }, h('h3', { text: prayerLabel(key) }), h('p', { dir: 'ltr', text: formatTime(state.data.timings[key]) })));
  // Sunrise: the end of Fajr's time (not a prayer: no notification, never the "next prayer").
  if (state.data.timings.Sunrise) {
    cards.splice(1, 0, h('div', { class: 'sunrise-card' },
      h('h3', { text: t('pr_sunrise') }), h('p', { dir: 'ltr', text: formatTime(state.data.timings.Sunrise) }),
      h('span', { class: 'small', text: t('pr_sunrise_note') })));
  }
  el.grid.replaceChildren(...cards);
  document.dispatchEvent(new CustomEvent('prayerupdate')); // the home page's compact list follows the grid
}

function countryName(code) {
  try { return new Intl.DisplayNames([locale()], { type: 'region' }).of(code) || code; } catch { return code; }
}

function renderHeader() {
  if (state.source === 'zone' && state.region) {
    el.location.textContent = t('prayer_loc_zone', {
      city: getLang() === 'ar' ? state.region.city_ar : state.region.city_en, country: countryName(state.region.country),
    });
  } else if (state.source) {
    const key = { geo: 'prayer_loc_current', city: 'pr_loc_city', coords: 'pr_loc_coords' }[state.source] || 'prayer_loc_default';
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
    el.source.hidden = !state.origin;
    if (state.origin) el.source.textContent = t(state.origin === 'device' ? 'pr_source_device' : 'pr_source_service');
  }
  if (el.warning) {
    let warn = '';
    if (state.origin === 'device') warn = t('pr_warn_device');
    else if (state.check && !state.check.ok) warn = t('pr_warn_mismatch', { prayer: t(`pr_${state.check.worst.key.toLowerCase()}`), min: state.check.worst.minutes });
    else if (state.source === 'default') warn = t('pr_warn_default');
    if (state.highLatitude) warn = `${warn ? `${warn} ` : ''}${t('pr_warn_high_lat')}`;
    el.warning.textContent = warn;
    el.warning.hidden = !warn;
  }
  if (el.placeName) el.placeName.textContent = placeLabel();
  const hijri = state.data?.hijri;
  if (hijri) {
    el.hijri.textContent = `${hijri.day} ${isArabic() ? hijri.month_ar : hijri.month_en} ${hijri.year} ${t('hijri_suffix')}`;
  } else {
    try {
      el.hijri.textContent = new Intl.DateTimeFormat(`${locale()}-u-ca-islamic`, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    } catch { /* Intl calendar unsupported */ }
  }
}

function tick() {
  if (!state.data) return;
  const now = placeNow();
  if (localDateKey(now) !== state.dateKey) { load(); return; } // a new day at that place: refresh times
  const n = nextPrayer(state.data.timings, now);
  const diff = Math.max(0, n.time - now);
  const sec = Math.floor(diff / 1000);
  el.nextName.textContent = prayerLabel(n.key);
  el.nextTime.textContent = formatTime(state.data.timings[n.key]);
  el.countdown.textContent = `${pad2(Math.floor(sec / 3600))}:${pad2(Math.floor((sec % 3600) / 60))}:${pad2(sec % 60)}`;
  if (sec === 0 || diff % 60000 < 1000) renderGrid(); // keep the "next" highlight correct
  maybeNotify(n, sec);
}

// ---------------------------------------------------------------- notifications
const notificationsEnabled = () => getJSON(KEYS.notify, false) === true
  && 'Notification' in window && Notification.permission === 'granted';

async function showNotification(body) {
  const title = t('notify_title');
  // One tag per notification text, so a "before" and a "now" notification do not replace each other, and a
  // repeated one (e.g. after a reload) replaces its earlier copy instead of stacking.
  const options = { body, icon: 'assets/icons/icon-192.png', badge: 'assets/icons/favicon-32.png', lang: locale(), tag: `prayer-${body.length}-${body.slice(0, 24)}` };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) { await reg.showNotification(title, options); return; }
  } catch { /* fall back to the page API */ }
  try { new Notification(title, options); } catch { /* ignore */ }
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
  const now = placeNow();
  if (previous && previous.time.getTime() !== next.time.getTime() && previous.time <= now
      && now - previous.time < 5 * 60 * 1000) {
    const key = `${localDateKey(previous.time)}:${previous.key}:now`;
    if (!state.notified.has(key)) {
      state.notified.add(key);
      showNotification(t('notify_now', { prayer: prayerLabel(previous.key) }));
    }
  }
  const before = `${localDateKey(next.time)}:${next.key}:before`;
  if (secondsLeft > 0 && secondsLeft <= notifyBeforeMin() * 60 && !state.notified.has(before)) {
    state.notified.add(before);
    showNotification(t('notify_before', { min: Math.ceil(secondsLeft / 60), prayer: prayerLabel(next.key) }));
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
  toast(permission === 'granted' ? t('toast_notify_granted') : t('toast_notify_denied'));
  renderNotifyButton(button);
}

// ---------------------------------------------------------------- location choice (new key "prayerLocation")
/** { mode: 'auto' } | { mode: 'city', id } | { mode: 'coords', latitude, longitude } | { mode: 'geo' } */
export function savedLocation() {
  const v = getJSON(KEYS.prayerLocation, null);
  if (v?.mode === 'city' && placeById(v.id)) return { mode: 'city', id: v.id };
  if (v?.mode === 'coords' && validCoordinates(Number(v.latitude), Number(v.longitude))) return { mode: 'coords', latitude: Number(v.latitude), longitude: Number(v.longitude) };
  if (v?.mode === 'geo') return { mode: 'geo' };
  return { mode: 'auto' };
}
function saveLocation(value) { setJSON(KEYS.prayerLocation, value); }

const cityName = (p) => (getLang() === 'ar' ? p.city_ar : p.city_en);
function placeLabel() {
  if (state.source === 'coords' && state.coords) return t('pr_place_coords', { lat: state.coords.latitude.toFixed(2), lng: state.coords.longitude.toFixed(2) });
  if (state.source === 'geo') return t('pr_place_geo');
  if (state.region) return `${cityName(state.region)}${getLang() === 'ar' ? '، ' : ', '}${countryName(state.region.country)}`;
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

/** On-device calculation for a place (used for the cross-check and as the labelled fallback). */
function localTimes(coords, zone, calc) {
  if (!coords || !zone) return null;
  try { return prayerTimesFor({ ...coords, zone, date: civil(wallClock(zone)), method: calc.method, school: calc.school }); } catch { return null; }
}

async function load({ useLocation = false } = {}) {
  state.failed = false;
  state.lastNext = null; // a new place or method: no "prayer time now" from the previous timetable
  const settings = getSettings();
  const pref = savedLocation();
  const deviceZone = deviceTimeZone();
  const zoneRegion = regionForZone(deviceZone); // the visitor's region, from the device's time zone
  const places = [];
  // 1. What the visitor chose.
  if (pref.mode === 'city') {
    const p = placeById(pref.id);
    places.push({ source: 'city', coords: { latitude: p.latitude, longitude: p.longitude }, zone: p.zone, region: p });
  } else if (pref.mode === 'coords') {
    const near = nearestPlace(pref.latitude, pref.longitude);
    const region = near && near.km < 150 ? near.place : null;
    places.push({ source: 'coords', coords: { latitude: pref.latitude, longitude: pref.longitude }, zone: region?.zone ?? deviceZone, region, guessed: true });
  }
  // 2. The current position, only when asked for (button) or already permitted (never a prompt on page load).
  if (!places.length && (useLocation || await geoAlreadyGranted())) {
    let coords = null;
    try { coords = await getPosition(); } catch { coords = null; }
    if (coords) {
      const near = nearestPlace(coords.latitude, coords.longitude);
      const region = near && near.km < 150 ? near.place : zoneRegion;
      places.push({ source: 'geo', coords, zone: region?.zone ?? deviceZone, region, guessed: true });
      if (useLocation) saveLocation({ mode: 'geo' });
    }
  }
  // 3. The device's time zone, then 4. Amman (the original default; the interface asks to choose a city).
  if (zoneRegion) places.push({ source: 'zone', coords: { latitude: zoneRegion.latitude, longitude: zoneRegion.longitude }, zone: zoneRegion.zone, region: zoneRegion });
  places.push({ source: 'default', coords: null, zone: DEFAULT_ZONE, region: regionForZone(DEFAULT_ZONE) });

  let loaded = null;
  for (const place of places) {
    let calc = calculationFor(place.region?.country ?? null, settings);
    try {
      let data = await getPrayerTimes(place.coords, wallClock(place.zone), calc.method, calc.school);
      // The service reports the time zone of the coordinates: it gives the country (and so the official method)
      // when the place was only guessed from the nearest city or from the device.
      const reported = regionForZone(data.timezone);
      if (place.guessed && reported && reported.country !== place.region?.country) {
        place.region = place.source === 'coords' || place.source === 'geo' ? { ...reported, reportedOnly: true } : reported;
        const better = calculationFor(reported.country, settings);
        if (better.method !== calc.method || better.school !== calc.school) {
          calc = better;
          data = await getPrayerTimes(place.coords, wallClock(data.timezone), calc.method, calc.school);
        }
      }
      loaded = { data, source: place.source, calc, zone: data.timezone || place.zone, region: place.region, origin: 'service', coords: place.coords };
      break;
    } catch { /* next place */ }
  }
  // Service unreachable: the on-device calculation for the best known place, clearly labelled as approximate.
  if (!loaded) {
    const place = places.find((p) => p.coords) || { source: 'default', coords: { latitude: 31.9539, longitude: 35.9106 }, zone: DEFAULT_ZONE, region: regionForZone(DEFAULT_ZONE) };
    const calc = calculationFor(place.region?.country ?? null, settings);
    const local = localTimes(place.coords, place.zone, calc);
    if (local && Object.values(local.timings).every(Boolean)) {
      loaded = { data: { timings: local.timings, hijri: null, timezone: place.zone }, source: place.source, calc, zone: place.zone, region: place.region, origin: 'device', coords: place.coords, highLatitude: local.highLatitude };
    }
  }
  Object.assign(state, loaded || { data: null, calc: null, origin: null }, { check: null });
  if (!loaded?.highLatitude) state.highLatitude = false;
  if (state.origin === 'service') {
    const coords = state.coords || { latitude: 31.9539, longitude: 35.9106 }; // the by-city default is Amman
    const local = localTimes(coords, state.zone, state.calc);
    if (local) { state.check = crossCheck(state.data.timings, local.timings, { method: state.calc.method }); state.highLatitude = local.highLatitude; }
  }
  state.dateKey = localDateKey(placeNow());
  // Offer "use my location" whenever the times are not for the visitor's own position.
  el.locate.hidden = state.source === 'geo' || !navigator.geolocation;
  if (!state.data) {
    el.grid.replaceChildren(h('div', { class: 'error-state' }, h('p', { text: t('prayer_error') }),
      h('button', { class: 'btn btn-soft btn-small', type: 'button', text: t('btn_retry'), on: { click: () => load() } })));
    el.nextName.textContent = '--';
    state.failed = true;
    document.dispatchEvent(new CustomEvent('prayerupdate')); // the home card shows the error too, not an endless "loading"
    return;
  }
  renderHeader();
  renderGrid();
  tick();
  clearInterval(state.timer);
  state.timer = setInterval(tick, 1000);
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
      el.city.focus();
    }
  });
  el.city.addEventListener('change', () => { if (el.city.value) { el.lat.value = ''; el.lng.value = ''; } });
  el.form.addEventListener('submit', (event) => {
    event.preventDefault();
    el.formError.hidden = true;
    const lat = el.lat.value.trim() === '' ? NaN : Number(el.lat.value);
    const lng = el.lng.value.trim() === '' ? NaN : Number(el.lng.value);
    if (el.lat.value.trim() !== '' || el.lng.value.trim() !== '') {
      if (!validCoordinates(lat, lng)) { el.formError.textContent = t('pr_coords_invalid'); el.formError.hidden = false; el.lat.focus(); return; }
      saveLocation({ mode: 'coords', latitude: Math.round(lat * 10000) / 10000, longitude: Math.round(lng * 10000) / 10000 });
    } else if (el.city.value && placeById(el.city.value)) {
      saveLocation({ mode: 'city', id: el.city.value });
    } else {
      el.formError.textContent = t('pr_city_required'); el.formError.hidden = false; el.city.focus(); return;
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
  });
  el.locate.addEventListener('click', () => { saveLocation({ mode: 'auto' }); load({ useLocation: true }); });
  initLocationForm();
  renderHeader();
  onLanguageChange(() => { fillCitySelect(); renderHeader(); renderGrid(); tick(); });
  // A new calculation method or Asr school in the settings: recalculate straight away.
  let calcKey = JSON.stringify([getSettings().prayerMethod, getSettings().asrSchool]);
  onSettingsChange((next) => {
    const key = JSON.stringify([next.prayerMethod, next.asrSchool]);
    if (key !== calcKey) { calcKey = key; load(); }
  });
  load();
}

/** Next prayer for the dashboard: { key, time } or null while loading. */
export const upcomingPrayer = () => (state.data ? nextPrayer(state.data.timings) : null);
/** The calculation used for the times shown ({ method, school }), or null while loading. */
export const prayerCalculation = () => state.calc;

/** Today's timings and Hijri date as loaded for the prayer page ({ timings, hijri }), or null while loading. */
export const prayerData = () => state.data;
export const prayerFailed = () => !state.data && !!state.failed;
export const reloadPrayers = () => load();
export const PRAYER_KEYS = PRAYERS;

export const _prayerState = state; // for tests
