// Hijri calendar and Islamic occasions (part of the «Prayer & time» page).
//
// Dates come from the browser's own calendar data (Intl: Umm al-Qura, the tabular "civil" calendar, or the tabular
// calendar with the astronomical epoch), with an optional ±2-day adjustment for local moon sighting. They are
// calculated, not announced: the page says so, and the start of Ramadan, the Eids and Arafah follow the visitor's
// local authority. Occasions are defined by their Hijri date only; their short explanations make no new claims.
//
// Stored (new keys): hijriPrefs { calendar, adjust }, hijriReminders { ids: [..], last: 'YYYY-MM-DD' }.

import { h, localDateKey } from '../core/dom.js';
import { locale, onLanguageChange, t } from '../core/i18n.js';
import { KEYS, getJSON, setJSON } from '../core/storage.js';
import { toast } from '../core/toast.js';

export const CALENDARS = ['islamic-umalqura', 'islamic-civil', 'islamic-tbla'];
const DAY = 86400000;

/** Occasions by Hijri month/day. `note` marks dates whose observance differs (shown with a caution). */
export const OCCASIONS = Object.freeze([
  { id: 'new_year', month: 1, days: [1] },
  { id: 'ashura', month: 1, days: [10] },
  { id: 'mawlid', month: 3, days: [12], note: true },
  { id: 'ramadan', month: 9, days: [1] },
  { id: 'last_ten', month: 9, days: [21] },
  { id: 'eid_fitr', month: 10, days: [1] },
  { id: 'dhul_hijjah_ten', month: 12, days: [1] },
  { id: 'arafah', month: 12, days: [9] },
  { id: 'eid_adha', month: 12, days: [10] },
  { id: 'tashreeq', month: 12, days: [11, 12, 13] },
  // The White Days (13–15) of every month, except 13 Dhu al-Hijjah, a day of Tashreeq (not a fasting day).
  { id: 'white_days', month: 0, days: [13, 14, 15] },
]);

export function occasionsOn({ month, day }) {
  return OCCASIONS.filter((o) => (o.month === month || (o.month === 0 && !(month === 12 && day === 13))) && o.days.includes(day));
}

export function prefs() {
  const p = getJSON(KEYS.hijriPrefs, {});
  return {
    calendar: CALENDARS.includes(p?.calendar) ? p.calendar : CALENDARS[0],
    adjust: Number.isInteger(p?.adjust) && Math.abs(p.adjust) <= 2 ? p.adjust : 0,
  };
}

/** Hijri { year, month, day } of a Gregorian date for a calendar, with the adjustment (days) applied. */
export function hijriOf(date, calendar = CALENDARS[0], adjust = 0) {
  const shifted = new Date(date.getTime() + adjust * DAY);
  const parts = Object.fromEntries(new Intl.DateTimeFormat(`en-u-ca-${calendar}-nu-latn`, {
    year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC',
  }).formatToParts(new Date(Date.UTC(shifted.getFullYear(), shifted.getMonth(), shifted.getDate(), 12))).map((p) => [p.type, p.value]));
  return { year: parseInt(parts.year, 10), month: Number(parts.month), day: Number(parts.day) };
}

/** Gregorian days of the Hijri month containing `date`: [{ date, hijri }]. */
export function monthOf(date, calendar, adjust) {
  let start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  for (let i = 0; i < 31 && hijriOf(start, calendar, adjust).day !== 1; i += 1) start = new Date(start.getTime() - DAY);
  const { month } = hijriOf(start, calendar, adjust);
  const days = [];
  for (let d = new Date(start); days.length < 31; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const hij = hijriOf(d, calendar, adjust);
    if (hij.month !== month) break;
    days.push({ date: d, hijri: hij });
  }
  return days;
}

const el = {};
const state = { anchor: new Date() };

function monthName(date, calendar, adjust) {
  const shifted = new Date(date.getTime() + adjust * DAY);
  try { return new Intl.DateTimeFormat(`${locale()}-u-ca-${calendar}`, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(shifted.getFullYear(), shifted.getMonth(), shifted.getDate(), 12))); } catch { return ''; }
}
const gregLabel = (d, opts) => new Intl.DateTimeFormat(locale(), opts).format(d);

function render() {
  if (!el.grid) return;
  const { calendar, adjust } = prefs();
  const days = monthOf(state.anchor, calendar, adjust);
  const todayKey = localDateKey(new Date());
  el.title.textContent = monthName(days[0].date, calendar, adjust);
  el.sub.textContent = `${gregLabel(days[0].date, { day: 'numeric', month: 'short' })} – ${gregLabel(days.at(-1).date, { day: 'numeric', month: 'short', year: 'numeric' })}`;
  const weekStart = 6; // Saturday first, as on most calendars in the Arab world
  const lead = (days[0].date.getDay() - weekStart + 7) % 7;
  const head = Array.from({ length: 7 }, (_, i) => h('span', { class: 'hc-wd', attrs: { 'aria-hidden': 'true' }, text: gregLabel(new Date(2026, 0, 3 + i), { weekday: 'short' }) }));
  const cells = [...Array.from({ length: lead }, () => h('span', { class: 'hc-empty', attrs: { 'aria-hidden': 'true' } }))];
  const events = [];
  for (const d of days) {
    const occ = occasionsOn(d.hijri);
    const isToday = localDateKey(d.date) === todayKey;
    const label = `${d.hijri.day} — ${gregLabel(d.date, { weekday: 'long', day: 'numeric', month: 'long' })}${occ.length ? ` — ${occ.map((o) => t(`hc_ev_${o.id}`)).join('، ')}` : ''}`;
    cells.push(h('span', {
      class: `hc-day${isToday ? ' is-today' : ''}${occ.length ? ' has-event' : ''}`,
      attrs: { role: 'listitem', 'aria-label': label, ...(isToday ? { 'aria-current': 'date' } : {}) },
    }, h('strong', { text: String(d.hijri.day) }), h('small', { text: gregLabel(d.date, { day: 'numeric' }) })));
    for (const o of occ) if (!events.some((e) => e.o.id === o.id)) events.push({ o, d });
  }
  el.grid.replaceChildren(...head, ...cells);
  const reminders = new Set(getJSON(KEYS.hijriReminders, {})?.ids || []);
  el.events.replaceChildren(...(events.length ? events.map(({ o, d }) => h('li', { class: `hc-event${o.note ? ' hc-event--note' : ''}` },
    h('p', {}, h('strong', { text: t(`hc_ev_${o.id}`) }), ' ', h('span', { class: 'small muted', text: `${d.hijri.day} · ${gregLabel(d.date, { weekday: 'long', day: 'numeric', month: 'long' })}` })),
    h('p', { class: 'small', text: t(`hc_ex_${o.id}`) }),
    h('button', {
      type: 'button', class: 'btn btn-soft btn-small hc-remind', text: t('hc_remind'),
      attrs: { 'aria-pressed': String(reminders.has(o.id)), 'aria-label': `${t('hc_remind')}: ${t(`hc_ev_${o.id}`)}` },
      on: { click: (e) => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(on)); toggleReminder(o.id, on); } },
    }))) : [h('li', { class: 'small muted', text: t('hc_no_events') })]));
  el.calendar.value = calendar;
  el.adjust.value = String(adjust);
}

function toggleReminder(id, on) {
  const r = getJSON(KEYS.hijriReminders, {}) || {};
  const ids = new Set(Array.isArray(r.ids) ? r.ids : []);
  if (on) ids.add(id); else ids.delete(id);
  setJSON(KEYS.hijriReminders, { ...r, ids: [...ids] });
  if (on) toast(t('hc_remind_on'));
}

/** Once a day, while the site is open: an occasion chosen for a reminder today or tomorrow. */
export function dueReminders(now = new Date(), stored = getJSON(KEYS.hijriReminders, {}), p = prefs()) {
  const ids = new Set(Array.isArray(stored?.ids) ? stored.ids : []);
  if (!ids.size || stored?.last === localDateKey(now)) return [];
  const out = [];
  for (const [offset, when] of [[0, 'today'], [1, 'tomorrow']]) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    for (const o of occasionsOn(hijriOf(d, p.calendar, p.adjust))) if (ids.has(o.id)) out.push({ id: o.id, when });
  }
  return out;
}

function checkReminders() {
  const due = dueReminders();
  if (!due.length) return;
  const r = getJSON(KEYS.hijriReminders, {}) || {};
  setJSON(KEYS.hijriReminders, { ...r, last: localDateKey(new Date()) });
  for (const d of due) {
    const body = t(d.when === 'today' ? 'hc_rem_today' : 'hc_rem_tomorrow', { event: t(`hc_ev_${d.id}`) });
    toast(body);
    try { if ('Notification' in window && Notification.permission === 'granted') new Notification(t('hc_title'), { body, icon: 'assets/icons/icon-192.png', tag: `hijri-${d.id}` }); } catch { /* ignore */ }
  }
}

export function initHijriCalendar() {
  el.grid = document.getElementById('hcGrid');
  if (!el.grid) return;
  Object.assign(el, {
    title: document.getElementById('hcTitle'), sub: document.getElementById('hcSub'), events: document.getElementById('hcEvents'),
    calendar: document.getElementById('hcCalendar'), adjust: document.getElementById('hcAdjust'),
  });
  const step = (dir) => {
    const { calendar, adjust } = prefs();
    const days = monthOf(state.anchor, calendar, adjust);
    state.anchor = dir > 0 ? new Date(days.at(-1).date.getTime() + DAY) : new Date(days[0].date.getTime() - DAY);
    render();
  };
  document.getElementById('hcPrev').addEventListener('click', () => step(-1));
  document.getElementById('hcNext').addEventListener('click', () => step(1));
  document.getElementById('hcToday').addEventListener('click', () => { state.anchor = new Date(); render(); });
  const save = () => { setJSON(KEYS.hijriPrefs, { calendar: el.calendar.value, adjust: Number(el.adjust.value) }); render(); };
  el.calendar.addEventListener('change', save);
  el.adjust.addEventListener('change', save);
  onLanguageChange(render);
  render();
  checkReminders();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkReminders(); });
}
