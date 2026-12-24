// Qibla finder (part of the «Prayer & time» page). The direction is the initial great-circle bearing from the
// visitor to the Kaaba (core/prayer-calc.js qiblaBearing, unit-tested against published bearings).
//
// Privacy: nothing is sent anywhere — the bearing is computed on the device. The position is requested only when
// the visitor presses the button (never on page load). Without a position, the place chosen for the prayer times
// (a city or coordinates) is used, so it also works without the geolocation permission.
// Compass: DeviceOrientation is used when the device has one (iOS needs a tap to grant it). Without a sensor the
// page shows the bearing from true north and how to use it with a physical compass or a map.

import { getLang, onLanguageChange, t } from '../core/i18n.js';
import { distanceToKaaba, qiblaBearing, validCoordinates } from '../core/prayer-calc.js';
import { placeById } from '../core/prayer-regions.js';
import { savedLocation } from './prayer.js';

const el = {};
const state = { coords: null, label: '', heading: null, listening: false };

const fmtDeg = (d) => `${Math.round(d)}°`;
const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const cardinal = (deg) => t(`qb_dir_${COMPASS[Math.round(deg / 45) % 8]}`);

function fromSavedPlace() {
  const pref = savedLocation();
  if (pref.mode === 'city') {
    const p = placeById(pref.id);
    return { coords: { latitude: p.latitude, longitude: p.longitude }, label: getLang() === 'ar' ? p.city_ar : p.city_en };
  }
  if (pref.mode === 'place') return { coords: { latitude: pref.latitude, longitude: pref.longitude }, label: getLang() === 'ar' ? pref.name : pref.latin };
  if (pref.mode === 'coords') return { coords: { latitude: pref.latitude, longitude: pref.longitude }, label: `${pref.latitude.toFixed(2)}, ${pref.longitude.toFixed(2)}` };
  return null;
}

function render() {
  if (!el.root) return;
  if (!state.coords) {
    el.bearing.textContent = '—';
    el.detail.textContent = t('qb_need_location');
    el.needle.style.setProperty('--qibla', '0deg');
    el.root.classList.remove('has-bearing');
    return;
  }
  const bearing = qiblaBearing(state.coords.latitude, state.coords.longitude);
  el.root.classList.add('has-bearing');
  el.bearing.textContent = fmtDeg(bearing);
  el.detail.textContent = t('qb_detail', {
    deg: bearing.toFixed(1), dir: cardinal(bearing), km: Math.round(distanceToKaaba(state.coords.latitude, state.coords.longitude)).toLocaleString(),
    place: state.label,
  });
  // With a live heading the dial turns so that its "north" follows the real north.
  const heading = state.heading ?? 0;
  el.dial.style.setProperty('--heading', `${-heading}deg`);
  el.needle.style.setProperty('--qibla', `${bearing}deg`);
  if (state.heading != null) {
    const off = ((bearing - state.heading + 540) % 360) - 180;
    el.live.textContent = Math.abs(off) <= 5 ? t('qb_facing') : t(off > 0 ? 'qb_turn_right' : 'qb_turn_left', { deg: Math.round(Math.abs(off)) });
    el.root.classList.toggle('is-facing', Math.abs(off) <= 5);
  }
}

function onOrientation(event) {
  let heading = null;
  if (typeof event.webkitCompassHeading === 'number') heading = event.webkitCompassHeading; // iOS: true heading
  else if (event.absolute && typeof event.alpha === 'number') heading = (360 - event.alpha) % 360;
  if (heading == null) return;
  state.heading = heading;
  el.sensor.textContent = t('qb_sensor_on');
  render();
}

async function startCompass() {
  try {
    if (typeof DeviceOrientationEvent?.requestPermission === 'function') {
      const r = await DeviceOrientationEvent.requestPermission();
      if (r !== 'granted') { el.sensor.textContent = t('qb_sensor_denied'); return; }
    }
  } catch { el.sensor.textContent = t('qb_sensor_none'); return; }
  if (!('DeviceOrientationEvent' in window)) { el.sensor.textContent = t('qb_sensor_none'); return; }
  if (!state.listening) {
    window.addEventListener('deviceorientationabsolute', onOrientation);
    window.addEventListener('deviceorientation', onOrientation);
    state.listening = true;
  }
  el.sensor.textContent = t('qb_sensor_waiting');
  // No reading after a moment: the device has no usable compass.
  setTimeout(() => { if (state.heading == null) el.sensor.textContent = t('qb_sensor_none'); }, 2500);
}

function locate() {
  if (!navigator.geolocation) { el.status.textContent = t('qb_geo_unsupported'); return; }
  el.status.textContent = t('qb_locating');
  navigator.geolocation.getCurrentPosition((pos) => {
    const coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
    if (!validCoordinates(coords.latitude, coords.longitude)) { el.status.textContent = t('qb_geo_failed'); return; }
    state.coords = coords;
    state.label = t('qb_your_position');
    el.status.textContent = '';
    render();
  }, () => { el.status.textContent = t('qb_geo_failed'); }, { timeout: 10000, maximumAge: 10 * 60 * 1000 });
}

export function initQibla() {
  el.root = document.getElementById('qiblaCard');
  if (!el.root) return;
  Object.assign(el, {
    dial: document.getElementById('qiblaDial'),
    needle: document.getElementById('qiblaNeedle'),
    bearing: document.getElementById('qiblaBearing'),
    detail: document.getElementById('qiblaDetail'),
    status: document.getElementById('qiblaStatus'),
    sensor: document.getElementById('qiblaSensor'),
    live: document.getElementById('qiblaLive'),
  });
  document.getElementById('qiblaLocate').addEventListener('click', locate);
  document.getElementById('qiblaCompass').addEventListener('click', startCompass);
  const saved = fromSavedPlace();
  if (saved) Object.assign(state, saved);
  // The prayer page's location choice also moves the Qibla (unless a GPS position was taken here).
  document.addEventListener('prayerupdate', () => {
    if (state.label === t('qb_your_position')) return;
    const next = fromSavedPlace();
    if (next) { Object.assign(state, next); render(); }
  });
  onLanguageChange(render);
  render();
}

export const _qiblaState = state; // for tests
