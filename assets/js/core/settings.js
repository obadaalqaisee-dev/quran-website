// Personal preferences added by the platform evolution, stored under a NEW key ("userSettings").
// Preferences that already had their own key (theme, lang, reciter, playbackRate, quranFontScale,
// prayerNotify) keep using it; the settings dialog reads and writes those same keys.

import { KEYS, getJSON, setJSON } from './storage.js';
import { HIGH_LATITUDE_RULES, cleanAdjustments } from './prayer-calc.js';
import { METHODS } from './prayer-regions.js';

export const DEFAULTS = Object.freeze({
  dailyGoal: 10, // ayahs to read per day
  notifyBefore: 10, // minutes before a prayer (the original fixed value)
  alwaysTafsir: false, // show Tafsir al-Muyassar in every interface language (originally Arabic UI only)
  arTranslation: 'en.sahih', // translation shown under the tafsir in the Arabic interface (original)
  prayerMethod: 'auto', // prayer-time calculation method: 'auto' (by region) or an aladhan.com method id
  asrSchool: 'auto', // Asr: 'auto' (by region), 0 standard (Shafi'i, Maliki, Hanbali) or 1 Hanafi
  highLatitude: 'angle', // limit of Fajr and Isha at high latitudes: 'angle', 'seventh' or 'middle' (core/prayer-calc.js)
  timeFormat: '12', // clock of the prayer times: '12' (original) or '24'
  prayerAdjust: Object.freeze(cleanAdjustments(null)), // the visitor's own correction of each time, in minutes
});
export const NOTIFY_CHOICES = [5, 10, 15, 20, 30];
export const TRANSLATIONS = ['en.sahih', 'es.cortes', 'fr.hamidullah'];

// A stored whole number (or its string form); anything else ("auto", "", null…) → NaN.
const asInt = (v) => (typeof v === 'number' || (typeof v === 'string' && /^\d+$/.test(v)) ? Number(v) : NaN);

const listeners = new Set();
export const onSettingsChange = (fn) => listeners.add(fn);

export function getSettings() {
  const raw = getJSON(KEYS.settings, {});
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return {
    dailyGoal: Math.min(1000, Math.max(1, Number(s.dailyGoal) || DEFAULTS.dailyGoal)),
    notifyBefore: NOTIFY_CHOICES.includes(Number(s.notifyBefore)) ? Number(s.notifyBefore) : DEFAULTS.notifyBefore,
    alwaysTafsir: s.alwaysTafsir === true,
    arTranslation: TRANSLATIONS.includes(s.arTranslation) ? s.arTranslation : DEFAULTS.arTranslation,
    prayerMethod: METHODS.includes(asInt(s.prayerMethod)) ? asInt(s.prayerMethod) : 'auto',
    asrSchool: [0, 1].includes(asInt(s.asrSchool)) ? asInt(s.asrSchool) : 'auto',
    highLatitude: HIGH_LATITUDE_RULES.includes(s.highLatitude) ? s.highLatitude : DEFAULTS.highLatitude,
    timeFormat: s.timeFormat === '24' ? '24' : '12',
    prayerAdjust: cleanAdjustments(s.prayerAdjust),
  };
}

export function updateSettings(partial) {
  const next = { ...getSettings(), ...partial };
  setJSON(KEYS.settings, next);
  for (const fn of listeners) fn(next);
  return next;
}
