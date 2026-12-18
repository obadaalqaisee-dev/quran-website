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

import { getPrayerTimes } from '../core/api.js';
import { h, localDateKey, pad2 } from '../core/dom.js';
import { getLang, isArabic, locale, onLanguageChange, t } from '../core/i18n.js';
import { DEFAULT_ZONE, calculationFor, deviceTimeZone, regionForZone, wallClock } from '../core/prayer-regions.js';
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
  el.grid.replaceChildren(...PRAYERS.map((key) => h('div', {
    class: `prayer-card${next?.key === key ? ' next' : ''}`,
    attrs: next?.key === key ? { 'aria-current': 'time' } : {},
  }, h('h3', { text: prayerLabel(key) }), h('p', { dir: 'ltr', text: formatTime(state.data.timings[key]) }))));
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
    el.location.textContent = t(state.source === 'geo' ? 'prayer_loc_current' : 'prayer_loc_default');
  }
  if (el.method) {
    el.method.hidden = !state.calc;
    if (state.calc) {
      el.method.textContent = t('prayer_method_info', {
        method: t(`pm_${state.calc.method}`), asr: t(state.calc.school === 1 ? 'asr_hanafi' : 'asr_standard'),
      });
    }
  }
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
  const options = { body, icon: 'assets/icons/icon-192.png', badge: 'assets/icons/favicon-32.png', lang: locale(), tag: 'prayer' };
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

// ---------------------------------------------------------------- loading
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

async function load({ useLocation = true } = {}) {
  state.failed = false;
  let coords = null;
  if (useLocation) {
    try { coords = await getPosition(); } catch { coords = null; }
  }
  const settings = getSettings();
  const deviceZone = deviceTimeZone();
  const region = regionForZone(deviceZone); // the visitor's region, from the device's time zone
  const places = [];
  if (coords) places.push({ source: 'geo', coords, zone: deviceZone, region });
  if (region) places.push({ source: 'zone', coords: { latitude: region.latitude, longitude: region.longitude }, zone: region.zone, region });
  places.push({ source: 'default', coords: null, zone: DEFAULT_ZONE, region: regionForZone(DEFAULT_ZONE) });
  // Try each place in turn (e.g. when the lookup by position fails upstream, as the original fell back to Amman).
  let loaded = null;
  for (const place of places) {
    const calc = calculationFor(place.region?.country ?? null, settings);
    try {
      const data = await getPrayerTimes(place.coords, wallClock(place.zone), calc.method, calc.school);
      loaded = { data, source: place.source, calc, zone: data.timezone || place.zone, region: place.region };
      break;
    } catch { /* next place */ }
  }
  Object.assign(state, loaded || { data: null, calc: null });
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
  });
  el.locate.addEventListener('click', () => load({ useLocation: true }));
  renderHeader();
  onLanguageChange(() => { renderHeader(); renderGrid(); tick(); });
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
