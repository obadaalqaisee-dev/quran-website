// Data of the reels page («نفحات»): likes, saved clips, comments and visitors' posts.
//
// Two places, one interface:
//  * Shared: when a backend with the community enabled is connected (core/api.js), posts, comments and likes go
//    to it. They become public after the site owner's review.
//  * This device: without it (GitHub Pages alone), everything stays in localStorage, and the visitor's videos
//    in IndexedDB. The page says so wherever something is written.
// Saved clips and items whose id starts with "local-" always stay on the device.

import { ApiError, communityRequest, communityStatus, communityUrl } from './api.js';
import { KEYS, getJSON, setJSON } from './storage.js';

const LOCAL_MAX_VIDEO_MB = 60;
const MAX_LOCAL_POSTS = 50;
const MAX_LOCAL_COMMENTS = 200; // per clip

const list = (v) => (Array.isArray(v) ? v : []);
const strings = (v) => list(v).filter((x) => typeof x === 'string');

/** Stored state, tolerant of corrupt or older data. */
export function readState(raw = getJSON(KEYS.reels, {})) {
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const comments = {};
  if (s.comments && typeof s.comments === 'object') {
    for (const [item, items] of Object.entries(s.comments)) {
      comments[item] = list(items).filter((c) => c && typeof c.id === 'string' && typeof c.text === 'string');
    }
  }
  return {
    device: /^[0-9a-f]{64}$/.test(s.device) ? s.device : null,
    likes: strings(s.likes),
    saved: strings(s.saved),
    comments,
    posts: list(s.posts).filter((p) => p && /^local-[\w-]+$/.test(p.id) && typeof p.text === 'string'),
  };
}

/** Change the stored state; false when the device refused to store it (full or blocked storage). */
function change(fn) {
  const state = readState();
  fn(state);
  return setJSON(KEYS.reels, state);
}

const newId = () => `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
const isLocal = (item) => item.startsWith('local-');
const toggle = (array, value, on) => { const rest = array.filter((x) => x !== value); return on ? [...rest, value] : rest; };

// ------------------------------------------------------------------ the visitor's videos on this device
function openVideos() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('quran-reels', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('videos');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function videos(mode, run) {
  const db = await openVideos();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('videos', mode);
      const request = run(tx.objectStore('videos'));
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

// ------------------------------------------------------------------ connection
const remote = { on: false, maxVideoMb: LOCAL_MAX_VIDEO_MB, stats: {}, posts: [], next: null };

export const isShared = () => remote.on;
export const maxVideoMb = () => (remote.on ? remote.maxVideoMb : LOCAL_MAX_VIDEO_MB);

/** The device's random token: lets it delete its own items and like once. It holds no personal data. */
function deviceToken() {
  const { device } = readState();
  if (device) return device;
  const token = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, '0')).join('');
  change((s) => { s.device = token; });
  return token;
}

const call = (path, options = {}) => communityRequest(path, {
  ...options, headers: { 'X-Device-Token': deviceToken(), ...options.headers },
});

async function fetchFeed(before = null) {
  const data = await call(`feed${before ? `?before=${before}` : ''}`);
  Object.assign(remote.stats, data.stats);
  remote.posts = before ? [...remote.posts, ...data.posts] : data.posts;
  remote.next = data.next;
}

/** Connect (once per visit to the page) and load the first posts. Never throws: without a server, it is local. */
export async function connect() {
  const status = await communityStatus();
  if (!status?.enabled) { remote.on = false; return false; }
  remote.maxVideoMb = status.max_video_mb;
  try { await fetchFeed(); remote.on = true; } catch { remote.on = false; }
  return remote.on;
}

export const hasMore = () => remote.on && remote.next !== null;
export const loadMore = () => fetchFeed(remote.next);

// ------------------------------------------------------------------ reading
/** Visitors' posts, newest first: { id, author, text, video, status, mine, at }. */
export function posts() {
  const own = readState().posts.map((p) => ({ ...p, status: 'local', mine: true }));
  return [...own, ...(remote.on ? remote.posts : [])].sort((a, b) => String(b.at).localeCompare(String(a.at)));
}

export function stats(item) {
  if (remote.on && !isLocal(item)) return remote.stats[item] ?? { likes: 0, comments: 0, liked: false };
  const s = readState();
  const liked = s.likes.includes(item);
  return { likes: liked ? 1 : 0, comments: s.comments[item]?.length ?? 0, liked };
}

export const isSaved = (item) => readState().saved.includes(item);

export async function comments(item) {
  if (remote.on && !isLocal(item)) return call(`items/${item}/comments`);
  return (readState().comments[item] ?? []).map((c) => ({ ...c, status: 'local', mine: true })).reverse();
}

/** Address of a post's video (an object URL for a video on this device; null when it is not there). */
export async function videoUrl(post) {
  if (!post.video) return null;
  if (!isLocal(post.id)) return communityUrl(post.video);
  try {
    const blob = await videos('readonly', (store) => store.get(post.id));
    return blob ? URL.createObjectURL(blob) : null;
  } catch { return null; }
}

// ------------------------------------------------------------------ writing
export class StorageFull extends Error {}
const stored = (ok) => { if (!ok) throw new StorageFull(); };

export async function setLike(item, on) {
  if (remote.on && !isLocal(item)) {
    remote.stats[item] = await call(`items/${item}/like`, { method: on ? 'PUT' : 'DELETE' });
  } else stored(change((s) => { s.likes = toggle(s.likes, item, on); }));
  return stats(item);
}

export function setSaved(item, on) {
  stored(change((s) => { s.saved = toggle(s.saved, item, on); }));
}

export async function addComment(item, author, text) {
  if (remote.on && !isLocal(item)) return call(`items/${item}/comments`, { method: 'POST', json: { author, text } });
  const comment = { id: newId(), author, text, at: new Date().toISOString() };
  stored(change((s) => { s.comments[item] = [...(s.comments[item] ?? []), comment].slice(-MAX_LOCAL_COMMENTS); }));
  return { ...comment, status: 'local', mine: true };
}

export async function deleteComment(item, comment) {
  if (comment.status !== 'local') {
    await call(`comment/${comment.id}`, { method: 'DELETE' });
    if (comment.status === 'approved' && remote.stats[item]) remote.stats[item].comments -= 1;
  } else change((s) => { s.comments[item] = (s.comments[item] ?? []).filter((c) => c.id !== comment.id); });
}

export async function publish({ author, text, file }) {
  if (remote.on) {
    const post = await call('posts', { method: 'POST', json: { author, text, with_video: !!file } });
    let done = post;
    if (file) {
      const number = post.id.replace('post-', '');
      try {
        done = await call(`posts/${number}/video`, { method: 'PUT', body: file, timeout: 15 * 60 * 1000 });
      } catch (err) {
        call(`post/${number}`, { method: 'DELETE' }).catch(() => {}); // the server also drops it after a day
        throw err;
      }
    }
    remote.posts = [done, ...remote.posts];
    return done;
  }
  const post = { id: newId(), author, text, video: !!file, at: new Date().toISOString() };
  if (file) {
    // Stored as a plain Blob: the file's name and path are not kept.
    try { await videos('readwrite', (store) => store.put(new Blob([file], { type: file.type }), post.id)); } catch { throw new StorageFull(); }
  }
  let room = true;
  const ok = change((s) => { room = s.posts.length < MAX_LOCAL_POSTS; if (room) s.posts.push(post); });
  if (!ok || !room) {
    if (file) await videos('readwrite', (store) => store.delete(post.id)).catch(() => {});
    throw new StorageFull();
  }
  return { ...post, status: 'local', mine: true };
}

export async function deletePost(post) {
  if (!isLocal(post.id)) {
    await call(`post/${post.id.replace('post-', '')}`, { method: 'DELETE' });
    remote.posts = remote.posts.filter((p) => p.id !== post.id);
    return;
  }
  change((s) => {
    s.posts = s.posts.filter((p) => p.id !== post.id);
    s.likes = toggle(s.likes, post.id, false);
    s.saved = toggle(s.saved, post.id, false);
    delete s.comments[post.id];
  });
  if (post.video) await videos('readwrite', (store) => store.delete(post.id)).catch(() => {});
}

export const report = (kind, id) => call(`${kind}/${String(id).replace('post-', '')}/report`, { method: 'POST' });

/** Translation key for an error of the functions above. */
export function errorKey(err) {
  if (err instanceof StorageFull) return 'rl_err_storage';
  if (err instanceof ApiError && err.status === 429) return 'rl_err_limit';
  return 'rl_err_send';
}

// ------------------------------------------------------------------ the owner's review ("#/reels/review")
const admin = (key, path, options = {}) => communityRequest(`review${path}`, { ...options, headers: { 'X-Admin-Token': key } });
export const reviewQueue = (key) => admin(key, '');
export const reviewVideo = async (key, id) => URL.createObjectURL(await admin(key, `/posts/${id}/video`, { as: 'blob', timeout: 5 * 60 * 1000 }));
export const reviewDecide = (key, kind, id, approve) => admin(key, `/${kind}/${id}${approve ? '/approve' : ''}`, { method: approve ? 'POST' : 'DELETE' });
