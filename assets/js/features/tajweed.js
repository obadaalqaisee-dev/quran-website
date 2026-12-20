// Tajweed Mushaf: optional colouring of tajweed rules in the reader, as a separate layer over the verified text.
//
// Data: assets/data/tajweed/{surah}.json — [start, end, rule] offsets (Unicode code points) into the verified
// Uthmani text of each ayah, built by scripts/build_tajweed.py from the rule markup of the alquran.cloud
// "quran-tajweed" edition (see docs/new_features_implementation.md §Tajweed for provenance and checks). The Quran
// text is never changed: colouring only wraps runs of the existing text in <span>s, so the ayah's text content is
// identical with and without it (tested). With colouring off, or when the data cannot be loaded, the plain text is
// shown, as before.
//
// Rendering detail: a coloured run is widened to whole letters (a base letter with its following marks), so a mark
// is never separated from its letter in another element (which some browsers render as a detached sign).

import { h } from '../core/dom.js';
import { onLanguageChange, t } from '../core/i18n.js';
import { KEYS, getString, setString } from '../core/storage.js';

/** Rules in legend order: id, colour group (for the CSS class) and the source category. */
export const RULES = Object.freeze([
  'ghunnah', 'ikhfa', 'ikhfa_shafawi', 'iqlab',
  'idgham_ghunnah', 'idgham_no_ghunnah', 'idgham_shafawi', 'idgham_mutajanisayn', 'idgham_mutaqaribayn',
  'madd_2', 'madd_246', 'madd_muttasil', 'madd_6',
  'qalqalah', 'hamzat_wasl', 'lam_shamsiyyah', 'silent',
]);

const cache = new Map();
const el = {};
const state = { surah: 0, focus: null, getAyahs: () => [], baseUrl: 'assets/data/tajweed/' };

export const tajweedEnabled = () => getString(KEYS.tajweed) === '1';

/** Load the annotations of a surah ({ ayahNumber: [[start, end, rule], …] }), cached. */
export async function loadTajweed(surah) {
  if (cache.has(surah)) return cache.get(surah);
  const promise = fetch(`${state.baseUrl}${surah}.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
  cache.set(surah, promise);
  try { return await promise; } catch (err) { cache.delete(surah); throw err; }
}

const isMark = (ch) => /\p{M}/u.test(ch);

/**
 * Split the displayed text of an ayah into runs with their rule (null = no rule).
 * `full` is the verified text the offsets refer to; `shown` the text displayed (the reader removes the leading
 * Basmala of ayah 1), which must be a suffix of `full`.
 * Returns [{ text, rule }] whose texts, joined, equal `shown` exactly; or null if the offsets cannot apply.
 */
export function tajweedRuns(full, shown, spans) {
  if (!full.endsWith(shown)) return null;
  const chars = Array.from(shown); // code points (offsets are code-point offsets)
  const fullLen = Array.from(full).length;
  const shiftCp = fullLen - chars.length; // code points removed at the start (the Basmala of ayah 1)
  const rules = new Array(chars.length).fill(null);
  for (const [start, end, rule] of spans || []) {
    if (!RULES.includes(rule) || !(end > start) || end > fullLen) continue;
    let a = start - shiftCp;
    let b = end - shiftCp;
    if (b <= 0 || a >= chars.length) continue;
    a = Math.max(0, a); b = Math.min(chars.length, b);
    while (a > 0 && isMark(chars[a])) a -= 1; // start at the letter, not at one of its marks
    while (b < chars.length && isMark(chars[b])) b += 1; // keep the letter's marks with it
    for (let i = a; i < b; i += 1) if (chars[i] !== ' ') rules[i] = rule;
  }
  // Pause signs (e.g. ۚ ۖ ۗ) stand alone after a space: they belong to no letter and are never coloured.
  for (let i = 0, letter = false; i < chars.length; i += 1) {
    if (!isMark(chars[i])) letter = chars[i] !== ' ';
    else if (!letter) rules[i] = null;
  }
  const runs = [];
  for (let i = 0; i < chars.length; i += 1) {
    const last = runs[runs.length - 1];
    if (last && last.rule === rules[i]) last.text += chars[i];
    else runs.push({ text: chars[i], rule: rules[i] });
  }
  return runs;
}

function fragment(runs) {
  return runs.map((r) => (r.rule ? h('span', { class: `tj tj-${r.rule}`, dataset: { rule: r.rule }, text: r.text }) : document.createTextNode(r.text)));
}

/** Apply or remove the colouring on the rendered surah. */
export async function applyTajweed() {
  const box = document.getElementById('readingText');
  if (!box || !state.surah) return;
  const ayahs = state.getAyahs();
  const on = tajweedEnabled();
  box.classList.toggle('tajweed-on', on);
  el.legend.hidden = !on;
  if (!on) {
    for (const node of box.querySelectorAll('.ayah-text')) node.textContent = node.dataset.shown ?? node.textContent;
    return;
  }
  const surah = state.surah;
  el.status.textContent = t('tj_loading');
  let data;
  try { data = await loadTajweed(surah); } catch {
    el.status.textContent = t('tj_unavailable');
    return;
  }
  if (surah !== state.surah || !tajweedEnabled()) return;
  for (const node of box.querySelectorAll('.ayah-span')) {
    const ayah = ayahs[Number(node.dataset.index)];
    const textNode = node.querySelector('.ayah-text');
    if (!ayah || !textNode) continue;
    const shown = textNode.dataset.shown ?? textNode.textContent;
    textNode.dataset.shown = shown;
    const runs = tajweedRuns(ayah.text, shown, data[String(ayah.numberInSurah)]);
    if (runs) textNode.replaceChildren(...fragment(runs));
  }
  el.status.textContent = '';
  renderFocus();
}

// ------------------------------------------------------------------ legend: explanation and an example from the text
function exampleFor(rule) {
  const span = document.querySelector(`#readingText .tj-${rule}`);
  if (!span) return null;
  const ayahSpan = span.closest('.ayah-span');
  const ayah = state.getAyahs()[Number(ayahSpan?.dataset.index)];
  // The whole word around the coloured letters, taken from the displayed (verified) text.
  const word = span.closest('.ayah-text');
  const text = word?.textContent ?? '';
  let start = 0; let pos = 0;
  for (const node of word.childNodes) { if (node === span || node.contains?.(span)) { start = pos; break; } pos += node.textContent.length; }
  const left = text.lastIndexOf(' ', start) + 1;
  const right = text.indexOf(' ', start + span.textContent.length);
  return { word: text.slice(left, right === -1 ? undefined : right), ayah: ayah?.numberInSurah };
}

function renderFocus() {
  const box = document.getElementById('readingText');
  box.dataset.tjFocus = state.focus || '';
  for (const btn of el.legendList.querySelectorAll('button')) btn.setAttribute('aria-pressed', String(btn.dataset.rule === state.focus));
  if (!state.focus) { el.explain.hidden = true; return; }
  const ex = exampleFor(state.focus);
  el.explain.hidden = false;
  el.explainTitle.textContent = t(`tj_${state.focus}`);
  el.explainText.textContent = t(`tj_${state.focus}_d`);
  el.explainExample.textContent = ex ? t('tj_example', { word: ex.word, ayah: ex.ayah }) : t('tj_no_example');
  el.explainCount.textContent = t('tj_count', { n: box.querySelectorAll(`.tj-${state.focus}`).length });
}

function renderLegend() {
  el.legendList.replaceChildren(...RULES.map((rule) => h('li', {}, h('button', {
    type: 'button', class: `tj-key tj-key-${rule}`, dataset: { rule }, attrs: { 'aria-pressed': 'false' },
    on: { click: () => { state.focus = state.focus === rule ? null : rule; renderFocus(); } },
  }, h('span', { class: `tj-swatch tj-${rule}`, attrs: { 'aria-hidden': 'true' } }), h('span', { text: t(`tj_${rule}`) })))));
  if (el.legend && !el.legend.hidden) renderFocus();
}

/**
 * @param {{ getAyahs: () => Array<{text:string, numberInSurah:number}> }} opts  the reader's loaded ayahs
 */
export function initTajweed({ getAyahs }) {
  Object.assign(el, {
    toggle: document.getElementById('tajweedToggle'),
    legend: document.getElementById('tajweedLegend'),
    legendList: document.getElementById('tajweedLegendList'),
    status: document.getElementById('tajweedStatus'),
    explain: document.getElementById('tajweedExplain'),
    explainTitle: document.getElementById('tajweedExplainTitle'),
    explainText: document.getElementById('tajweedExplainText'),
    explainExample: document.getElementById('tajweedExplainExample'),
    explainCount: document.getElementById('tajweedExplainCount'),
  });
  if (!el.toggle) return;
  state.getAyahs = getAyahs;
  el.toggle.checked = tajweedEnabled();
  el.toggle.addEventListener('change', () => { setString(KEYS.tajweed, el.toggle.checked ? '1' : '0'); state.focus = null; applyTajweed(); });
  document.addEventListener('surahrendered', (event) => { state.surah = Number(event.detail?.surah) || 0; state.focus = null; applyTajweed(); });
  onLanguageChange(() => { renderLegend(); });
  renderLegend();
}

export const _tajweedState = state; // for tests
