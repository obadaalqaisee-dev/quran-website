// Settings dialog: one place for every personal preference. Preferences that already existed keep
// their original storage keys (reciter, quranFontScale, prayerNotify…); the new ones live in
// "userSettings" (core/settings.js) and "memorizationData" (daily memorisation goal).

import { h } from '../core/dom.js';
import { onLanguageChange, t } from '../core/i18n.js';
import { loadMemo, saveMemo } from '../core/memorization-store.js';
import { onDialogOpen } from '../core/modal.js';
import { HIGH_LATITUDE_RULES, MAX_ADJUSTMENT, ORDER } from '../core/prayer-calc.js';
import { METHODS } from '../core/prayer-regions.js';
import { NOTIFY_CHOICES, TRANSLATIONS, getSettings, updateSettings } from '../core/settings.js';
import { KEYS, getString, setString } from '../core/storage.js';
import { toast } from '../core/toast.js';
import { RECITERS } from '../data/reciters.js';
import { reciterLabel } from './player.js';
import { prayerLabel, renderNotifyButton, requestPrayerNotifications } from './prayer.js';
import { READING_THEMES, applyReadingTheme, fontScale, setFontScale } from './reader.js';

const el = {};
let onMemoGoal = () => {};

function fillPrayerChoices() {
  const auto = () => h('option', { value: 'auto', text: t('settings_auto_region') });
  el.prayerMethod.replaceChildren(auto(), ...METHODS.map((id) => h('option', { value: String(id), text: t(`pm_${id}`) })));
  el.asrSchool.replaceChildren(auto(), h('option', { value: '0', text: t('asr_standard') }), h('option', { value: '1', text: t('asr_hanafi') }));
  el.highLatitude.replaceChildren(...HIGH_LATITUDE_RULES.map((r) => h('option', { value: r, text: t(`hl_${r}`) })));
  el.timeFormat.replaceChildren(...['12', '24'].map((f) => h('option', { value: f, text: t(`time_format_${f}`) })));
  const s = getSettings();
  el.adjust.replaceChildren(...ORDER.map((key) => h('label', { class: 'adjust-item' },
    h('span', { text: key === 'Sunrise' ? t('pr_sunrise') : prayerLabel(key) }),
    h('input', { type: 'number', min: -MAX_ADJUSTMENT, max: MAX_ADJUSTMENT, step: 1, value: String(s.prayerAdjust[key]), dir: 'ltr', dataset: { adjust: key } }))));
}

function fill() {
  const s = getSettings();
  el.font.value = String(Math.round(fontScale() * 10) / 10);
  el.fontValue.textContent = `${el.font.value}rem`;
  el.theme.value = getString(KEYS.readingTheme, 'default');
  el.reciter.replaceChildren(...RECITERS.map((r) => h('option', { value: r.slug, text: reciterLabel(r) })));
  el.reciter.value = document.getElementById('reciterSelect').value || getString(KEYS.reciter, RECITERS[0].slug);
  el.translation.value = s.arTranslation;
  el.tafsir.checked = s.alwaysTafsir;
  el.dailyGoal.value = String(s.dailyGoal);
  el.memoGoal.value = String(loadMemo().plan.dailyTarget);
  el.notifyBefore.value = String(s.notifyBefore);
  el.prayerMethod.value = String(s.prayerMethod);
  el.asrSchool.value = String(s.asrSchool);
  el.highLatitude.value = s.highLatitude;
  el.timeFormat.value = s.timeFormat;
  for (const input of el.adjust.querySelectorAll('[data-adjust]')) input.value = String(s.prayerAdjust[input.dataset.adjust]);
  renderNotifyButton(el.notifyBtn);
}

const saved = () => toast(t('settings_saved'));

export function initSettingsPanel({ onMemoGoalChange } = {}) {
  onMemoGoal = onMemoGoalChange || (() => {});
  Object.assign(el, {
    font: document.getElementById('setFont'),
    fontValue: document.getElementById('setFontValue'),
    theme: document.getElementById('setReadingTheme'),
    reciter: document.getElementById('setReciter'),
    translation: document.getElementById('setTranslation'),
    tafsir: document.getElementById('setTafsir'),
    dailyGoal: document.getElementById('setDailyGoal'),
    memoGoal: document.getElementById('setMemoGoal'),
    notifyBefore: document.getElementById('setNotifyBefore'),
    notifyBtn: document.getElementById('setNotifyBtn'),
    prayerMethod: document.getElementById('setPrayerMethod'),
    asrSchool: document.getElementById('setAsrSchool'),
    highLatitude: document.getElementById('setHighLatitude'),
    timeFormat: document.getElementById('setTimeFormat'),
    adjust: document.getElementById('setPrayerAdjust'),
  });
  fillPrayerChoices();
  el.theme.replaceChildren(...READING_THEMES.map((v) => h('option', { value: v, text: t(`reader_theme_${v}`) })));
  el.translation.replaceChildren(...TRANSLATIONS.map((v) => h('option', { value: v, text: t(`settings_tr_${v.replace('.', '_')}`) })));
  el.notifyBefore.replaceChildren(...NOTIFY_CHOICES.map((m) => h('option', { value: String(m), text: t('settings_minutes', { n: m }) })));

  el.font.addEventListener('input', () => { setFontScale(Number(el.font.value)); el.fontValue.textContent = `${el.font.value}rem`; });
  el.font.addEventListener('change', saved);
  el.theme.addEventListener('change', () => { applyReadingTheme(el.theme.value); saved(); });
  el.reciter.addEventListener('change', () => {
    const select = document.getElementById('reciterSelect');
    select.value = el.reciter.value;
    setString(KEYS.reciter, el.reciter.value);
    select.dispatchEvent(new Event('change')); // same behaviour as the player's own selector
    saved();
  });
  el.translation.addEventListener('change', () => { updateSettings({ arTranslation: el.translation.value }); saved(); });
  el.tafsir.addEventListener('change', () => { updateSettings({ alwaysTafsir: el.tafsir.checked }); saved(); });
  el.dailyGoal.addEventListener('change', () => {
    const v = Math.min(1000, Math.max(1, Math.round(Number(el.dailyGoal.value)) || 10));
    el.dailyGoal.value = String(v);
    updateSettings({ dailyGoal: v });
    saved();
  });
  el.memoGoal.addEventListener('change', () => {
    const v = Math.min(200, Math.max(1, Math.round(Number(el.memoGoal.value)) || 5));
    el.memoGoal.value = String(v);
    const memo = loadMemo();
    memo.plan.dailyTarget = v;
    saveMemo(memo);
    onMemoGoal();
    saved();
  });
  el.notifyBefore.addEventListener('change', () => { updateSettings({ notifyBefore: Number(el.notifyBefore.value) }); saved(); });
  el.notifyBtn.addEventListener('click', () => requestPrayerNotifications(el.notifyBtn));
  const choice = (v) => (v === 'auto' ? 'auto' : Number(v));
  el.prayerMethod.addEventListener('change', () => { updateSettings({ prayerMethod: choice(el.prayerMethod.value) }); saved(); });
  el.asrSchool.addEventListener('change', () => { updateSettings({ asrSchool: choice(el.asrSchool.value) }); saved(); });
  el.highLatitude.addEventListener('change', () => { updateSettings({ highLatitude: el.highLatitude.value }); saved(); });
  el.timeFormat.addEventListener('change', () => { updateSettings({ timeFormat: el.timeFormat.value }); saved(); });
  el.adjust.addEventListener('change', (e) => {
    const input = e.target.closest('[data-adjust]');
    if (!input) return;
    const v = Math.min(MAX_ADJUSTMENT, Math.max(-MAX_ADJUSTMENT, Math.round(Number(input.value)) || 0));
    input.value = String(v);
    updateSettings({ prayerAdjust: { ...getSettings().prayerAdjust, [input.dataset.adjust]: v } });
    saved();
  });

  onDialogOpen('settingsModal', fill);
  onLanguageChange(() => {
    el.theme.replaceChildren(...READING_THEMES.map((v) => h('option', { value: v, text: t(`reader_theme_${v}`) })));
    el.translation.replaceChildren(...TRANSLATIONS.map((v) => h('option', { value: v, text: t(`settings_tr_${v.replace('.', '_')}`) })));
    el.notifyBefore.replaceChildren(...NOTIFY_CHOICES.map((m) => h('option', { value: String(m), text: t('settings_minutes', { n: m }) })));
    fillPrayerChoices();
    if (document.getElementById('settingsModal').open) fill();
  });
}
