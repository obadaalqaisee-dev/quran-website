// «نفحات» ("#/reels"): short clips and visitors' posts, one per screen, moved through by swiping, the arrow
// keys or the buttons. A visitor can like, save, comment, share and post (text or a video).
//
// * Only the clip on screen plays; leaving it, the page or the tab pauses it. Nothing starts by itself when the
//   visitor prefers reduced motion, saves data, or is listening to a recitation.
// * A clip with ayahs opens them in the verified Mushaf.
// * The list ends: there is no endless scrolling, and the last screen leads back to the Quran.
// * Data and the difference between "shared" and "this device only": core/reels-store.js.
//   The owner's review is at "#/reels/review".

import { $, $$, h, prefersReducedMotion } from '../core/dom.js';
import { getLang, locale, onLanguageChange, t } from '../core/i18n.js';
import { icon } from '../core/icons.js';
import { closeDialog, openDialog } from '../core/modal.js';
import { surahName } from '../core/quran.js';
import { currentPage, navigate, onRouteChange } from '../core/router.js';
import * as store from '../core/reels-store.js';
import { KEYS, getJSON } from '../core/storage.js';
import { toast } from '../core/toast.js';
import { REEL_CATEGORIES, shuffledReels } from '../data/reels.js';

const FILTERS = ['all', ...REEL_CATEGORIES, 'community', 'saved'];
const REELS = shuffledReels(); // a new order each time the site is opened, the same during the visit
const el = {};
let readSurah = () => {};
let filter = 'all';
let current = null; // the slide on screen
let muted = false; // the visitor's choice, kept while moving between clips
let forcedMute = false; // the browser refused to start with sound: the next tap turns it on
let connected = null; // promise of the first connection
let observer = null;
let posters = null; // the clips' pictures, fetched as they come near
let strip = null; // the same for the home page's strip
let commentsItem = null;
let objectUrls = [];

const isPost = (item) => !item.cat;
const titleOf = (item) => (isPost(item) ? t('rl_post_by', { name: item.author || t('rl_visitor') }) : item.title[getLang()]);
const dateOf = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : new Intl.DateTimeFormat(locale(), { dateStyle: 'medium' }).format(d); };
const button = (name, label, onClick, className = 'icon-btn') => h('button', { class: className, type: 'button', title: label, attrs: { 'aria-label': label }, on: { click: onClick } }, icon(name));
const savedName = () => String(getJSON(KEYS.profile, {})?.name ?? '').slice(0, 40);

function items() {
  const visitors = store.posts();
  if (filter === 'community') return visitors;
  if (filter === 'saved') return [...visitors, ...REELS].filter((i) => store.isSaved(i.id));
  if (filter !== 'all') return REELS.filter((i) => i.cat === filter);
  return [...REELS, ...visitors];
}

// ------------------------------------------------------------------ playing
const recitationPlaying = () => ['audioPlayer', 'ayahPlayer'].some((id) => { const a = document.getElementById(id); return a && !a.paused; });
const mayAutoplay = () => currentPage() === 'reels' && !document.hidden && !prefersReducedMotion() && !navigator.connection?.saveData
  && !recitationPlaying() && !$('dialog[open]:not([data-page-dialog])');

function pauseAll(except = null) {
  for (const video of $$('video', el.feed)) if (video !== except) video.pause();
}

function renderSound() {
  const silent = muted || forcedMute;
  for (const b of $$('.reel-sound', el.feed)) {
    b.setAttribute('aria-pressed', String(!silent));
    b.querySelector('use').setAttribute('href', `assets/img/icons.svg#${silent ? 'mute' : 'volume'}`);
  }
  for (const hint of $$('.reel-hint', el.feed)) hint.hidden = !forcedMute;
}

function setSound(on) {
  muted = !on;
  forcedMute = false;
  for (const video of $$('video', el.feed)) video.muted = muted;
  if (on) for (const id of ['audioPlayer', 'ayahPlayer']) document.getElementById(id)?.pause();
  renderSound();
}

async function play(video, { byVisitor = false } = {}) {
  pauseAll(video);
  if (byVisitor) for (const id of ['audioPlayer', 'ayahPlayer']) document.getElementById(id)?.pause();
  video.muted = muted || forcedMute;
  try { await video.play(); } catch (err) {
    if (err.name !== 'NotAllowedError' || video.muted) return; // no source, or paused meanwhile
    forcedMute = true;
    video.muted = true;
    renderSound();
    video.play().catch(() => {});
  }
}

function activate(slide) {
  current = slide;
  const video = $('video', slide);
  pauseAll(video);
  const following = slide.nextElementSibling && $('video', slide.nextElementSibling);
  if (following && !navigator.connection?.saveData) following.preload = 'metadata';
  if (video && mayAutoplay()) play(video);
  const all = $$('.reel', el.feed);
  el.prev.disabled = all.indexOf(slide) <= 0;
  el.next.disabled = all.indexOf(slide) >= all.length - 1;
  if (slide.classList.contains('reel--end') && store.hasMore() && ['all', 'community'].includes(filter)) more();
}

async function more() {
  const lastId = $$('.reel[data-id]', el.feed).at(-1)?.dataset.id;
  try { await store.loadMore(); } catch { return; }
  render({ keep: lastId });
}

function goTo(slide, { smooth = true } = {}) {
  if (!slide) return;
  el.feed.scrollTo({ top: slide.offsetTop, behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto' });
}
const step = (by) => goTo(by > 0 ? current?.nextElementSibling : current?.previousElementSibling);

// ------------------------------------------------------------------ one slide
const clock = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');

function buildVideo(item, frame) {
  const title = titleOf(item);
  const video = h('video', { class: 'reel-video', playsInline: true, loop: true, preload: 'none', muted: muted || forcedMute, attrs: { 'aria-label': title, playsinline: true } });
  if (item.poster) {
    video.dataset.poster = item.poster; // fetched when the slide comes near (render)
    frame.append(h('img', { class: 'reel-backdrop', src: item.poster, alt: '', loading: 'lazy', decoding: 'async' }));
  }
  const status = h('p', { class: 'reel-status', attrs: { role: 'status' } });
  if (item.status === 'pending') status.textContent = t('rl_badge_pending'); // the server shows a video only once approved
  else if (isPost(item)) {
    store.videoUrl(item).then((url) => {
      if (!url) { status.textContent = t('rl_no_video'); return; }
      if (url.startsWith('blob:')) objectUrls.push(url);
      video.preload = 'metadata'; // shows its first frame: visitors' videos have no poster
      video.src = url;
      if (current?.contains(video) && mayAutoplay()) play(video);
    });
  } else video.src = item.video;
  video.addEventListener('error', () => { if (video.src) status.textContent = t('rl_video_error'); });

  const tap = h('button', { class: 'reel-tap', type: 'button' }, icon('play', 'ico reel-tap-icon'));
  const seek = h('input', { class: 'reel-seek', type: 'range', min: '0', max: '1000', value: '0', dir: 'ltr', attrs: { 'aria-label': t('rl_seek') } });
  const label = () => {
    tap.setAttribute('aria-label', t(video.paused ? 'rl_play' : 'rl_pause', { title }));
    frame.classList.toggle('is-paused', video.paused);
  };
  tap.addEventListener('click', () => {
    if (forcedMute && !video.paused) setSound(true);
    else if (video.paused) { if (forcedMute) setSound(true); play(video, { byVisitor: true }); } else video.pause();
  });
  tap.addEventListener('dblclick', () => like(item, true)); // its two clicks cancel out
  for (const type of ['play', 'pause']) video.addEventListener(type, label);
  video.addEventListener('timeupdate', () => {
    const part = video.duration ? video.currentTime / video.duration : 0;
    seek.value = String(Math.round(part * 1000));
    seek.style.setProperty('--pct', `${part * 100}%`);
    seek.setAttribute('aria-valuetext', `${clock(video.currentTime)} / ${clock(video.duration)}`);
  });
  seek.addEventListener('input', () => { if (video.duration) video.currentTime = (Number(seek.value) / 1000) * video.duration; });
  label();
  frame.append(video, tap, h('button', { class: 'reel-hint', type: 'button', hidden: !forcedMute, on: { click: () => setSound(true) } }, icon('mute'), t('rl_sound_tap')), status);
  return seek;
}

function railButton(name, label, onClick, { count = null, pressed = null, className = '' } = {}) {
  return h('button', { class: `reel-act ${className}`, type: 'button', attrs: { 'aria-pressed': pressed === null ? null : String(pressed) }, on: { click: onClick } },
    icon(name), h('span', { class: 'reel-act-label', text: label }), count === null ? null : h('span', { class: 'reel-count', text: String(count) }));
}

/** The surah's name without vowel marks, which the interface font draws badly. */
const plainName = (n) => surahName(n).normalize('NFC').replace(/[\u064b-\u065f\u0670\u06d6-\u06ed]/g, '').replace(/ٱ/g, 'ا');

function buildSlide(item) {
  const video = isPost(item) ? item.video : true;
  const frame = h('div', { class: 'reel-frame' });
  const seek = video ? buildVideo(item, frame) : null;
  const titleId = `${item.id}-title`;
  const badge = { local: 'rl_badge_local', pending: 'rl_badge_pending' }[item.status];
  const info = h('div', { class: 'reel-info' },
    h('p', { class: 'reel-tags' },
      h('span', { class: 'reel-tag', text: isPost(item) ? dateOf(item.at) : t(`rl_cat_${item.cat}`) }),
      badge && h('span', { class: 'reel-tag reel-tag--note', text: t(badge) })),
    h('h3', { class: 'reel-title', id: titleId, dir: 'auto', text: titleOf(item) }));
  const text = isPost(item) ? item.text : item.desc[getLang()];
  if (text && video) {
    const more = h('button', { class: 'reel-desc', type: 'button', dir: 'auto', text, attrs: { 'aria-expanded': 'false' } });
    more.addEventListener('click', () => more.setAttribute('aria-expanded', String(more.getAttribute('aria-expanded') !== 'true')));
    info.append(more);
  } else if (text) frame.append(h('div', { class: 'reel-text', tabIndex: 0, attrs: { role: 'group', 'aria-labelledby': titleId } }, h('p', { dir: 'auto', text })));
  if (item.quran) {
    const [surah, from, to] = item.quran;
    const ref = `${plainName(surah)} ${from === to ? from : `${from}–${to}`}`;
    info.append(h('button', { class: 'reel-quran', type: 'button', on: { click: () => readSurah(surah, from - 1, { play: false }) } }, icon('book'), t('rl_open_quran', { ref })));
  }
  if (seek) info.append(seek);

  const s = store.stats(item.id);
  const waiting = item.status === 'pending'; // not public yet: nothing to like, comment on or share
  const rail = h('div', { class: 'reel-rail' },
    !waiting && railButton(s.liked ? 'heart-fill' : 'heart', t('rl_like'), () => like(item), { count: s.likes, pressed: s.liked, className: 'reel-like' }),
    !waiting && railButton('chat', t('rl_comments'), () => openComments(item), { count: s.comments, className: 'reel-comments' }),
    !waiting && railButton(store.isSaved(item.id) ? 'bookmark-fill' : 'bookmark', t('rl_save'), () => save(item), { pressed: store.isSaved(item.id), className: 'reel-save' }),
    !waiting && item.status !== 'local' && railButton('share', t('rl_share'), () => share(item)),
    video && railButton(muted || forcedMute ? 'mute' : 'volume', t('rl_sound'), () => setSound(muted || forcedMute), { pressed: !(muted || forcedMute), className: 'reel-sound' }),
    item.mine && railButton('trash', t('rl_delete'), () => removePost(item)),
    isPost(item) && !item.mine && railButton('flag', t('rl_report'), () => sendReport('post', item.id)));
  frame.append(info, rail);
  return h('article', { class: `reel${item.wide ? ' reel--wide' : ''}${video ? '' : ' reel--text'}`, tabIndex: -1, dataset: { id: item.id }, attrs: { 'aria-labelledby': titleId } }, frame);
}

function endSlide(count) {
  const empty = !count && ['saved', 'community'].includes(filter);
  return h('article', { class: 'reel reel--end', tabIndex: -1, attrs: { 'aria-labelledby': 'reelsEndTitle' } }, h('div', { class: 'reel-frame' }, h('div', { class: 'reel-end' },
    icon('star8', 'ico reel-end-icon'),
    h('h3', { id: 'reelsEndTitle', text: empty ? t(`rl_cat_${filter}`) : t('rl_end_title') }),
    h('p', { text: empty ? t(`rl_empty_${filter}`) : t('rl_end_text') }),
    h('a', { class: 'btn btn-primary', href: '#/read', text: t('rl_end_read') }),
    count ? h('button', { class: 'btn btn-ghost', type: 'button', text: t('rl_end_again'), on: { click: () => goTo($('.reel', el.feed)) } }) : null)));
}

/** Rebuild the slides; `keep` is the id of the clip that stays on screen. */
function render({ keep = current?.dataset.id } = {}) {
  observer?.disconnect();
  posters?.disconnect();
  pauseAll();
  objectUrls.forEach((url) => URL.revokeObjectURL(url));
  objectUrls = [];
  const shown = items();
  el.feed.replaceChildren(...shown.map(buildSlide), endSlide(shown.length));
  for (const chip of $$('button', el.filters)) chip.setAttribute('aria-pressed', String(chip.dataset.filter === filter));
  current = (keep && $(`.reel[data-id="${CSS.escape(keep)}"]`, el.feed)) || $('.reel', el.feed);
  goTo(current, { smooth: false });
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) activate(entry.target);
      else $('video', entry.target)?.pause();
    }
  }, { root: el.feed, threshold: 0.6 });
  posters = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.poster = target.dataset.poster;
      posters.unobserve(target);
    }
  }, { root: el.feed, rootMargin: '120% 0px' });
  for (const slide of $$('.reel', el.feed)) observer.observe(slide);
  for (const video of $$('video[data-poster]', el.feed)) posters.observe(video);
}

function refresh(item) {
  const slide = $(`.reel[data-id="${CSS.escape(item.id)}"]`, el.feed);
  if (!slide) return;
  const s = store.stats(item.id);
  const set = (selector, name, pressed, count) => {
    const b = $(selector, slide);
    if (!b) return;
    if (name) b.querySelector('use').setAttribute('href', `assets/img/icons.svg#${name}`);
    if (pressed !== null) b.setAttribute('aria-pressed', String(pressed));
    if (count !== null) $('.reel-count', b).textContent = String(count);
  };
  const saved = store.isSaved(item.id);
  set('.reel-like', s.liked ? 'heart-fill' : 'heart', s.liked, s.likes);
  set('.reel-comments', null, null, s.comments);
  set('.reel-save', saved ? 'bookmark-fill' : 'bookmark', saved, null);
}

// ------------------------------------------------------------------ actions
async function attempt(work) {
  try { await work(); return true; } catch (err) { toast(t(store.errorKey(err))); return false; }
}

async function like(item, on = !store.stats(item.id).liked) {
  if (item.status === 'pending' || on === store.stats(item.id).liked) return;
  await attempt(() => store.setLike(item.id, on));
  refresh(item);
}

async function save(item) {
  await attempt(() => store.setSaved(item.id, !store.isSaved(item.id)));
  refresh(item);
}

async function share(item) {
  const url = new URL(`#/reels/${item.id}`, location.href.split('#')[0]).href;
  if (navigator.share) {
    try { await navigator.share({ title: titleOf(item), url }); return; } catch (err) { if (err.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); toast(t('rl_link_copied')); } catch { window.prompt(t('rl_share'), url); }
}

async function removePost(item) {
  if (!window.confirm(t('rl_delete_confirm'))) return;
  const next = $(`.reel[data-id="${CSS.escape(item.id)}"]`, el.feed)?.nextElementSibling?.dataset.id;
  if (await attempt(() => store.deletePost(item))) { render({ keep: next }); toast(t('rl_deleted')); }
}

async function sendReport(kind, id) {
  if (await attempt(() => store.report(kind, id))) toast(t('rl_reported'));
}

// ------------------------------------------------------------------ comments
function commentRow(item, c) {
  const badge = { local: 'rl_badge_local', pending: 'rl_badge_pending' }[c.status];
  return h('li', { class: 'comment' },
    h('p', { class: 'comment-head' },
      h('strong', { dir: 'auto', text: c.author || t('rl_visitor') }), h('span', { class: 'muted small', text: dateOf(c.at) }),
      badge && h('span', { class: 'comment-badge small', text: t(badge) }),
      c.mine
        ? button('trash', t('rl_delete'), async () => {
          if (window.confirm(t('rl_delete_confirm')) && await attempt(() => store.deleteComment(item.id, c))) renderComments();
        })
        : button('flag', t('rl_report'), () => sendReport('comment', c.id))),
    h('p', { class: 'comment-text', dir: 'auto', text: c.text }));
}

async function renderComments() {
  const item = commentsItem;
  let rows;
  try { rows = await store.comments(item.id); } catch (err) {
    if (item === commentsItem) el.commentList.replaceChildren(h('li', { class: 'muted', text: t(store.errorKey(err)) }));
    return;
  }
  if (item !== commentsItem) return; // another clip was opened meanwhile
  el.commentList.replaceChildren(...(rows.length ? rows.map((c) => commentRow(item, c)) : [h('li', { class: 'muted', text: t('rl_comments_empty') })]));
  refresh(item);
}

const note = () => t(store.isShared() ? 'rl_review_note' : 'rl_local_note');

function openComments(item) {
  commentsItem = item;
  el.commentsTitle.textContent = t('rl_comments_of', { title: titleOf(item) });
  el.commentNote.textContent = item.status === 'local' ? t('rl_local_note') : note();
  el.commentList.replaceChildren();
  if (!el.commentName.value) el.commentName.value = savedName();
  openDialog('reelCommentsModal');
  renderComments();
}

async function submitComment(event) {
  event.preventDefault();
  const text = el.commentText.value.trim();
  if (!text || el.commentSend.disabled) return;
  el.commentSend.disabled = true;
  let added = null;
  await attempt(async () => { added = await store.addComment(commentsItem.id, el.commentName.value.trim(), text); });
  el.commentSend.disabled = false;
  if (!added) return; // the text stays, to try again
  el.commentText.value = '';
  toast(t(added.status === 'local' ? 'rl_saved_local' : 'rl_sent_review'));
  renderComments();
}

// ------------------------------------------------------------------ new post
let previewUrl = null;
function showPreview(file) {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = file ? URL.createObjectURL(file) : null;
  el.preview.hidden = !file;
  el.removeVideo.hidden = !file;
  if (file) el.preview.src = previewUrl;
  else { el.preview.removeAttribute('src'); el.preview.load(); el.postVideo.value = ''; }
}

function videoProblem(file) {
  if (!['video/mp4', 'video/webm'].includes(file.type)) return t('rl_compose_bad_type');
  return file.size > store.maxVideoMb() * 1024 * 1024 ? t('rl_compose_too_big', { mb: store.maxVideoMb() }) : '';
}

async function openCompose() {
  pauseAll();
  await connected;
  el.postNote.textContent = note();
  el.postVideoLabel.textContent = t('rl_compose_video', { mb: store.maxVideoMb() });
  el.postError.textContent = '';
  if (!el.postName.value) el.postName.value = savedName();
  openDialog('reelPostModal');
}

async function submitPost(event) {
  event.preventDefault();
  if (el.postSend.disabled) return;
  const text = el.postText.value.trim();
  const file = el.postVideo.files[0] ?? null;
  el.postError.textContent = (!text && !file && t('rl_compose_empty')) || (file && videoProblem(file)) || '';
  if (el.postError.textContent) return;
  el.postSend.disabled = true;
  el.postSend.textContent = t('rl_compose_sending');
  try {
    const post = await store.publish({ author: el.postName.value.trim(), text, file });
    el.postText.value = '';
    el.postAgree.checked = false;
    showPreview(null);
    closeDialog('reelPostModal');
    filter = 'community';
    render({ keep: post.id });
    toast(t(post.status === 'local' ? 'rl_saved_local' : 'rl_sent_review'));
  } catch (err) {
    el.postError.textContent = t(store.errorKey(err));
  } finally {
    el.postSend.disabled = false;
    el.postSend.textContent = t('rl_compose_send');
  }
}

// ------------------------------------------------------------------ the owner's review
async function openReview() {
  await connected;
  if (currentPage() !== 'reels') return;
  el.reviewForm.hidden = !store.isShared();
  el.reviewStatus.textContent = store.isShared() ? '' : t('rl_review_off');
  el.reviewList.replaceChildren();
  openDialog('reelReviewModal');
}

async function loadReview() {
  const key = el.reviewKey.value.trim(); // kept in the field only: never stored
  el.reviewStatus.textContent = '';
  let queue;
  try { queue = await store.reviewQueue(key); } catch (err) {
    el.reviewList.replaceChildren();
    el.reviewStatus.textContent = t(err.status === 401 ? 'rl_review_bad_key' : store.errorKey(err));
    return;
  }
  const row = (kind, id, entry) => {
    const li = h('li', { class: 'comment' },
      h('p', { class: 'comment-head' }, h('strong', { dir: 'auto', text: entry.author || t('rl_visitor') }), h('span', { class: 'muted small', text: `${dateOf(entry.at)}${kind === 'comment' ? ` · ${entry.item}` : ''}` })),
      h('p', { class: 'comment-text', dir: 'auto', text: entry.text }));
    if (kind === 'post' && entry.video) {
      li.append(h('button', { class: 'btn btn-soft btn-small', type: 'button', text: t('rl_review_watch'), on: { click: async (event) => {
        const b = event.currentTarget;
        b.disabled = true;
        const ok = await attempt(async () => { b.replaceWith(h('video', { class: 'review-video', controls: true, src: await store.reviewVideo(key, id) })); });
        if (!ok) b.disabled = false;
      } } }));
    }
    const decide = (approve) => async () => {
      if (!approve && !window.confirm(t('rl_delete_confirm'))) return;
      if (await attempt(() => store.reviewDecide(key, kind, id, approve))) { li.remove(); if (!el.reviewList.children.length) el.reviewStatus.textContent = t('rl_review_empty'); }
    };
    li.append(h('p', { class: 'review-actions' },
      h('button', { class: 'btn btn-primary btn-small', type: 'button', text: t('rl_review_approve'), on: { click: decide(true) } }),
      h('button', { class: 'btn btn-soft btn-small', type: 'button', text: t('rl_review_reject'), on: { click: decide(false) } })));
    return li;
  };
  const rows = [...queue.posts.map((p) => row('post', p.id.replace('post-', ''), p)), ...queue.comments.map((c) => row('comment', c.id, c))];
  el.reviewList.replaceChildren(...rows);
  if (!rows.length) el.reviewStatus.textContent = t('rl_review_empty');
}

// ------------------------------------------------------------------ home strip, filters, start
function renderHome() {
  strip?.disconnect();
  el.home?.replaceChildren(...REELS.map((r) => h('li', {}, h('a', { class: 'home-reel', href: `#/reels/${r.id}` },
    h('img', { dataset: { src: r.poster }, alt: '', loading: 'lazy', decoding: 'async', width: 180, height: 240 }),
    h('span', { class: 'home-reel-title', text: r.title[getLang()] })))));
  if (!el.home) return;
  // Only the pictures in view (and the next ones) are fetched; «lazy» alone also fetches the far end of the strip.
  strip = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.src = target.dataset.src;
      strip.unobserve(target);
    }
  }, { root: el.home, rootMargin: '0px 320px' });
  for (const img of $$('img', el.home)) strip.observe(img);
}

function renderFilters() {
  el.filters.replaceChildren(...FILTERS.map((f) => h('button', {
    class: 'chip-btn', type: 'button', text: t(f === 'all' ? 'rl_all' : `rl_cat_${f}`), dataset: { filter: f }, attrs: { 'aria-pressed': String(f === filter) },
    on: { click: () => { filter = f; render({ keep: null }); } },
  })));
}

function onKey(event) {
  if (event.target.matches('input, textarea') || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.target.closest('.reel-text') && event.target.scrollHeight > event.target.clientHeight) return; // scrolls a long post
  const act = {
    ArrowDown: () => step(1), PageDown: () => step(1), ArrowUp: () => step(-1), PageUp: () => step(-1),
    Home: () => goTo($('.reel', el.feed)), End: () => goTo($$('.reel', el.feed).at(-1)),
  }[event.key];
  if (act) { event.preventDefault(); act(); }
}

/** "#/reels", "#/reels/<clip or post id>", "#/reels/review". */
export async function showReels(param) {
  connected ??= store.connect().then((shared) => { if (shared) render(); });
  if (param === 'review') { openReview(); return; }
  if (!param) { if (current) activate(current); return; }
  const show = () => {
    if (!store.posts().concat(REELS).some((i) => i.id === param)) return false;
    if (!items().some((i) => i.id === param)) filter = 'all';
    render({ keep: param });
    return true;
  };
  if (!show()) { await connected; if (currentPage() === 'reels') show(); } // a shared post: known once connected
}

export function initReels(options) {
  readSurah = options.readSurah;
  const ids = {
    feed: 'reelsFeed', filters: 'reelsFilters', prev: 'reelsPrev', next: 'reelsNext', home: 'homeReels',
    commentsTitle: 'reelCommentsTitle', commentList: 'reelCommentList', commentName: 'reelCommentName', commentText: 'reelCommentText', commentSend: 'reelCommentSend', commentNote: 'reelCommentNote',
    postName: 'reelPostName', postText: 'reelPostText', postVideo: 'reelPostVideo', postVideoLabel: 'reelPostVideoLabel', postAgree: 'reelPostAgree', postSend: 'reelPostSend', postError: 'reelPostError', postNote: 'reelPostNote', preview: 'reelPostPreview', removeVideo: 'reelPostRemove',
    reviewForm: 'reelReviewForm', reviewKey: 'reelReviewKey', reviewStatus: 'reelReviewStatus', reviewList: 'reelReviewList',
  };
  for (const [name, id] of Object.entries(ids)) el[name] = document.getElementById(id);
  el.prev.addEventListener('click', () => step(-1));
  el.next.addEventListener('click', () => step(1));
  el.feed.addEventListener('keydown', onKey);
  document.getElementById('reelsNew').addEventListener('click', openCompose);
  document.getElementById('reelCommentForm').addEventListener('submit', submitComment);
  document.getElementById('reelPostForm').addEventListener('submit', submitPost);
  el.reviewForm.addEventListener('submit', (event) => { event.preventDefault(); loadReview(); });
  el.removeVideo.addEventListener('click', () => showPreview(null));
  el.postVideo.addEventListener('change', () => {
    const file = el.postVideo.files[0];
    const problem = file ? videoProblem(file) : '';
    showPreview(problem ? null : file);
    el.postError.textContent = problem;
  });
  document.getElementById('reelPostModal').addEventListener('close', () => el.preview.pause());
  document.getElementById('reelReviewModal').addEventListener('close', () => {
    el.reviewKey.value = '';
    for (const video of $$('video', el.reviewList)) URL.revokeObjectURL(video.src);
    el.reviewList.replaceChildren();
    if (currentPage() === 'reels') navigate('reels');
  });
  // One voice at a time: a recitation pauses the clips (play() above does the opposite).
  for (const id of ['audioPlayer', 'ayahPlayer']) document.getElementById(id)?.addEventListener('play', () => pauseAll());
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseAll(); });
  onRouteChange((r) => { if (r.page !== 'reels') pauseAll(); });
  onLanguageChange(() => { renderFilters(); renderHome(); render(); });
  renderFilters();
  renderHome();
  render();
}
