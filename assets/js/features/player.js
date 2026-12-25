// Surah audio player: 16 reciters (original URLs), previous/next, surah loop, auto-advance,
// fallback links, playback speed, lock-screen (Media Session) controls and a persistent mini player.
// Added: sleep timer, play queue, recently played, retry after a failure, open/download the recitation.
// Redesign: this module is the single source of truth for the selected surah (state.surah). A surah can be
// "cued" (selected, shown everywhere, not loaded yet) or loaded (state.loaded). Every view (global player bar,
// home listen card, audio page, surah list, reader) reads selectedSurah() and listens to onPlayerChange().

import { resolveAudio } from '../core/api.js';
import { fixSurahName } from '../core/arabic.js';
import { h, scrollIntoViewSmart } from '../core/dom.js';
import { isArabic, onLanguageChange, t } from '../core/i18n.js';
import { getSurahMeta, surahName } from '../core/quran.js';
import { KEYS, getJSON, getString, setJSON, setString } from '../core/storage.js';
import { RECITERS } from '../data/reciters.js';

const LOCAL_FATIHA = 'Quran.mp3'; // Al-Fatihah, Abu Bakr Al-Shatri (shipped with the original site)

const FAILED = ['player_failed', 'player_interrupted'];

const el = {};
const state = { surah: 0, loaded: false, loop: false, status: null, attempt: 0, urls: [], token: 0, queue: [], sleepTimer: 0, sleepEnd: 0, sleepAtEnd: false };

export const reciterLabel = (r) => (isArabic() ? r.name_ar : t(r.i18n_key || `reciter_${r.slug}`));
const currentReciter = () => RECITERS.find((r) => r.slug === el.reciter.value) ?? RECITERS[0];

function setStatus(key, vars) {
  state.status = key ? { key, vars } : null;
  renderStatus();
  emitChange();
}

// ---------------------------------------------------------------- shared selection & change events
const changeListeners = new Set();
let emitQueued = false;
/** Subscribe to any change of the selection, reciter, playback state, status or repeat. */
export const onPlayerChange = (fn) => { changeListeners.add(fn); return () => changeListeners.delete(fn); };
function emitChange() {
  if (emitQueued) return;
  emitQueued = true;
  queueMicrotask(() => {
    emitQueued = false;
    const snapshot = playerSnapshot();
    for (const fn of changeListeners) { try { fn(snapshot); } catch (err) { console.error(err); } }
    document.dispatchEvent(new CustomEvent('playerchange', { detail: snapshot }));
  });
}
/** The surah selected in the player (1 when nothing was ever chosen). */
export const selectedSurah = () => state.surah || 1;
export const isPlaying = () => !!el.audio && !el.audio.paused && !el.audio.ended;
export const currentReciterSlug = () => el.reciter?.value || RECITERS[0].slug;
export function playerSnapshot() {
  return {
    surah: selectedSurah(), loaded: state.loaded, playing: isPlaying(), loop: state.loop,
    reciter: currentReciterSlug(), status: state.status?.key ?? null,
    loading: ['player_loading', 'player_fallback'].includes(state.status?.key),
    failed: FAILED.includes(state.status?.key),
  };
}
export const statusText = () => (el.subtitle ? el.subtitle.textContent : '');
export const audioElement = () => el.audio;

/**
 * Select a surah from anywhere (global player, home, audio page). By default it starts playing; with
 * { play: false } it is only cued: shown as the selection everywhere, loaded when the user presses play.
 */
export function selectSurah(number, { play = true } = {}) {
  const n = Number(number);
  if (!(n >= 1 && n <= 114)) return;
  if (play) { playSurah(n, { scroll: false }); return; }
  if (n === state.surah && state.loaded) return;
  state.token += 1; // cancel a pending fallback search for the previous surah
  if (state.loaded) { el.audio.pause(); el.audio.removeAttribute('src'); el.audio.load(); }
  state.surah = n;
  state.loaded = false;
  renderTitles();
  setStatus('gp_ready');
}

/** After an interruption: continue the same recitation where it stopped; after any other failure: start again. */
export function retryPlayback() {
  const from = state.interruptedAt;
  playSurah(selectedSurah(), { scroll: false });
  if (from > 1) el.audio.addEventListener('loadedmetadata', () => { el.audio.currentTime = from; }, { once: true });
}

/** Play / pause the selected surah (loads it first when it is only cued). */
export function togglePlayback() {
  if (FAILED.includes(state.status?.key)) { retryPlayback(); return; }
  if (!state.loaded) { playSurah(selectedSurah(), { scroll: false }); return; }
  if (el.audio.paused || el.audio.ended) el.audio.play().catch(() => setStatus('player_tap_play'));
  else el.audio.pause();
}

/** Change the reciter from any reciter menu; a loaded surah restarts with the new reciter. */
export function setReciter(slug) {
  if (!RECITERS.some((r) => r.slug === slug)) return;
  el.reciter.value = slug;
  setString(KEYS.reciter, slug);
  if (state.loaded) playSurah(selectedSurah(), { scroll: false });
  else { renderTitles(); renderStatus(); emitChange(); }
}
export const reciterOptions = () => RECITERS.map((r) => ({ value: r.slug, label: reciterLabel(r) }));

function renderStatus() {
  if (!state.status) return;
  const vars = { ...state.status.vars };
  if (state.status.key === 'player_now') vars.reciter = reciterLabel(currentReciter());
  el.subtitle.textContent = t(state.status.key, vars);
  el.retry.hidden = !FAILED.includes(state.status.key);
  const playable = /^https:\/\//.test(el.audio.currentSrc || el.audio.src) && state.status.key === 'player_now';
  el.download.hidden = !playable;
  if (playable) el.download.href = el.audio.currentSrc || el.audio.src;
}

function renderReciterOptions() {
  const selected = el.reciter.value || getString(KEYS.reciter) || RECITERS[0].slug;
  el.reciter.replaceChildren(...RECITERS.map((r) => h('option', { value: r.slug, text: reciterLabel(r) })));
  el.reciter.value = RECITERS.some((r) => r.slug === selected) ? selected : RECITERS[0].slug;
}

function renderLoopButton() {
  el.loop.textContent = t(state.loop ? 'btn_loop_on' : 'btn_loop_off');
  el.loop.setAttribute('aria-pressed', String(state.loop));
}

function renderTitles() {
  if (!state.surah) return;
  emitChange();
  el.title.textContent = surahName(state.surah);
  el.miniTitle.textContent = fixSurahName(getSurahMeta(state.surah).nameAr); // Arabic name in every language
  if (el.miniLatin) el.miniLatin.textContent = getSurahMeta(state.surah).nameEn;
  el.miniReciter.textContent = reciterLabel(currentReciter());
  updateMediaSession();
}

function updateMediaSession() {
  if (!('mediaSession' in navigator) || !state.surah || !state.loaded) return; // nothing plays yet: its pictures are not fetched
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: surahName(state.surah),
      artist: reciterLabel(currentReciter()),
      album: t('hero_title'),
      artwork: [
        { src: new URL('assets/icons/icon-192.png', document.baseURI).href, sizes: '192x192', type: 'image/png' },
        { src: new URL('assets/icons/icon-512.png', document.baseURI).href, sizes: '512x512', type: 'image/png' },
      ],
    });
  } catch { /* MediaMetadata unsupported */ }
}

async function tryPlay(url, token) {
  el.audio.src = url;
  el.audio.defaultPlaybackRate = Number(el.speed.value);
  el.audio.playbackRate = Number(el.speed.value);
  el.audio.load();
  try {
    await el.audio.play();
    if (token === state.token) setStatus(url.endsWith(LOCAL_FATIHA) ? 'player_local_fatiha' : 'player_now');
    return true;
  } catch (err) {
    if (token !== state.token) return true;
    // Autoplay policy: the source is fine, the browser just wants a user gesture.
    if (err?.name === 'NotAllowedError') { setStatus('player_tap_play'); return true; }
    return false; // media error → caller tries the next URL
  }
}

async function playNextCandidate(token) {
  while (token === state.token && state.attempt < state.urls.length) {
    const url = state.urls[state.attempt];
    state.attempt += 1;
    if (await tryPlay(url, token)) return;
  }
  if (token !== state.token) return;
  // All remote links failed. Al-Fatihah has a copy stored on the site itself.
  if (state.surah === 1 && !state.urls.includes(LOCAL_FATIHA)) {
    state.urls.push(LOCAL_FATIHA);
    if (await tryPlay(LOCAL_FATIHA, token)) return;
  }
  setStatus('player_failed');
}

export async function playSurah(number, { scroll = true } = {}) {
  const n = Number(number);
  if (!(n >= 1 && n <= 114)) return;
  const token = ++state.token;
  state.surah = n;
  state.loaded = true;
  rememberRecent(n);
  state.attempt = 0;
  state.interruptedAt = 0;
  document.getElementById('ayahPlayer')?.pause();
  renderTitles();
  setStatus('player_loading');
  showMiniPlayer();
  if (scroll) scrollIntoViewSmart(document.getElementById('audio'));

  const reciter = currentReciter();
  const primary = `${reciter.base_url}${String(n).padStart(3, '0')}.mp3`;
  state.urls = [primary];
  // Start the original URL immediately; fetch alternatives only if it fails.
  if (await tryPlay(primary, token)) return;
  if (token !== state.token) return;
  setStatus('player_fallback');
  state.attempt = 1;
  state.urls = await resolveAudio(reciter, n);
  if (state.urls[0] !== primary) state.urls.unshift(primary);
  await playNextCandidate(token);
}

// ---------------------------------------------------------------- recently played
export function recentlyPlayed() {
  const list = getJSON(KEYS.recentAudio, []);
  return Array.isArray(list) ? list.filter((r) => r && r.surah >= 1 && r.surah <= 114).slice(0, 5) : [];
}
function rememberRecent(n) {
  const reciter = el.reciter.value;
  const list = recentlyPlayed().filter((r) => r.surah !== n);
  setJSON(KEYS.recentAudio, [{ surah: n, reciter, at: Date.now() }, ...list].slice(0, 5));
  for (const fn of recentListeners) fn();
}
const recentListeners = new Set();
export const onRecentChange = (fn) => recentListeners.add(fn);
export const reciterBySlug = (slug) => RECITERS.find((r) => r.slug === slug) ?? null;
/** Play a surah with a given reciter (used by "recently played"). */
export function playWith(n, slug) {
  if (slug && RECITERS.some((r) => r.slug === slug)) { el.reciter.value = slug; setString(KEYS.reciter, slug); }
  playSurah(n);
}

// ---------------------------------------------------------------- sleep timer
function cancelSleep() {
  clearInterval(state.sleepTimer);
  state.sleepTimer = 0;
  state.sleepEnd = 0;
  state.sleepAtEnd = false;
  el.sleepStatus.textContent = '';
  el.sleep.value = 'off';
}
function setSleep(value) {
  clearInterval(state.sleepTimer);
  state.sleepTimer = 0;
  state.sleepAtEnd = value === 'end';
  state.sleepEnd = 0;
  el.sleepStatus.textContent = '';
  if (value === 'off') return;
  if (value === 'end') { el.sleepStatus.textContent = t('player_sleep_end_on'); return; }
  state.sleepEnd = Date.now() + Number(value) * 60000;
  const tick = () => {
    const left = Math.max(0, state.sleepEnd - Date.now());
    el.sleepStatus.textContent = t('player_sleep_left', { min: Math.ceil(left / 60000) });
    if (left === 0) { el.audio.pause(); document.getElementById('ayahPlayer')?.pause(); cancelSleep(); setStatus('player_sleep_done'); }
  };
  tick();
  state.sleepTimer = setInterval(tick, 1000);
}

// ---------------------------------------------------------------- queue
function renderQueue() {
  el.queueList.replaceChildren(...state.queue.map((n, i) => h('li', { class: 'chip' }, `${n}. ${surahName(n)} `,
    h('button', { type: 'button', class: 'chip-x', text: '✖', attrs: { 'aria-label': `${t('player_queue_remove')}: ${surahName(n)}` }, on: { click: () => { state.queue.splice(i, 1); renderQueue(); } } }))));
  el.queueEmpty.hidden = state.queue.length > 0;
}
function populateQueueSelect() {
  el.queueSelect.replaceChildren(h('option', { value: '', text: t('player_queue_choose') }),
    ...Array.from({ length: 114 }, (_, i) => h('option', { value: String(i + 1), text: `${i + 1}. ${surahName(i + 1)}` })));
}
export function enqueue(n) {
  if (!getSurahMeta(n)) return;
  state.queue.push(Number(n));
  renderQueue();
}

export const pauseSurah = () => el.audio && !el.audio.paused && el.audio.pause();
export const nextSurah = () => { if (state.surah > 0 && state.surah < 114) playSurah(state.surah + 1, { scroll: false }); };
export const previousSurah = () => { if (state.surah > 1) playSurah(state.surah - 1, { scroll: false }); };

export function toggleLoop() {
  state.loop = !state.loop;
  el.audio.loop = state.loop;
  renderLoopButton();
  emitChange();
}

// ---------------------------------------------------------------- mini player
// Redesign: the mini player became the global player bar (features/global-player.js); it is always shown,
// on every page, so a surah can be chosen and controlled without opening the Quran or audio page.
function showMiniPlayer() {
  el.mini.hidden = false;
  document.body.classList.add('has-mini-player');
}
function renderMiniState() {
  const playing = !el.audio.paused;
  el.miniPlay.classList.toggle('is-playing', playing);
  el.miniPlay.setAttribute('aria-label', t(playing ? 'player_pause' : 'player_play'));
  el.miniPlay.title = t(playing ? 'player_pause' : 'player_play');
  emitChange();
  if ('mediaSession' in navigator) navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
}

export function initPlayer() {
  Object.assign(el, {
    audio: document.getElementById('audioPlayer'),
    reciter: document.getElementById('reciterSelect'),
    speed: document.getElementById('speedSelect'),
    title: document.getElementById('playerTitle'),
    subtitle: document.getElementById('playerSubtitle'),
    loop: document.getElementById('loopSurahBtn'),
    mini: document.getElementById('miniPlayer'),
    miniPlay: document.getElementById('miniPlay'),
    miniTitle: document.getElementById('miniTitle'),
    miniReciter: document.getElementById('miniReciter'),
    miniLatin: document.getElementById('miniLatin'),
    miniProgress: document.getElementById('miniProgress'),
    retry: document.getElementById('playerRetry'),
    download: document.getElementById('playerDownload'),
    sleep: document.getElementById('sleepTimer'),
    sleepStatus: document.getElementById('sleepStatus'),
    queueSelect: document.getElementById('queueSelect'),
    queueList: document.getElementById('queueList'),
    queueEmpty: document.getElementById('queueEmpty'),
  });
  el.retry.addEventListener('click', retryPlayback);
  el.sleep.addEventListener('change', () => setSleep(el.sleep.value));
  document.getElementById('queueAdd').addEventListener('click', () => { enqueue(Number(el.queueSelect.value)); el.queueSelect.value = ''; });
  populateQueueSelect();
  renderQueue();

  renderReciterOptions();
  const savedSpeed = getString(KEYS.speed);
  if (savedSpeed && [...el.speed.options].some((o) => o.value === savedSpeed)) el.speed.value = savedSpeed;

  el.reciter.addEventListener('change', () => setReciter(el.reciter.value));
  el.speed.addEventListener('change', () => {
    el.audio.playbackRate = Number(el.speed.value);
    el.audio.defaultPlaybackRate = Number(el.speed.value);
    setString(KEYS.speed, el.speed.value);
  });
  document.getElementById('prevSurahBtn').addEventListener('click', previousSurah);
  document.getElementById('nextSurahBtn').addEventListener('click', nextSurah);
  el.loop.addEventListener('click', toggleLoop);
  document.getElementById('miniPrev').addEventListener('click', previousSurah);
  document.getElementById('miniNext').addEventListener('click', nextSurah);
  el.miniPlay.addEventListener('click', togglePlayback);

  // The connection drops while a surah plays. Errors while a link is being tried are handled by tryPlay().
  el.audio.addEventListener('error', () => {
    if (!state.loaded || !['player_now', 'player_local_fatiha', 'player_tap_play'].includes(state.status?.key)) return;
    state.interruptedAt = el.audio.currentTime || 0;
    setStatus('player_interrupted');
    renderMiniState();
  });
  el.audio.addEventListener('ended', () => {
    if (state.loop) return;
    if (state.sleepAtEnd) { cancelSleep(); setStatus('player_sleep_done'); return; } // sleep timer: "end of this surah"
    if (state.queue.length) { playSurah(state.queue.shift(), { scroll: false }); renderQueue(); return; }
    nextSurah();
  });
  el.audio.addEventListener('play', () => { document.getElementById('ayahPlayer')?.pause(); renderMiniState(); });
  el.audio.addEventListener('pause', renderMiniState);
  el.audio.addEventListener('ended', renderMiniState);
  el.audio.addEventListener('playing', () => { if (state.status?.key === 'player_tap_play') setStatus('player_now'); });
  el.audio.addEventListener('timeupdate', () => {
    const pct = el.audio.duration ? (el.audio.currentTime / el.audio.duration) * 100 : 0;
    el.miniProgress.style.width = `${pct}%`;
  });

  // Start with the last surah listened to (or Al-Fatihah) cued, so the selection is visible from the start.
  const last = recentlyPlayed()[0];
  state.surah = last?.surah || 1;
  renderTitles();
  setStatus('gp_ready');
  showMiniPlayer();

  if ('mediaSession' in navigator) {
    const ms = navigator.mediaSession;
    const handlers = {
      play: togglePlayback,
      pause: () => el.audio.pause(),
      previoustrack: previousSurah,
      nexttrack: nextSurah,
    };
    for (const [action, fn] of Object.entries(handlers)) {
      try { ms.setActionHandler(action, fn); } catch { /* unsupported action */ }
    }
  }

  onLanguageChange(() => {
    populateQueueSelect();
    renderQueue();
    if (state.sleepEnd || state.sleepAtEnd) el.sleepStatus.textContent = state.sleepAtEnd ? t('player_sleep_end_on') : el.sleepStatus.textContent;
    renderReciterOptions();
    renderLoopButton();
    renderTitles();
    renderStatus();
    renderMiniState();
  });
  renderLoopButton();
}

export const _playerState = state; // for tests
