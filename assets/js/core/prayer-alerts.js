// What the prayer notifications announce, and which were already sent (kept across reloads and tabs, so that none is repeated).
// Pure except for the two storage calls; unit-tested in tests/unit/prayer-alerts.test.mjs.

import { KEYS, getJSON, setJSON } from './storage.js';

export const ALERT_PRAYERS = Object.freeze(['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']);
const SENT_MAX = 24;

export function cleanAlerts(raw) {
  const v = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return {
    off: ALERT_PRAYERS.filter((k) => Array.isArray(v.off) && v.off.includes(k)), // prayers without notifications
    before: v.before !== false, // the reminder some minutes before
    now: v.now !== false, // the notice when the time begins
    sound: v.sound === true, // a soft tone from the open page
    sent: Array.isArray(v.sent) ? v.sent.filter((k) => typeof k === 'string').slice(-SENT_MAX) : [],
  };
}
export const loadAlerts = () => cleanAlerts(getJSON(KEYS.prayerAlerts, null));
export function updateAlerts(partial) {
  const next = cleanAlerts({ ...loadAlerts(), ...partial });
  setJSON(KEYS.prayerAlerts, next);
  return next;
}

/** Is this notice wanted and not sent yet? Marks it as sent when it is. `kind`: 'before' | 'now'. */
export function claimAlert(prayer, day, kind) {
  const alerts = loadAlerts();
  const id = `${day}:${prayer}:${kind}`;
  if (!alerts[kind] || alerts.off.includes(prayer) || alerts.sent.includes(id)) return false;
  updateAlerts({ sent: [...alerts.sent, id] });
  return true;
}

// ------------------------------------------------------------------ calendar file (RFC 5545)
const stamp = (d) => `${d.toISOString().slice(0, 19).replace(/[-:]/g, '')}Z`;
const text = (s) => String(s).replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
/** Lines longer than 75 bytes are folded, never inside a character. */
function fold(line) {
  const out = [];
  let part = '';
  let size = 0;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (size + n > 74) { out.push(part); part = ' '; size = 1; }
    part += ch;
    size += n;
  }
  return [...out, part].join('\r\n');
}

/**
 * Prayer times as a calendar whose alarms ring from the phone's own calendar, with the site closed.
 * `events`: [{ key, title, at: Date }]; `before`: minutes of the first alarm (0: only at the time itself).
 */
export function prayerCalendar(events, { name, place, before = 0, now = new Date() }) {
  const alarm = (minutes, title) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${text(title)}`, `TRIGGER:${minutes ? `-PT${minutes}M` : 'PT0M'}`, 'END:VALARM'];
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Noble Quran//Prayer times//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${text(name)}`];
  for (const e of events) {
    lines.push('BEGIN:VEVENT', `UID:${e.key.toLowerCase()}-${stamp(e.at).slice(0, 8)}@quran-website`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(e.at)}`, 'DURATION:PT15M',
      `SUMMARY:${text(e.title)}`, ...(place ? [`LOCATION:${text(place)}`] : []), 'TRANSP:TRANSPARENT', ...(before ? alarm(before, e.title) : []), ...alarm(0, e.title), 'END:VEVENT');
  }
  return `${[...lines, 'END:VCALENDAR'].map(fold).join('\r\n')}\r\n`;
}

// ------------------------------------------------------------------ the night
/** Middle and last third of the night, counted from Maghrib to the next Fajr. */
export function nightTimes(maghrib, fajr) {
  const length = fajr - maghrib;
  return { midnight: new Date(+maghrib + length / 2), lastThird: new Date(+maghrib + (length * 2) / 3) };
}
