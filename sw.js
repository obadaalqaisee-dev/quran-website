/* Service worker: offline app shell + cached Quran data.
 *
 * - App shell (HTML, CSS, JS, fonts, icons, artwork and prayer diagrams): precached; served stale-while-revalidate so updates arrive on the
 *   next visit. Bump VERSION whenever these files change.
 * - Navigations: network first, falling back to the cached page when offline.
 * - Quran text / tafsir / translations (public API or our backend): stale-while-revalidate, size-capped.
 * - Audio and video are never intercepted (range requests must go straight to the media servers).
 * - Prayer times and audio look-ups are never cached here (they are time/location dependent).
 */
const VERSION = 'v8.0.0';
const SHELL = `shell-${VERSION}`;
const DATA = 'quran-data-v1';
const DATA_LIMIT = 300;

const SHELL_FILES = [
  './', 'index.html', 'manifest.json', 'assets/css/main.css', 'assets/js/analytics.js', 'assets/js/core/api.js',
  'assets/js/core/arabic.js', 'assets/js/core/dom.js', 'assets/js/core/i18n.js',
  'assets/js/core/memorization-store.js', 'assets/js/core/mic.js', 'assets/js/core/modal.js',
  'assets/js/core/mushaf.js', 'assets/js/core/quran.js', 'assets/js/core/reading-log.js',
  'assets/js/core/recitation.js', 'assets/js/core/settings.js', 'assets/js/core/speech.js',
  'assets/js/core/storage.js', 'assets/js/core/toast.js', 'assets/js/data/academy.js', 'assets/js/data/adhkar.js',
  'assets/js/data/prayer-lessons.js', 'assets/js/data/quran-index.js', 'assets/js/data/reciters.js',
  'assets/js/data/scholar-resources.js', 'assets/js/data/surahs.js', 'assets/js/data/translations-ext.js', 'assets/js/data/translations-insights.js',
  'assets/js/data/translations.js', 'assets/js/features/adhkar.js', 'assets/js/features/ayah-search.js',
  'assets/js/features/dashboard.js', 'assets/js/features/favorites.js', 'assets/js/features/islamic-search.js',
  'assets/js/features/learn.js', 'assets/js/features/memorization.js', 'assets/js/features/player.js',
  'assets/js/features/prayer.js', 'assets/js/features/profile.js', 'assets/js/features/reader.js',
  'assets/js/features/rosary.js', 'assets/js/features/settings-panel.js', 'assets/js/features/surahs.js',
  'assets/js/features/theme.js', 'assets/js/features/voice-lab.js', 'assets/js/features/wird.js',
  'assets/js/main.js', 'assets/fonts/amiri-arabic-400-normal.woff2', 'assets/fonts/amiri-arabic-700-normal.woff2',
  'assets/fonts/cairo-arabic-wght-normal.woff2', 'assets/fonts/amiri-latin-400-normal.woff2',
  'assets/fonts/amiri-latin-700-normal.woff2', 'assets/fonts/cairo-latin-wght-normal.woff2',
  'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/favicon-32.png',
  'assets/icons/maskable-512.png', 'assets/icons/apple-touch-icon.png', 'assets/img/backdrop.svg',
  'assets/img/icon.svg', 'assets/img/scenes/academy.svg', 'assets/img/scenes/adhkar.svg', 'assets/img/scenes/audio.svg', 'assets/img/scenes/islam.svg', 'assets/img/scenes/journey.svg', 'assets/img/scenes/learn-prayer.svg', 'assets/img/scenes/memorize.svg', 'assets/img/scenes/prayer.svg', 'assets/img/scenes/progress.svg', 'assets/img/scenes/quran.svg', 'assets/img/scenes/tafsir.svg', 'assets/img/pattern.svg', 'assets/img/prayer/itidal.svg', 'assets/img/prayer/jalsa.svg',
  'assets/img/prayer/qabd.svg', 'assets/img/prayer/qiyam.svg', 'assets/img/prayer/ruku.svg',
  'assets/img/prayer/sujud.svg', 'assets/img/prayer/takbir.svg', 'assets/img/prayer/tashahhud.svg',
  'assets/img/prayer/tasleem.svg', 'assets/img/prayer/tawarruk.svg', 'assets/img/wudu/niyyah.svg', 'assets/img/wudu/hands.svg',
  'assets/img/wudu/mouth.svg', 'assets/img/wudu/nose.svg', 'assets/img/wudu/face.svg', 'assets/img/wudu/arm-right.svg', 'assets/img/wudu/arm-left.svg', 'assets/img/wudu/head.svg', 'assets/img/wudu/ears.svg',
  'assets/img/wudu/foot-right.svg', 'assets/img/wudu/foot-left.svg', 'assets/img/wudu/dhikr.svg', 'assets/js/core/icons.js', 'assets/js/core/art.js', 'assets/js/data/lesson-steps.js', 'assets/js/data/lesson-i18n.js', 'assets/js/data/journey-i18n.js', 'assets/img/star8.svg',
  'assets/js/core/prayer-places.js', 'assets/vendor/tz-lookup.js', 'assets/data/zone-countries.json', 'assets/data/zone-borders.json',
  'assets/js/core/assistant.js', 'assets/js/features/assistant.js', 'assets/js/features/assistant-loader.js', 'assets/js/core/lesson-texts.js', 'assets/js/features/consent.js', 'assets/js/data/translations-privacy.js', 'assets/js/data/translations-assistant.js',
  'assets/js/core/backup.js', 'assets/js/core/challenge.js', 'assets/js/core/insights.js', 'assets/js/core/listening-log.js',
  'assets/js/core/notes.js', 'assets/js/features/backup-panel.js', 'assets/js/features/insights.js', 'assets/js/features/notes.js',
  'assets/js/core/routes.js', 'assets/js/core/router.js', 'assets/js/core/conversation.js', 'assets/js/core/journey.js', 'assets/js/core/reminders.js', 'assets/js/features/sidebar.js', 'assets/js/features/home.js', 'assets/js/features/journey.js', 'assets/js/data/assistant-kb.js', 'assets/js/data/islamic-kb.js', 'assets/js/data/journey-paths.js', 'assets/js/data/translations-platform.js',
  'assets/js/core/prayer-regions.js', 'assets/js/data/translations-prayer.js', 'assets/js/data/prayer-quiz-i18n.js',
  'assets/js/data/assistant-kb-i18n.js', 'assets/js/data/assistant-kb-es.js', 'assets/js/data/assistant-kb-fr.js',
  'assets/js/features/surah-picker.js', 'assets/js/features/global-player.js', 'assets/js/data/translations-redesign.js', 'assets/img/icons.svg',
  'assets/js/core/prayer-calc.js', 'assets/js/features/hijri-calendar.js', 'assets/js/features/ayah-card.js', 'assets/js/features/tajweed.js', 'assets/js/features/tutor.js', 'assets/js/features/tour.js', 'assets/js/data/tour.js',
  'assets/video/tour/poster.webp', 'assets/video/tour/poster-home.webp', 'assets/video/tour/ar.vtt', 'assets/video/tour/es.vtt', 'assets/video/tour/en.vtt',
  'assets/js/core/notify.js', 'assets/js/core/prayer-alerts.js', 'assets/js/data/translations-tools.js', 'assets/js/features/prayer-extras.js', 'assets/js/features/tools-menu.js', 'assets/icons/badge-96.png',
  'assets/js/core/reels-store.js', 'assets/js/data/reels.js', 'assets/js/data/translations-reels.js', 'assets/js/features/reels.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL).then((cache) => cache.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = new Set([SHELL, DATA]);
    for (const key of await caches.keys()) if (!keep.has(key)) await caches.delete(key);
    await self.clients.claim();
  })());
});

const isQuranData = (url) =>
  (url.hostname === 'api.alquran.cloud' && /^\/v1\/(surah|ayah)\//.test(url.pathname))
  || /\/api\/v1\/(surahs|ayahs|editions)(\/|$|\?)/.test(url.pathname);

async function trim(cacheName, limit) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - limit; i += 1) await cache.delete(keys[i]);
}

async function staleWhileRevalidate(request, cacheName, limit) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request).then(async (response) => {
    if (response.ok) {
      await cache.put(request, response.clone());
      if (limit) trim(cacheName, limit);
    }
    return response;
  }).catch(() => cached);
  return cached || network;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (request.destination === 'audio' || request.destination === 'video' || /\.(mp3|mp4)$/i.test(url.pathname)) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => (await caches.match(request)) || caches.match('index.html')));
    return;
  }
  if (url.origin === self.location.origin && !url.pathname.includes('/api/')) {
    event.respondWith(staleWhileRevalidate(request, SHELL));
    return;
  }
  if (isQuranData(url)) {
    event.respondWith(staleWhileRevalidate(request, DATA, DATA_LIMIT));
    return;
  }
});

// A click on a notification (or on one of its buttons) opens the page it is about, in the open tab when there is one.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const wanted = event.action || event.notification.data?.url || '#/';
  const url = /^#\/[\w/-]*$/.test(wanted) ? wanted : '#/';
  event.waitUntil((async () => {
    const [client] = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (!client) return self.clients.openWindow(`./${url}`);
    client.postMessage({ type: 'open', url });
    return client.focus();
  })());
});
