// One way to show a system notification for every feature (prayers, daily reminders, Hijri occasions).
//
// Through the service worker when there is one (required on Android): the notification then has buttons, and a click opens
// the right page (`url`, a route such as "#/prayer") even when the site has been closed since. Never asks for permission.

import { locale } from './i18n.js';

export const notificationsSupported = () => 'Notification' in window;
export const notificationsGranted = () => notificationsSupported() && Notification.permission === 'granted';

/** @returns {Promise<boolean>} whether the notification was handed to the system. */
export async function notify(title, { body, tag, url = '#/', actions = [], urgent = false, at = Date.now() }) {
  if (!notificationsGranted()) return false;
  const options = {
    body, tag, icon: 'assets/icons/icon-192.png', badge: 'assets/icons/badge-96.png', lang: locale(), dir: 'auto', timestamp: at, data: { url },
  };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) {
      await reg.showNotification(title, {
        ...options, renotify: urgent, requireInteraction: urgent, vibrate: urgent ? [180, 90, 180, 90, 320] : [140],
        actions: actions.slice(0, 2).map((a) => ({ action: a.url, title: a.title })),
      });
      return true;
    }
  } catch { /* fall back to the page API */ }
  try {
    const n = new Notification(title, options);
    n.onclick = () => { window.focus(); location.hash = url; n.close?.(); };
    return true;
  } catch { return false; }
}

let audio = null;
/** Three soft bell tones made in the browser (no recording). Silent when the browser does not allow sound yet. */
export function chime() {
  try {
    audio ??= new AudioContext();
    audio.resume?.();
    [[523.25, 0], [659.25, 0.28], [783.99, 0.56]].forEach(([frequency, delay]) => {
      const start = audio.currentTime + delay;
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      tone.type = 'sine';
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.5);
      tone.connect(gain).connect(audio.destination);
      tone.start(start);
      tone.stop(start + 1.6);
    });
  } catch { /* no sound */ }
}
