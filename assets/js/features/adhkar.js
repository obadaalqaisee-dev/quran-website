// Hisn al-Muslim: five categories of adhkar with tap-to-count cards (keyboard operable).
// Finishing every morning/evening dhikr also ticks that item in the daily wird.
// A sixth tab, «المسبحة», holds the electronic rosary (features/rosary.js), moved here from its own dialog.

import { $$, h } from '../core/dom.js';
import { getLang, onLanguageChange, t } from '../core/i18n.js';
import { onDialogOpen, openDialog, registerDialogAlias } from '../core/modal.js';
import { toast } from '../core/toast.js';
import { ADHKAR } from '../data/adhkar.js';
import { dhikrMeaning, onLessonTexts } from '../core/lesson-texts.js';
import { getToday, setWird } from './wird.js';

const state = { type: 'morning', counts: [] };

function select(type) {
  const tasbeeh = type === 'tasbeeh';
  state.type = tasbeeh || ADHKAR[type] ? type : 'morning';
  for (const tab of $$('[data-adhkar]')) {
    const active = tab.dataset.adhkar === state.type;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  }
  document.getElementById('tasbeehPanel').hidden = !tasbeeh;
  document.getElementById('adhkarGrid').hidden = tasbeeh;
  document.getElementById('adhkarResetRow').hidden = tasbeeh;
  if (tasbeeh) return;
  state.counts = ADHKAR[state.type].map((d) => d.count);
  render();
}

/** Open Hisn al-Muslim directly on the rosary tab (the rosary's old entry point). */
export function openTasbeeh() {
  openDialog('adhkarModal');
  select('tasbeeh');
  document.getElementById('rosaryCounter').focus();
  return document.getElementById('adhkarModal');
}

function render() {
  if (!ADHKAR[state.type]) return; // the rosary tab has no adhkar list
  const grid = document.getElementById('adhkarGrid');
  grid.setAttribute('aria-labelledby', `tab_${state.type}`);
  grid.replaceChildren(...ADHKAR[state.type].map((dhikr, i) => {
    const left = state.counts[i];
    const meaning = dhikrMeaning(dhikr.text, getLang());
    return h('button', {
      type: 'button', class: `adhkar-card${left === 0 ? ' done' : ''}`, dataset: { index: i },
      attrs: { 'aria-label': `${meaning || dhikr.text} — ${left === 0 ? t('dhikr_done_label') : t('dhikr_remaining', { n: left })}` },
    },
    h('span', { class: 'adhkar-text', lang: 'ar', dir: 'rtl', text: dhikr.text }),
    meaning ? h('span', { class: 'adhkar-meaning', text: meaning }) : null,
    h('span', { class: 'adhkar-count', attrs: { 'aria-hidden': 'true' }, text: left === 0 ? '✓' : String(left) }));
  }));
}

function countDown(index) {
  if (!(state.counts[index] > 0)) return;
  state.counts[index] -= 1;
  if (navigator.vibrate) navigator.vibrate(15);
  render();
  document.querySelector(`#adhkarGrid [data-index="${index}"]`)?.focus();
  const finished = state.counts.every((c) => c === 0);
  if (finished && (state.type === 'morning' || state.type === 'evening') && !getToday()[state.type]) {
    setWird(state.type, true, { announce: false });
    toast(t('wird_auto_done', { name: t(`tab_${state.type}`) }));
  }
}

export function initAdhkar() {
  const tabs = $$('[data-adhkar]');
  for (const tab of tabs) tab.addEventListener('click', () => select(tab.dataset.adhkar));
  // Arrow-key navigation between tabs (WAI-ARIA tabs pattern).
  document.querySelector('#adhkarModal .tabs').addEventListener('keydown', (event) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const rtl = document.documentElement.dir === 'rtl';
    const step = (event.key === 'ArrowRight') !== rtl ? 1 : -1;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (i + step + tabs.length) % tabs.length;
    tabs[next].focus();
    select(tabs[next].dataset.adhkar);
  });
  document.getElementById('adhkarGrid').addEventListener('click', (event) => {
    const card = event.target.closest('.adhkar-card');
    if (card) countDown(Number(card.dataset.index));
  });
  document.getElementById('adhkarReset').addEventListener('click', () => select(state.type));
  // As in the original, opening Hisn al-Muslim starts on the morning adhkar with fresh counters.
  onDialogOpen('adhkarModal', () => select('morning'));
  registerDialogAlias('rosaryModal', openTasbeeh);
  onLanguageChange(render);
  onLessonTexts(render);
  select('morning');
}
