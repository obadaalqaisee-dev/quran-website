// Global Quran player bar and the views that mirror the player's selection.
//
// The bar is always visible (on every page) so a surah can be chosen, played and controlled without opening the
// Quran or audio page. It owns no playback state: everything comes from features/player.js (selectedSurah(),
// playerSnapshot(), onPlayerChange()), which keeps the audio element, reciter URLs, fallbacks and queue.
//
// Mirrors of the same selection: the home "listen" card, the surah picker on the audio page, the highlighted card in
// the surah list, and the "listen to this surah" button of the reader.

import { h } from '../core/dom.js';
import { onLanguageChange, t } from '../core/i18n.js';
import { KEYS, getString, setString } from '../core/storage.js';
import {
  audioElement, currentReciterSlug, onPlayerChange, onRecentChange, playWith, playerSnapshot, recentlyPlayed,
  reciterBySlug, reciterLabel, reciterOptions, selectSurah, selectedSurah, setReciter, statusText, toggleLoop, togglePlayback,
} from './player.js';
import { arabicSurahName, createSurahPicker, latinSurahName } from './surah-picker.js';

const el = {};
const pickers = [];
let readerSurah = 0;

const fmt = (sec) => {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec % 60);
  const m = Math.floor(sec / 60) % 60;
  const hrs = Math.floor(sec / 3600);
  return hrs ? `${hrs}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
};

function fillReciterSelect(select) {
  if (!select) return;
  select.replaceChildren(...reciterOptions().map((o) => h('option', { value: o.value, text: o.label })));
  select.value = currentReciterSlug();
}

function addPicker(slot, id, opts = {}) {
  if (!slot) return null;
  const picker = createSurahPicker({ id, getSelected: selectedSurah, onSelect: (n) => selectSurah(n), ...opts });
  slot.replaceChildren(picker.root);
  pickers.push(picker);
  return picker;
}

// ------------------------------------------------------------------ rendering from the player snapshot
function render(snap = playerSnapshot()) {
  for (const p of pickers) p.refresh();
  for (const select of [el.reciter, el.homeReciter]) if (select && select.value !== snap.reciter) select.value = snap.reciter;
  el.bar.classList.toggle('is-loading', snap.loading);
  el.bar.classList.toggle('is-failed', snap.failed);
  el.bar.classList.toggle('is-playing', snap.playing);
  el.repeat.setAttribute('aria-pressed', String(snap.loop));
  el.status.textContent = snap.status === 'gp_ready' ? '' : statusText();
  el.status.classList.toggle('is-error', snap.failed);
  el.retry.hidden = !snap.failed;
  el.seek.disabled = !snap.loaded;
  renderHome(snap);
  renderSurahGrid(snap);
  renderReaderButton(snap);
}

function renderHome(snap) {
  if (!el.homePlay) return;
  el.homePlay.classList.toggle('is-playing', snap.playing);
  el.homePlay.setAttribute('aria-pressed', String(snap.playing));
  el.homePlayLabel.textContent = t(snap.playing ? 'player_pause' : 'player_play');
  el.homeStatus.textContent = snap.status === 'gp_ready' ? t('gp_ready_hint') : statusText();
  el.homeStatus.classList.toggle('is-error', snap.failed);
}

function renderSurahGrid(snap) {
  const grid = document.getElementById('surahGrid');
  if (!grid) return;
  for (const card of grid.querySelectorAll('.surah-card.is-current')) {
    card.classList.remove('is-current');
    card.removeAttribute('aria-current');
  }
  const card = grid.querySelector(`.surah-card[data-surah="${snap.surah}"]`);
  if (card) { card.classList.add('is-current'); card.setAttribute('aria-current', 'true'); }
}

function renderReaderButton(snap) {
  if (!el.readerListen || !readerSurah) return;
  const playingThis = snap.surah === readerSurah && snap.playing;
  el.readerListen.setAttribute('aria-pressed', String(playingThis));
  el.readerListen.querySelector('span').textContent = playingThis ? t('gp_reader_playing') : t('gp_reader_listen');
}

function renderRecent() {
  if (!el.homeRecent) return;
  const list = recentlyPlayed();
  el.homeRecent.replaceChildren(...(list.length ? list.map((r) => {
    const reciter = reciterBySlug(r.reciter);
    return h('li', {}, h('button', {
      type: 'button', class: 'chip-btn',
      title: reciter ? reciterLabel(reciter) : '',
      on: { click: () => playWith(r.surah, r.reciter) },
    }, h('span', { lang: 'ar', text: arabicSurahName(r.surah) }), reciter ? h('small', { text: ` · ${reciterLabel(reciter)}` }) : null));
  }) : [h('li', { class: 'small muted', text: t('gp_recent_empty') })]));
}

function renderProgress() {
  const audio = audioElement();
  const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
  if (!el.seeking) el.seek.value = String(Math.round(pct * 10));
  el.seek.style.setProperty('--pct', `${pct}%`);
  el.current.textContent = fmt(audio.currentTime);
  el.duration.textContent = fmt(audio.duration);
  el.seek.setAttribute('aria-valuetext', `${fmt(audio.currentTime)} / ${fmt(audio.duration)}`);
}

// ------------------------------------------------------------------ volume (new key "playerVolume")
function applyVolume(value, { save = true } = {}) {
  const audio = audioElement();
  const v = Math.min(100, Math.max(0, Number(value)));
  audio.volume = v / 100;
  if (v > 0) audio.muted = false;
  el.volume.value = String(v);
  el.volume.style.setProperty('--pct', `${v}%`);
  if (save) setString(KEYS.playerVolume, String(v));
  renderMute();
}
function renderMute() {
  const audio = audioElement();
  const muted = audio.muted || audio.volume === 0;
  el.mute.setAttribute('aria-pressed', String(muted));
  el.bar.classList.toggle('is-muted', muted);
}

// ------------------------------------------------------------------ init
export function initGlobalPlayer() {
  Object.assign(el, {
    bar: document.getElementById('miniPlayer'),
    reciter: document.getElementById('gpReciter'),
    seek: document.getElementById('gpSeek'),
    current: document.getElementById('gpCurrent'),
    duration: document.getElementById('gpDuration'),
    repeat: document.getElementById('gpRepeat'),
    mute: document.getElementById('gpMute'),
    volume: document.getElementById('gpVolume'),
    status: document.getElementById('gpStatus'),
    retry: document.getElementById('gpRetry'),
    homePlay: document.getElementById('homePlay'),
    homePlayLabel: document.getElementById('homePlayLabel'),
    homeReciter: document.getElementById('homeReciter'),
    homeStatus: document.getElementById('homeListenStatus'),
    homeRecent: document.getElementById('homeRecentAudio'),
    readerListen: document.getElementById('readerListen'),
  });
  if (!el.bar || !el.reciter) return;
  const audio = audioElement();

  addPicker(document.getElementById('gpPickerSlot'), 'gpSurah', { compact: true });
  addPicker(document.getElementById('homePickerSlot'), 'homeSurah');
  addPicker(document.getElementById('audioPickerSlot'), 'audioSurah');

  for (const select of [el.reciter, el.homeReciter]) {
    if (!select) continue;
    fillReciterSelect(select);
    select.addEventListener('change', () => setReciter(select.value));
  }
  el.homePlay?.addEventListener('click', togglePlayback);
  el.repeat.addEventListener('click', toggleLoop);
  el.retry.addEventListener('click', () => selectSurah(selectedSurah()));

  // Seek
  el.seek.addEventListener('input', () => {
    el.seeking = true;
    const pct = Number(el.seek.value) / 10;
    el.seek.style.setProperty('--pct', `${pct}%`);
    if (audio.duration) el.current.textContent = fmt((pct / 100) * audio.duration);
  });
  el.seek.addEventListener('change', () => {
    el.seeking = false;
    if (audio.duration) audio.currentTime = (Number(el.seek.value) / 1000) * audio.duration;
  });
  for (const evt of ['timeupdate', 'durationchange', 'loadedmetadata', 'emptied']) audio.addEventListener(evt, renderProgress);

  // Volume
  const saved = getString(KEYS.playerVolume);
  applyVolume(saved !== null && saved !== '' && Number.isFinite(Number(saved)) ? Number(saved) : 100, { save: false });
  el.volume.addEventListener('input', () => { audio.muted = false; applyVolume(el.volume.value); });
  el.mute.addEventListener('click', () => {
    if (audio.volume === 0) { audio.muted = false; applyVolume(60); return; }
    audio.muted = !audio.muted;
    renderMute();
  });
  audio.addEventListener('volumechange', renderMute);

  // Reader: "listen to this surah" plays through the same player; an idle player follows the surah being read.
  document.addEventListener('surahrendered', (event) => {
    readerSurah = Number(event.detail?.surah) || 0;
    const snap = playerSnapshot();
    const idle = !snap.playing && (!snap.loaded || audio.ended || audio.currentTime === 0);
    if (readerSurah && idle && readerSurah !== snap.surah) selectSurah(readerSurah, { play: false });
    else render();
  });
  el.readerListen?.addEventListener('click', () => {
    if (!readerSurah) return;
    if (selectedSurah() === readerSurah && playerSnapshot().loaded) togglePlayback();
    else selectSurah(readerSurah);
  });
  // The surah list re-renders on filtering and language changes: re-apply the highlight.
  const grid = document.getElementById('surahGrid');
  if (grid && 'MutationObserver' in window) new MutationObserver(() => renderSurahGrid(playerSnapshot())).observe(grid, { childList: true });

  onPlayerChange(render);
  onRecentChange(renderRecent);
  onLanguageChange(() => {
    for (const select of [el.reciter, el.homeReciter]) fillReciterSelect(select);
    renderRecent();
    render();
  });
  renderRecent();
  render();
  renderProgress();
}

export const _globalPlayer = { arabicSurahName, latinSurahName }; // for tests
