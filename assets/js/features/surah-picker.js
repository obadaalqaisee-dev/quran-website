// Searchable surah picker (WAI-ARIA combobox + listbox) used by the global player bar, the home "listen" card and
// the audio page. It holds no state of its own: the selected surah always comes from getSelected() (the player),
// so every instance shows the same selection.
//
// Labels: the Arabic name is the primary label in every interface language, the transliteration is secondary,
// with the surah number and its ayah count. Filtering reuses the surah list's forgiving matcher (Arabic without
// diacritics or «سورة», transliteration, meaning, number).

import { fixSurahName } from '../core/arabic.js';
import { h } from '../core/dom.js';
import { isArabic, onLanguageChange, t } from '../core/i18n.js';
import { getSurahMeta, surahs } from '../core/quran.js';
import { matchesSurah } from './surahs.js';

let openPicker = null; // only one picker panel is open at a time

export const arabicSurahName = (n) => { const s = getSurahMeta(n); return s ? fixSurahName(s.nameAr) : ''; };
export const latinSurahName = (n) => getSurahMeta(n)?.nameEn ?? '';

/**
 * @param {{ id: string, getSelected: () => number, onSelect: (n: number) => void, compact?: boolean, labelKey?: string }} options
 * @returns {{ root: HTMLElement, refresh: () => void, open: () => void, close: () => void }}
 */
export function createSurahPicker({ id, getSelected, onSelect, compact = false, labelKey = 'gp_choose_surah' }) {
  const listId = `${id}List`;
  const num = h('span', { class: 'sp-num', attrs: { 'aria-hidden': 'true' } });
  const nameAr = h('span', { class: 'sp-name', lang: 'ar' });
  const nameEn = h('span', { class: 'sp-latin', lang: 'en', dir: 'ltr' });
  const button = h('button', {
    type: 'button', class: 'sp-button', id: `${id}Btn`,
    attrs: { 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-controls': `${id}Panel` },
  }, num, h('span', { class: 'sp-names' }, nameAr, nameEn), h('span', { class: 'sp-caret', attrs: { 'aria-hidden': 'true' } }));
  const input = h('input', {
    type: 'search', class: 'sp-search', id: `${id}Search`, autocomplete: 'off', enterKeyHint: 'go',
    attrs: { role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'true', 'aria-controls': listId },
  });
  const list = h('ul', { class: 'sp-list', id: listId, attrs: { role: 'listbox' } });
  const empty = h('p', { class: 'sp-empty small muted', hidden: true });
  const panel = h('div', { class: 'sp-panel', id: `${id}Panel`, hidden: true, attrs: { role: 'dialog' } },
    h('label', { class: 'visually-hidden', htmlFor: input.id }), input, list, empty);
  const root = h('div', { class: `surah-picker${compact ? ' surah-picker--compact' : ''}` }, button, panel);
  let items = [];
  let active = -1;

  function renderButton() {
    const n = getSelected();
    num.textContent = String(n);
    nameAr.textContent = arabicSurahName(n);
    nameEn.textContent = latinSurahName(n);
    button.setAttribute('aria-label', `${t(labelKey)}: ${n}. ${arabicSurahName(n)}${isArabic() ? '' : ` (${latinSurahName(n)})`}`);
    button.title = t(labelKey);
  }

  function renderList() {
    const selected = getSelected();
    const query = input.value;
    const visible = surahs.filter((s) => matchesSurah(s, query));
    items = visible.map((s) => h('li', {
      id: `${id}-opt-${s.number}`, class: 'sp-option', dataset: { surah: s.number },
      attrs: { role: 'option', 'aria-selected': String(s.number === selected) },
    },
    h('span', { class: 'sp-num', text: String(s.number) }),
    h('span', { class: 'sp-names' },
      h('span', { class: 'sp-name', lang: 'ar', text: arabicSurahName(s.number) }),
      h('span', { class: 'sp-latin', lang: 'en', dir: 'ltr', text: s.nameEn })),
    h('span', { class: 'sp-meta', text: t('surah_ayahs', { n: s.ayahCount }) })));
    list.replaceChildren(...items);
    empty.hidden = items.length > 0;
    const current = items.findIndex((li) => Number(li.dataset.surah) === selected);
    setActive(query ? 0 : Math.max(current, 0), { scroll: true });
  }

  function setActive(index, { scroll = false } = {}) {
    items[active]?.classList.remove('is-active');
    active = items.length ? Math.min(Math.max(index, 0), items.length - 1) : -1;
    const li = items[active];
    if (!li) { input.removeAttribute('aria-activedescendant'); return; }
    li.classList.add('is-active');
    input.setAttribute('aria-activedescendant', li.id);
    if (scroll) li.scrollIntoView({ block: 'nearest' });
  }

  function choose(n) {
    close({ focus: true });
    if (n >= 1 && n <= 114) onSelect(n);
  }

  function open() {
    if (openPicker && openPicker !== api) openPicker.close();
    openPicker = api;
    input.value = '';
    renderList();
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    root.classList.add('is-open');
    input.focus();
    items[active]?.scrollIntoView({ block: 'center' });
  }

  function close({ focus = false } = {}) {
    if (panel.hidden) return;
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    root.classList.remove('is-open');
    if (openPicker === api) openPicker = null;
    if (focus) button.focus();
  }

  button.addEventListener('click', () => (panel.hidden ? open() : close()));
  input.addEventListener('input', renderList);
  input.addEventListener('keydown', (event) => {
    const page = 8;
    const moves = { ArrowDown: 1, ArrowUp: -1, PageDown: page, PageUp: -page };
    if (event.key in moves) { event.preventDefault(); setActive(active + moves[event.key], { scroll: true }); }
    else if (event.key === 'Home' && !input.value) { event.preventDefault(); setActive(0, { scroll: true }); }
    else if (event.key === 'End' && !input.value) { event.preventDefault(); setActive(items.length - 1, { scroll: true }); }
    else if (event.key === 'Enter') { event.preventDefault(); if (items[active]) choose(Number(items[active].dataset.surah)); }
    else if (event.key === 'Escape') { event.preventDefault(); close({ focus: true }); }
    else if (event.key === 'Tab') close();
  });
  list.addEventListener('click', (event) => {
    const li = event.target.closest('[role="option"]');
    if (li) choose(Number(li.dataset.surah));
  });
  list.addEventListener('mousemove', (event) => {
    const li = event.target.closest('[role="option"]');
    if (li) setActive(items.indexOf(li));
  });
  document.addEventListener('pointerdown', (event) => { if (!root.contains(event.target)) close(); });

  function applyLanguage() {
    input.placeholder = t('gp_search_surah');
    panel.firstChild.textContent = t('gp_search_surah');
    panel.setAttribute('aria-label', t(labelKey));
    list.setAttribute('aria-label', t('gp_surah_list'));
    empty.textContent = t('surah_filter_empty');
    renderButton();
    if (!panel.hidden) renderList();
  }
  onLanguageChange(applyLanguage);

  const api = { root, refresh: () => { renderButton(); if (!panel.hidden) renderList(); }, open, close };
  applyLanguage();
  return api;
}
