// Reading view: Uthmani text, tap/Enter on an ayah to hear it (Mishary Alafasy), see Tafsir al-Muyassar
// (Arabic interface) and a translation, loop an ayah, save it as the last-read bookmark.
//
// Added by the platform evolution (all original behaviour above is unchanged):
//   * juz and Mushaf-page navigation, and the current juz/page of the active ayah;
//   * reading themes (paper, sepia, night) and the existing font-size controls;
//   * reading progress: ayahs shown on screen are logged per day (daily goal, khatma progress);
//   * continue playback to the next ayah, and repeat a range of ayahs N times;
//   * Mushaf pages: the surah is split at the page boundaries of the Madinah Mushaf (604 pages) and shown one page at a time,
//     with the parts of neighbouring surahs that share the page; the former continuous view remains as a choice.
//     Line breaks follow the screen, not the printed lines; not a letter of the text changes;
//   * sajda markers; optional tafsir in every interface language; choice of translation in Arabic UI.

import { AYAH_AUDIO, getAyahEditions, getSurah } from '../core/api.js';
import { stripBasmala } from '../core/arabic.js';
import { h, scrollIntoViewSmart } from '../core/dom.js';
import { ayahMark, getLang, isArabic, onLanguageChange, t } from '../core/i18n.js';
import { PAGE_COUNT, isSajda, juzOf, juzStart, pageEnd, pageOf, pageStart } from '../core/mushaf.js';
import { getSurahMeta, surahName } from '../core/quran.js';
import { markRead } from '../core/reading-log.js';
import { getSettings, onSettingsChange } from '../core/settings.js';
import { KEYS, getJSON, getString, setJSON, setString } from '../core/storage.js';
import { pauseSurah } from './player.js';

// Translation edition per interface language (as the original). Arabic UI shows Sahih International
// unless another translation is chosen in the settings.
const TRANSLATION = { ar: 'en.sahih', en: 'en.sahih', es: 'es.cortes', fr: 'fr.hamidullah' };
const TRANSLATION_LABEL = { ar: 'English Translation:', en: 'English Translation:', es: 'Traducción al Español:', fr: 'Traduction Française:' };
const EDITION_LABEL = { 'en.sahih': TRANSLATION_LABEL.en, 'es.cortes': TRANSLATION_LABEL.es, 'fr.hamidullah': TRANSLATION_LABEL.fr };
const TAFSIR = 'ar.muyassar';
const FONT_MIN = 1.2;
const FONT_MAX = 3.2;
export const READING_THEMES = ['default', 'paper', 'sepia', 'night'];

const el = {};
const state = { surah: 0, ayahs: [], active: null, onBookmark: () => {}, range: null, observer: null, pending: new Set(), flushTimer: 0 };

function renderHeader() {
  if (!state.surah) return;
  el.label.textContent = `${t('surah_label_prefix')} ${state.surah}`;
  el.name.textContent = surahName(state.surah);
}

// ---------------------------------------------------------------- Mushaf pages
const pagesView = () => getString(KEYS.readerView, 'pages') !== 'flow';
const pageSheets = () => [...el.text.querySelectorAll('.mushaf-page')];

/** The surah as page sheets: every ayah stays in the document, in order, exactly once. */
function buildPages(ayahs) {
  const fragment = document.createDocumentFragment();
  let sheet = null;
  ayahs.forEach((ayah, i) => {
    const page = pageOf(state.surah, ayah.numberInSurah);
    if (Number(sheet?.dataset.page) !== page) { sheet = h('div', { class: 'mushaf-page', dataset: { page } }); fragment.append(sheet); }
    sheet.append(ayahNode(ayah, i), ' ');
  });
  return fragment;
}

/** Ayahs of a neighbouring surah on the shown page, as [surah, from, to] (inclusive). */
function neighbours(page) {
  const [s1, a1] = pageStart(page);
  const end = pageEnd(page) ?? [115, 1];
  const parts = [];
  for (let s = s1; s <= Math.min(end[0], 114); s += 1) {
    const from = s === s1 ? a1 : 1;
    const to = s === end[0] ? end[1] - 1 : getSurahMeta(s).ayahCount;
    if (to >= from && s !== state.surah) parts.push([s, from, to]);
  }
  return parts;
}

async function renderNeighbours(page) {
  el.before.replaceChildren();
  el.after.replaceChildren();
  const surah = state.surah;
  for (const [s, from, to] of neighbours(page)) {
    const box = h('section', { class: 'page-neighbour', attrs: { 'aria-label': surahName(s) } });
    (s < surah ? el.before : el.after).append(box);
    getSurah(s).then((data) => {
      if (state.page !== page || state.surah !== surah) return;
      box.replaceChildren(
        ...(from === 1 ? [h('p', { class: 'page-surah', text: surahName(s) }), ...(s === 1 || s === 9 ? [] : [h('p', { class: 'basmala', text: el.basmala.textContent })])] : []),
        h('p', { class: 'quran-text' }, ...data.ayahs.filter((a) => a.numberInSurah >= from && a.numberInSurah <= to).flatMap((a) => [
          h('span', {
            class: 'page-ayah', attrs: { role: 'button', tabindex: '0' }, dataset: { surah: s, ayah: a.numberInSurah },
          }, stripBasmala(a.text, s, a.numberInSurah), ' ', h('span', { class: 'ayah-number', text: `﴿${a.numberInSurah}﴾` })), ' '])),
      );
    }).catch(() => box.remove()); // the rest of the page is still complete for this surah
  }
}

/** Show one page of the open surah. */
function showPage(page, { scroll = false } = {}) {
  const on = pagesView();
  el.box.classList.toggle('is-paged', on);
  el.pageHead.hidden = !on;
  el.pageNav.hidden = !on;
  const sheets = pageSheets();
  if (!sheets.length) return;
  const first = Number(sheets[0].dataset.page);
  const target = Math.min(Number(sheets[sheets.length - 1].dataset.page), Math.max(first, page));
  const changed = state.page !== target;
  state.page = target;
  for (const s of sheets) s.hidden = on && Number(s.dataset.page) !== target;
  el.basmala.hidden = state.surah === 1 || state.surah === 9 || (on && target !== first);
  if (!on) { el.before.replaceChildren(); el.after.replaceChildren(); el.banner.hidden = true; return; }
  if (changed || !el.pageNumber.textContent) renderNeighbours(target);
  const firstIndex = Number(sheets.find((s) => !s.hidden).querySelector('.ayah-span').dataset.index);
  el.banner.hidden = target !== first || !neighbours(target).some(([s]) => s < state.surah);
  el.banner.textContent = surahName(state.surah);
  el.pageJuz.textContent = t('reader_juz_n', { n: juzOf(state.surah, state.ayahs[firstIndex].numberInSurah) });
  el.pageSurah.textContent = surahName(state.surah);
  el.pageNumber.textContent = String(target);
  el.pageNumber.setAttribute('aria-label', t('reader_page_n', { n: target, total: PAGE_COUNT }));
  el.pagePrev.disabled = target === 1;
  el.pageNext.disabled = target === PAGE_COUNT;
  renderPosition(state.active !== null && pageOf(state.surah, state.ayahs[state.active].numberInSurah) === target ? state.active : firstIndex);
  if (scroll) scrollIntoViewSmart(el.pageHead);
}

/** Turn to any page of the Mushaf, opening the neighbouring surah when the page is outside this one. */
function turnTo(page) {
  if (page < 1 || page > PAGE_COUNT || !state.ayahs.length) return;
  const inside = pageSheets().some((s) => Number(s.dataset.page) === page);
  if (inside) { showPage(page, { scroll: true }); el.pageStatus.textContent = t('reader_page_n', { n: page, total: PAGE_COUNT }); return; }
  goToPosition(pageStart(page));
}

function initPages() {
  el.pageNext.addEventListener('click', () => turnTo(state.page + 1));
  el.pagePrev.addEventListener('click', () => turnTo(state.page - 1));
  el.viewCheck.checked = pagesView();
  el.viewCheck.addEventListener('change', () => {
    setString(KEYS.readerView, el.viewCheck.checked ? 'pages' : 'flow');
    if (!state.ayahs.length) return;
    const index = state.active ?? 0;
    state.page = null;
    showPage(pageOf(state.surah, state.ayahs[index].numberInSurah), { scroll: true });
  });
  const openNeighbour = (event) => {
    const span = event.target.closest?.('.page-ayah');
    if (!span || (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    readSurah(Number(span.dataset.surah), Number(span.dataset.ayah) - 1);
  };
  for (const box of [el.before, el.after]) { box.addEventListener('click', openNeighbour); box.addEventListener('keydown', openNeighbour); }
  // Like the printed Mushaf in every interface language: the next page is to the left.
  document.addEventListener('keydown', (event) => {
    if (!pagesView() || el.section.hidden || !el.section.offsetParent || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.target.closest?.('input, select, textarea, [role="listbox"], [role="combobox"], dialog, audio')) return;
    event.preventDefault();
    turnTo(state.page + (event.key === 'ArrowLeft' ? 1 : -1));
  });
  let start = null;
  el.sheet.addEventListener('touchstart', (e) => { start = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  el.sheet.addEventListener('touchend', (e) => {
    if (!start || !pagesView()) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    start = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2) turnTo(state.page + (dx > 0 ? 1 : -1));
  }, { passive: true });
}

function ayahNode(ayah, index) {
  return h('span', {
    class: 'ayah-span', id: `ayah-${index}`, dataset: { index, id: ayah.id },
    attrs: { role: 'button', tabindex: '0' }, // its accessible name is the ayah text itself
  },
  h('span', { class: 'ayah-text', text: stripBasmala(ayah.text, state.surah, ayah.numberInSurah) }), ' ',
  h('span', { class: 'ayah-number', text: `﴿${ayah.numberInSurah}﴾` }),
  isSajda(state.surah, ayah.numberInSurah) ? h('span', { class: 'sajda-mark', title: t('reader_sajda'), attrs: { 'aria-label': t('reader_sajda') }, text: '۩' }) : null);
}

/**
 * Open a surah. `scrollToAyahIndex` plays and shows that ayah (original behaviour);
 * with { play: false } it is only scrolled into view (juz / page navigation).
 */
export async function readSurah(number, scrollToAyahIndex = null, { play = true, details = false } = {}) {
  const n = Number(number);
  if (!(n >= 1 && n <= 114)) return;
  stopRange();
  state.surah = n;
  state.active = null;
  state.ayahs = [];
  state.page = null;
  el.pageHead.hidden = true;
  el.pageNav.hidden = true;
  el.banner.hidden = true;
  el.before.replaceChildren();
  el.after.replaceChildren();
  el.section.hidden = false;
  el.controls.hidden = true;
  el.details.hidden = true;
  el.box.append(el.details); // park the details panel outside the text while it is rebuilt
  el.basmala.hidden = n === 1 || n === 9;
  renderHeader();
  el.text.replaceChildren(h('div', { class: 'loading', text: t('reading_loading') }));
  scrollIntoViewSmart(el.section);

  try {
    const data = await getSurah(n);
    if (state.surah !== n) return; // another surah was opened meanwhile
    state.ayahs = data.ayahs;
    el.text.replaceChildren(buildPages(data.ayahs));
    const wanted = data.ayahs[scrollToAyahIndex ?? 0] ?? data.ayahs[0];
    showPage(pageOf(n, wanted.numberInSurah));
    document.dispatchEvent(new CustomEvent('surahrendered', { detail: { surah: n } })); // notes mark their ayahs
    el.controls.hidden = false;
    populateRange();
    observeAyahs();
    if (!pagesView()) renderPosition(0);
    if (scrollToAyahIndex !== null && scrollToAyahIndex >= 0 && scrollToAyahIndex < data.ayahs.length) {
      requestAnimationFrame(() => {
        if (play) playAyah(scrollToAyahIndex);
        else if (details) playAyah(scrollToAyahIndex, { audio: false }); // tafsir page: show the details, no sound
        else scrollIntoViewSmart(document.getElementById(`ayah-${scrollToAyahIndex}`), 'center');
        renderPosition(scrollToAyahIndex);
      });
    }
  } catch {
    if (state.surah !== n) return;
    el.text.replaceChildren(h('div', { class: 'error-state' },
      h('p', { text: t('reading_error') }),
      h('button', { class: 'btn btn-soft btn-small', type: 'button', text: t('btn_retry'), on: { click: () => readSurah(n, scrollToAyahIndex, { play }) } })));
  }
}

function translationEdition(lang) {
  return lang === 'ar' ? getSettings().arTranslation : TRANSLATION[lang];
}

async function loadDetails() {
  const ayah = state.ayahs[state.active];
  if (!ayah) return;
  const lang = getLang();
  const wantTafsir = isArabic() || getSettings().alwaysTafsir;
  const edition = translationEdition(lang);
  el.tafsirWrap.hidden = !wantTafsir;
  el.translationLabel.textContent = lang === 'ar' ? EDITION_LABEL[edition] : TRANSLATION_LABEL[lang];
  el.translation.textContent = t('translation_loading');
  if (wantTafsir) el.tafsir.textContent = t('tafsir_loading');
  const editions = wantTafsir ? [TAFSIR, edition] : [edition];
  try {
    const texts = await getAyahEditions(ayah.id, editions);
    if (state.ayahs[state.active] !== ayah || getLang() !== lang) return;
    el.translation.textContent = texts[edition] ?? t('details_error');
    if (wantTafsir) el.tafsir.textContent = texts[TAFSIR] ?? t('details_error');
  } catch {
    if (state.ayahs[state.active] !== ayah) return;
    el.translation.textContent = t('details_error');
    if (wantTafsir) el.tafsir.textContent = t('details_error');
  }
}

export function playAyah(index, { audio = true } = {}) {
  const ayah = state.ayahs[index];
  const span = document.getElementById(`ayah-${index}`);
  if (!ayah || !span) return;
  state.active = index;
  el.audioError.hidden = true;
  showPage(pageOf(state.surah, ayah.numberInSurah)); // the page turns with the recitation
  for (const s of el.text.querySelectorAll('.active-ayah')) s.classList.remove('active-ayah');
  span.classList.add('active-ayah');

  if (audio) {
    pauseSurah();
    el.ayahAudio.src = AYAH_AUDIO(ayah.id);
    el.ayahAudio.loop = el.loopCheck.checked && !state.range;
    playAudio();
  }

  span.after(el.details); // show tafsir and translation right under the ayah (original behaviour)
  el.details.hidden = false;
  el.detailsTitle.textContent = `${t('ayah_label')} ${ayahMark(ayah.numberInSurah)}`;
  resetBookmarkButton();
  document.dispatchEvent(new CustomEvent('ayahselect', { detail: { surah: state.surah, ayah: ayah.numberInSurah } }));
  loadDetails();
  renderPosition(index);
  scrollIntoViewSmart(span, 'center');
}

/** Play the ayah's sound; when it cannot be loaded, say so under the ayah with a button to try again. */
function playAudio() {
  el.audioError.hidden = true;
  el.ayahAudio.play().catch((err) => { if (err?.name === 'NotSupportedError') audioFailed(); }); // other reasons: paused, or replaced by the next ayah
}
function audioFailed() {
  if (state.active === null || !el.ayahAudio.getAttribute('src')) return;
  el.audioError.hidden = false;
}
function retryAudio() {
  const from = el.ayahAudio.currentTime || 0;
  el.ayahAudio.load();
  if (from) el.ayahAudio.addEventListener('loadedmetadata', () => { el.ayahAudio.currentTime = from; }, { once: true });
  playAudio();
}

function resetBookmarkButton() {
  clearTimeout(state.bookmarkTimer);
  el.bookmark.textContent = t('btn_save_bookmark');
  el.bookmark.disabled = false;
}

function saveBookmark() {
  const ayah = state.ayahs[state.active];
  if (!ayah) return;
  setJSON(KEYS.bookmark, { surahNum: state.surah, ayahIndex: state.active, ayahNumInSurah: ayah.numberInSurah });
  el.bookmark.textContent = t('bookmark_saved');
  state.bookmarkTimer = setTimeout(resetBookmarkButton, 2000);
  state.onBookmark();
}

function applyFontScale(rem) {
  const value = Math.min(FONT_MAX, Math.max(FONT_MIN, rem));
  if (Number.isFinite(value)) {
    document.documentElement.style.setProperty('--quran-size', `${value}rem`);
    setJSON(KEYS.fontScale, value);
  }
}
function currentFontRem() {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--quran-size')) || 1.9;
}
export const setFontScale = applyFontScale;
export const fontScale = () => currentFontRem();

export function loadBookmark() {
  const bm = getJSON(KEYS.bookmark, null);
  if (bm?.surahNum) readSurah(Number(bm.surahNum), Number(bm.ayahIndex));
}

// ---------------------------------------------------------------- reading theme
export function applyReadingTheme(theme) {
  const value = READING_THEMES.includes(theme) ? theme : 'default';
  for (const th of READING_THEMES) el.box.classList.toggle(`reading-theme--${th}`, th === value);
  if (el.theme) el.theme.value = value;
  setString(KEYS.readingTheme, value);
}

// ---------------------------------------------------------------- juz / page navigation and position
function renderPosition(index) {
  const ayah = state.ayahs[index];
  if (!ayah) return;
  el.position.textContent = t('reader_position', { juz: juzOf(state.surah, ayah.numberInSurah), page: pageOf(state.surah, ayah.numberInSurah) });
}

export function goToPosition([surah, ayah]) {
  return readSurah(surah, ayah - 1, { play: false });
}

function populateJuz() {
  const value = el.juz.value;
  el.juz.replaceChildren(h('option', { value: '', text: t('reader_juz_choose') }),
    ...Array.from({ length: 30 }, (_, i) => h('option', { value: String(i + 1), text: t('reader_juz_n', { n: i + 1 }) })));
  el.juz.value = value;
}

// ---------------------------------------------------------------- reading log (IntersectionObserver)
function observeAyahs() {
  state.observer?.disconnect();
  if (!('IntersectionObserver' in window)) return;
  const timers = new Map();
  state.observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const span = entry.target.closest('.ayah-span');
      const id = Number(span.dataset.id);
      // An ayah taller than the screen can never be 60% visible: it counts when its end (the ayah number) is on screen.
      if (entry.target === span && entry.isIntersecting && entry.intersectionRatio < 0.6) {
        const view = entry.rootBounds?.height ?? window.innerHeight;
        if (entry.boundingClientRect.height * 0.6 > view) { state.observer?.unobserve(span); state.observer?.observe(span.querySelector('.ayah-number')); }
        else { clearTimeout(timers.get(id)); timers.delete(id); }
        continue;
      }
      if (entry.isIntersecting) {
        clearTimeout(timers.get(id));
        // Count an ayah once it has stayed (mostly) visible for a second, not while scrolling past.
        timers.set(id, setTimeout(() => { state.pending.add(id); scheduleFlush(); state.observer?.unobserve(entry.target); }, 1000));
      } else {
        clearTimeout(timers.get(id));
      }
    }
  }, { threshold: [0, 0.6] });
  for (const span of el.text.querySelectorAll('.ayah-span')) state.observer.observe(span);
}

function scheduleFlush() {
  clearTimeout(state.flushTimer);
  state.flushTimer = setTimeout(() => { markRead([...state.pending]); state.pending.clear(); }, 400);
}

// ---------------------------------------------------------------- range repeat and auto-continue
function populateRange() {
  const n = state.ayahs.length;
  const options = (sel) => state.ayahs.map((a, i) => h('option', { value: String(i), text: String(a.numberInSurah), selected: i === sel }));
  el.rangeFrom.replaceChildren(...options(0));
  el.rangeTo.replaceChildren(...options(Math.min(n - 1, 4)));
}

function stopRange() {
  state.range = null;
  if (el.rangeBtn) { el.rangeBtn.textContent = t('reader_range_play'); el.rangeBtn.setAttribute('aria-pressed', 'false'); }
  if (el.rangeStatus) el.rangeStatus.textContent = '';
}

function startRange() {
  const from = Number(el.rangeFrom.value) || 0;
  const to = Math.max(from, Number(el.rangeTo.value) || 0);
  el.rangeTo.value = String(to);
  state.range = { from, to, times: Number(el.rangeTimes.value) || 1, round: 1 };
  el.rangeBtn.textContent = t('reader_range_stop');
  el.rangeBtn.setAttribute('aria-pressed', 'true');
  renderRangeStatus();
  playAyah(from);
}

function renderRangeStatus() {
  if (!state.range) return;
  el.rangeStatus.textContent = t('reader_range_status', { round: state.range.round, times: state.range.times });
}

function onAyahEnded() {
  if (state.range) {
    const r = state.range;
    if (state.active < r.to) { playAyah(state.active + 1); return; }
    if (r.round < r.times) { r.round += 1; renderRangeStatus(); playAyah(r.from); return; }
    stopRange();
    return;
  }
  if (el.autoNext.checked && !el.loopCheck.checked && state.active !== null && state.active + 1 < state.ayahs.length) {
    playAyah(state.active + 1);
  }
}

export function initReader({ onBookmark }) {
  state.onBookmark = onBookmark;
  Object.assign(el, {
    section: document.getElementById('readingSection'),
    box: document.querySelector('.reading-box'),
    controls: document.getElementById('ayahControls'),
    label: document.getElementById('readingLabel'),
    name: document.getElementById('readingName'),
    basmala: document.getElementById('readingBasmala'),
    text: document.getElementById('readingText'),
    details: document.getElementById('ayahDetailsBox'),
    detailsTitle: document.getElementById('detailsAyahNumber'),
    tafsirWrap: document.getElementById('tafsirWrapper'),
    tafsir: document.getElementById('tafsirText'),
    translationLabel: document.getElementById('translationLabel'),
    translation: document.getElementById('translationText'),
    bookmark: document.getElementById('saveBookmarkBtn'),
    ayahAudio: document.getElementById('ayahPlayer'),
    audioError: document.getElementById('ayahAudioError'),
    loopCheck: document.getElementById('ayahLoopCheck'),
    autoNext: document.getElementById('ayahAutoNext'),
    theme: document.getElementById('readingTheme'),
    juz: document.getElementById('juzSelect'),
    pageForm: document.getElementById('pageForm'),
    page: document.getElementById('pageInput'),
    position: document.getElementById('readingPosition'),
    sheet: document.getElementById('mushafSheet'),
    before: document.getElementById('pageBefore'),
    after: document.getElementById('pageAfter'),
    banner: document.getElementById('pageBanner'),
    pageHead: document.getElementById('pageHead'),
    pageJuz: document.getElementById('pageJuz'),
    pageSurah: document.getElementById('pageSurah'),
    pageNav: document.getElementById('pageNav'),
    pagePrev: document.getElementById('pagePrev'),
    pageNext: document.getElementById('pageNext'),
    pageNumber: document.getElementById('pageNumber'),
    pageStatus: document.getElementById('pageStatus'),
    viewCheck: document.getElementById('readerPagesCheck'),
    rangeFrom: document.getElementById('rangeFrom'),
    rangeTo: document.getElementById('rangeTo'),
    rangeTimes: document.getElementById('rangeTimes'),
    rangeBtn: document.getElementById('rangePlay'),
    rangeStatus: document.getElementById('rangeStatus'),
  });

  initPages();
  el.text.addEventListener('click', (event) => {
    const span = event.target.closest('.ayah-span');
    if (span && el.text.contains(span)) { stopRange(); playAyah(Number(span.dataset.index)); }
  });
  el.text.addEventListener('keydown', (event) => {
    const span = event.target.closest?.('.ayah-span');
    if (span && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); stopRange(); playAyah(Number(span.dataset.index)); }
  });
  el.loopCheck.addEventListener('change', () => { el.ayahAudio.loop = el.loopCheck.checked && !state.range; });
  el.ayahAudio.addEventListener('play', pauseSurah);
  el.ayahAudio.addEventListener('ended', onAyahEnded);
  el.ayahAudio.addEventListener('error', audioFailed);
  el.ayahAudio.addEventListener('playing', () => { el.audioError.hidden = true; });
  document.getElementById('ayahAudioRetry').addEventListener('click', retryAudio);
  el.bookmark.addEventListener('click', saveBookmark);

  const saved = Number(getJSON(KEYS.fontScale, NaN));
  if (Number.isFinite(saved)) applyFontScale(saved);
  document.getElementById('fontSmaller').addEventListener('click', () => applyFontScale(currentFontRem() - 0.15));
  document.getElementById('fontLarger').addEventListener('click', () => applyFontScale(currentFontRem() + 0.15));

  applyReadingTheme(getString(KEYS.readingTheme, 'default'));
  el.theme.addEventListener('change', () => applyReadingTheme(el.theme.value));
  populateJuz();
  el.juz.addEventListener('change', () => { const pos = juzStart(Number(el.juz.value)); if (pos) goToPosition(pos); });
  el.pageForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const pos = pageStart(Math.round(Number(el.page.value)));
    if (pos) goToPosition(pos); else el.page.reportValidity();
  });
  el.rangeBtn.addEventListener('click', () => { if (state.range) { stopRange(); el.ayahAudio.pause(); } else startRange(); });

  onSettingsChange(() => { if (state.active !== null && !el.details.hidden) loadDetails(); });
  onLanguageChange(() => {
    renderHeader();
    populateJuz();
    if (state.ayahs.length) { showPage(state.page ?? 0); if (!pagesView()) renderPosition(state.active ?? 0); }
    if (!state.range) stopRange();
    if (state.active !== null && !el.details.hidden) {
      el.detailsTitle.textContent = `${t('ayah_label')} ${ayahMark(state.ayahs[state.active].numberInSurah)}`;
      resetBookmarkButton();
      loadDetails();
    }
  });
}

/**
 * The ayah open in the details panel, for the sharing card: the exact text the reader shows (verified Uthmani
 * text, leading Basmala of ayah 1 removed as on screen) and the translation only once it is loaded.
 */
export function activeAyah() {
  const ayah = state.ayahs[state.active];
  if (!ayah) return null;
  const tr = el.translation.textContent;
  const loaded = tr && tr !== t('translation_loading') && tr !== t('details_error');
  return {
    surah: state.surah, ayah: ayah.numberInSurah, text: stripBasmala(ayah.text, state.surah, ayah.numberInSurah),
    translation: loaded ? tr : '', translationLabel: loaded ? el.translationLabel.textContent : '',
  };
}

export const _readerState = state; // for tests
