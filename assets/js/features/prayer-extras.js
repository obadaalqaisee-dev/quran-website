// Around the prayer times: the "next prayer" panel of the prayer page, the night's middle and last third, the month's
// timetable, the calendar file with alarms, and what the notifications announce (settings page).

import { $$, h, localDateKey, pad2 } from '../core/dom.js';
import { locale, onLanguageChange, t } from '../core/i18n.js';
import { chime, notificationsGranted, notify } from '../core/notify.js';
import { ALERT_PRAYERS, loadAlerts, nightTimes, prayerCalendar, updateAlerts } from '../core/prayer-alerts.js';
import { ORDER, clockIn } from '../core/prayer-calc.js';
import { getSettings, onSettingsChange } from '../core/settings.js';
import { toast } from '../core/toast.js';
import { formatTime, placeDay, placeLabel, placeZone, prayerData, prayerLabel, upcomingPrayer } from './prayer.js';

const el = {};
const CALENDAR_DAYS = 30;
const label = (key) => (key === 'Sunrise' ? t('pr_sunrise') : prayerLabel(key));

// ------------------------------------------------------------------ next prayer and the night
function renderNow() {
  const next = prayerData() && upcomingPrayer();
  el.now.hidden = !next;
  el.night.hidden = !next;
  if (!next) return;
  const now = Date.now();
  const left = Math.max(0, Math.floor((next.time - now) / 1000));
  // The previous prayer is the last instant before now, of yesterday or today.
  const instants = [-1, 0].flatMap((d) => ALERT_PRAYERS.map((k) => ({ key: k, at: placeDay(d).instants[k] }))).filter((x) => x.at <= now);
  const previous = instants[instants.length - 1];
  const part = previous ? (now - previous.at) / (next.time - previous.at) : 0;
  el.ring.style.setProperty('--part', part.toFixed(4));
  el.name.textContent = prayerLabel(next.key);
  el.time.textContent = formatTime(next.clock);
  el.left.textContent = `${pad2(Math.floor(left / 3600))}:${pad2(Math.floor((left % 3600) / 60))}:${pad2(left % 60)}`;
  el.previous.textContent = previous ? t('px_since', { prayer: prayerLabel(previous.key), time: formatTime(clockIn(previous.at, placeZone())) }) : '';
}

function renderNight() {
  if (!prayerData()) return;
  // Before Fajr the night began yesterday.
  const before = Date.now() < placeDay(0).instants.Fajr ? -1 : 0;
  const { midnight, lastThird } = nightTimes(placeDay(before).instants.Maghrib, placeDay(before + 1).instants.Fajr);
  const zone = placeZone();
  el.night.replaceChildren(...[['px_midnight', midnight], ['px_last_third', lastThird]].map(([key, at]) => h('p', { class: 'night-time' },
    h('span', { text: t(key) }), ' ', h('strong', { dir: 'ltr', text: formatTime(clockIn(at, zone)) }))));
}

// ------------------------------------------------------------------ the month
// Without AM and PM: the columns say it, and the six times then fit on a phone.
function renderMonth() {
  if (!el.month.open || !prayerData()) return;
  const today = placeDay(0).date;
  const last = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const weekday = new Intl.DateTimeFormat(locale(), { weekday: 'short' });
  el.monthTitle.textContent = `${new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' }).format(today)} · ${placeLabel()}`;
  const rows = Array.from({ length: last }, (_, i) => {
    const day = placeDay(i + 1 - today.getDate());
    const isToday = i + 1 === today.getDate();
    return h('tr', { attrs: isToday ? { 'aria-current': 'date' } : {} },
      h('th', { attrs: { scope: 'row' } }, `${i + 1} `, h('small', { text: weekday.format(day.date) })),
      ...ORDER.map((k) => h('td', { dir: 'ltr', text: formatTime(day.timings[k]).replace(/ [AP]M/, '') })));
  });
  el.monthTable.replaceChildren(
    h('thead', {}, h('tr', {}, h('th', { attrs: { scope: 'col' }, text: t('px_day') }), ...ORDER.map((k) => h('th', { attrs: { scope: 'col' }, text: label(k) })))),
    h('tbody', {}, ...rows),
  );
}

function downloadCalendar() {
  if (!prayerData()) return;
  const alerts = loadAlerts();
  const events = Array.from({ length: CALENDAR_DAYS }, (_, d) => placeDay(d)).flatMap((day) => ALERT_PRAYERS
    .filter((k) => !alerts.off.includes(k) && day.instants[k] > Date.now())
    .map((k) => ({ key: k, title: t('px_event', { prayer: prayerLabel(k) }), at: day.instants[k] })));
  if (!events.length) { toast(t('px_choose_one')); return; }
  const file = new Blob([prayerCalendar(events, { name: t('px_calendar_name'), place: placeLabel(), before: alerts.before ? getSettings().notifyBefore : 0 })], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const a = h('a', { href: url, download: `prayer-times-${localDateKey(placeDay(0).date)}.ics` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  toast(t('px_calendar_done'), { duration: 5000 });
}

// ------------------------------------------------------------------ what is announced (settings page)
function renderAlerts() {
  const alerts = loadAlerts();
  el.alertPrayers.replaceChildren(...ALERT_PRAYERS.map((k) => h('label', { class: 'pill-check' },
    h('input', { type: 'checkbox', checked: !alerts.off.includes(k), dataset: { alertPrayer: k } }), h('span', { text: prayerLabel(k) }))));
  el.alertBefore.checked = alerts.before;
  el.alertNow.checked = alerts.now;
  el.alertSound.checked = alerts.sound;
}

async function testNotification() {
  if (loadAlerts().sound) chime();
  if (!notificationsGranted()) { toast(t('px_test_off'), { duration: 5000 }); return; }
  const next = upcomingPrayer();
  const sent = await notify(t('notify_title'), {
    body: next ? t('px_test_body', { prayer: prayerLabel(next.key), time: formatTime(next.clock) }) : t('px_test_plain'), tag: 'prayer-test', url: '#/prayer',
  });
  toast(t(sent ? 'px_test_sent' : 'toast_notify_unsupported'));
}

export function initPrayerExtras() {
  const ids = {
    now: 'prayerNow', ring: 'prayerRing', name: 'prayerNowName', time: 'prayerNowTime', left: 'prayerNowLeft', previous: 'prayerNowPrevious', night: 'prayerNight',
    month: 'prayerMonth', monthTitle: 'prayerMonthTitle', monthTable: 'prayerMonthTable', alertPrayers: 'alertPrayers', alertBefore: 'alertBefore', alertNow: 'alertNow', alertSound: 'alertSound',
  };
  for (const [k, id] of Object.entries(ids)) el[k] = document.getElementById(id);
  const renderAll = () => { renderNow(); renderNight(); renderMonth(); };
  document.addEventListener('prayerupdate', renderAll);
  setInterval(() => { if (!document.hidden && el.now.offsetParent !== null) renderNow(); }, 1000);
  el.month.addEventListener('toggle', renderMonth);
  document.getElementById('prayerPrint').addEventListener('click', () => { document.documentElement.classList.add('print-month'); window.print(); });
  window.addEventListener('afterprint', () => document.documentElement.classList.remove('print-month'));
  for (const button of $$('[data-prayer-calendar]')) button.addEventListener('click', downloadCalendar);

  el.alertPrayers.addEventListener('change', () => updateAlerts({ off: $$('[data-alert-prayer]', el.alertPrayers).filter((x) => !x.checked).map((x) => x.dataset.alertPrayer) }));
  el.alertBefore.addEventListener('change', () => updateAlerts({ before: el.alertBefore.checked }));
  el.alertNow.addEventListener('change', () => updateAlerts({ now: el.alertNow.checked }));
  el.alertSound.addEventListener('change', () => { updateAlerts({ sound: el.alertSound.checked }); if (el.alertSound.checked) chime(); });
  document.getElementById('alertTest').addEventListener('click', testNotification);
  // On an iPhone, notifications exist only for a site added to the Home Screen.
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  document.getElementById('alertIos').hidden = !ios || window.matchMedia('(display-mode: standalone)').matches;

  onSettingsChange(() => { renderNow(); renderNight(); renderMonth(); });
  onLanguageChange(() => { renderAll(); renderAlerts(); });
  renderAlerts();
  renderAll();
}
