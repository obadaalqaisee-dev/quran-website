// Video tour page ("#/tour"): the narrated demo of the site, with its subtitle choice and chapter list.
// The same video also opens the home page (#homeTourVideo): browser controls, subtitles in the interface language.
// The video is streamed on demand (preload="none"); the browser's own controls and subtitle menu keep working and
// stay in step with the buttons here.

import { h } from '../core/dom.js';
import { getLang, onLanguageChange } from '../core/i18n.js';
import { onRouteChange } from '../core/router.js';
import { TOUR_CHAPTERS } from '../data/tour.js';

const el = {};
let chosen = false; // the visitor picked a subtitle language (then the interface language no longer changes it)

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** Arabic and Spanish interfaces get their own subtitles; the others read along in English. */
const defaultSubtitles = () => (['ar', 'es'].includes(getLang()) ? getLang() : 'en');

function showSubtitles(lang) {
  for (const video of [el.video, el.home]) {
    for (const track of video?.textTracks ?? []) track.mode = track.language === lang ? 'showing' : 'disabled';
  }
  renderSubtitles();
}

function renderSubtitles() {
  const on = [...el.video.textTracks].find((track) => track.mode === 'showing')?.language ?? '';
  for (const button of el.subs) button.setAttribute('aria-pressed', String(button.dataset.sub === on));
}

function markChapter() {
  const now = el.video.currentTime + 0.05;
  const current = TOUR_CHAPTERS.findLastIndex((c) => c.at <= now);
  [...el.chapters.querySelectorAll('.tour-chapter')].forEach((b, i) => {
    if (i === current && (now > 0.1 || !el.video.paused)) b.setAttribute('aria-current', 'true');
    else b.removeAttribute('aria-current');
  });
}

function playFrom(seconds) {
  const seek = () => { el.video.currentTime = seconds; };
  // Nothing is loaded before the first play: seek once the length is known (some browsers ignore an earlier seek).
  if (el.video.readyState >= 1) seek();
  else el.video.addEventListener('loadedmetadata', seek, { once: true });
  el.video.play().catch(() => {});
  el.video.scrollIntoView({ block: 'nearest' });
}

function renderChapters() {
  el.chapters.replaceChildren(...TOUR_CHAPTERS.map((c) => h('li', {}, h('button', {
    class: 'tour-chapter', type: 'button',
    on: { click: () => playFrom(c.at) },
  }, h('time', { dir: 'ltr', text: clock(c.at) }), h('span', { text: c[getLang()] })))));
  markChapter();
}

export function initTour() {
  el.video = document.getElementById('tourVideo');
  if (!el.video) return;
  el.chapters = document.getElementById('tourChapters');
  el.subs = [...document.querySelectorAll('#tourSubs [data-sub]')];
  for (const button of el.subs) button.addEventListener('click', () => { chosen = true; showSubtitles(button.dataset.sub); });
  el.video.textTracks.addEventListener('change', renderSubtitles);
  el.video.addEventListener('timeupdate', markChapter);
  el.home = document.getElementById('homeTourVideo');
  const play = document.getElementById('homeTourPlay');
  play.addEventListener('click', () => { el.home.play().catch(() => {}); el.home.focus({ preventScroll: true }); });
  el.home.addEventListener('play', () => { play.hidden = true; });
  // One voice at a time: a recitation pauses the tour, and the tour pauses a recitation (and the other player).
  const media = ['audioPlayer', 'ayahPlayer'].map((id) => document.getElementById(id)).filter(Boolean).concat(el.video, el.home);
  for (const one of media) one.addEventListener('play', () => { for (const other of media) if (other !== one && [one, other].some((m) => m === el.video || m === el.home)) other.pause(); });
  onRouteChange((r) => {
    if (r.page !== 'tour') el.video.pause();
    else if (!el.video.poster) el.video.poster = el.video.dataset.poster; // fetched only when the page is opened
    if (r.page !== 'home') el.home.pause();
  });
  onLanguageChange(() => { renderChapters(); if (!chosen) showSubtitles(defaultSubtitles()); });
  renderChapters();
  showSubtitles(defaultSubtitles());
}
