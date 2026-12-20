# New features — audit and implementation (2026-12-20)

## 1. Initial audit (source code, not README)

Base: `main` at `d836574`. Each requested feature was checked in `assets/js`, `index.html` and `backend/`.

| Feature | Before | Decision |
|---|---|---|
| Tajweed Mushaf | **Missing** (no tajweed data or rendering; `academy.js` has text-only tajweed fundamentals) | **Deferred** — see §3 |
| Qibla finder | **Missing** | **Implemented** |
| Hijri calendar & occasions | **Partial**: today's Hijri date only (Aladhan / `Intl` Umm al-Qura) | **Implemented** (extended) |
| Ayah sharing cards | **Missing** | **Implemented** |
| Group Quran challenges | **Missing** (no accounts, no group storage; backend is read-only data + proxies) | **Deferred** — see §3 |
| Interactive Quran tutor | **Partial**: academy courses, prayer lessons, Journey paths, memorisation lab exist; no letters/harakat stages | **Deferred** — see §3 |

Features listed as existing (memorisation, plans, revision, khatma, search, Media Session, listening statistics,
assistant, Journey, academy, notes, reading progress) were confirmed present and were not duplicated.

## 2. Implemented

### Qibla finder — `assets/js/features/qibla.js`, `core/prayer-calc.js` (`qiblaBearing`, `distanceToKaaba`)
* Initial great-circle bearing to the Kaaba (21.422487 N, 39.826206 E), haversine distance.
* Position requested **only** when "Find my location" is pressed; otherwise the place chosen for the prayer times
  (city or coordinates) is used. Nothing is sent anywhere.
* Compass via `DeviceOrientationEvent` (`webkitCompassHeading` on iOS, absolute `alpha` elsewhere; iOS permission
  requested on tap). Without a sensor or permission, a clear message and the bearing from true north to use with a
  physical compass/map. A calibration/magnetic-interference note is always shown.
* Integrated in **Prayer & time** (`#qiblaSection`), follows the prayer page's location choice.
* Tests: unit (bearings New York 58.5°, London 119.0°, Jakarta 295°, Amman 160–161.5°, distance), e2e (on-demand
  position, bearing, no-compass fallback).

### Hijri calendar — `assets/js/features/hijri-calendar.js`
* Month grid with Hijri and Gregorian days, today highlighted (`aria-current="date"`), previous/next/today.
* Conventions from the browser's calendar data: Umm al-Qura, tabular (civil), tabular (astronomical epoch), plus a
  −2…+2 day moon-sighting adjustment (new key `hijriPrefs`).
* Occasions defined only by Hijri date: Islamic New Year, Ashura, Mawlid (marked as differing in date and in
  scholarly views on its observance), start of Ramadan, last ten nights, Eid al-Fitr, first ten days of Dhu
  al-Hijjah, Arafah, Eid al-Adha, Tashreeq, White Days (13–15, except 13 Dhu al-Hijjah). Short explanations; the
  only references cited are Sahih Muslim 1162 (fasting Arafah and Ashura).
* Optional reminders (new key `hijriReminders`): the day before and the day itself, once a day, while the site is
  open (toast, and a notification if already permitted).
* A permanent disclaimer: dates are calculated, not announced; follow the local authority.
* Tests: unit (known conversions, adjustment, conventions differ, 29/30-day months, occasion rules, reminders),
  e2e (navigation, today, occasions, reminder saved, disclaimer).

### Ayah sharing cards — `assets/js/features/ayah-card.js`
* "Share card" in the existing ayah details panel. Options: background (emerald, ivory, night, sand), size (1080²,
  1080×1920, 1200×675), alignment, typeface (Amiri regular/bold), surah name and ayah number, optional translation.
* Text integrity: the exact text the reader shows (verified dataset); lines are broken between whole words only,
  never inside a word; the browser shapes the Arabic. The translation is drawn smaller in Cairo, labelled with its
  edition. No tafsir or claims added.
* PNG made locally (`canvas.toBlob`), downloaded, or shared with the Web Share API (files) when supported; otherwise
  downloaded with a message.
* Tests: unit (wrapping preserves every character of every 7th ayah at three widths), e2e (exact text, canvas
  drawn, story size, download file name).

## 3. Deferred, and why

* **Tajweed Mushaf.** The requirement is to use a documented, verified annotation dataset aligned with the site's
  Uthmani text and never to infer rules by string matching. No such dataset is in the repository, and the sources
  that publish one (e.g. the tajweed edition of api.alquran.cloud) were not reachable from this environment, so
  their alignment with the verified text could not be checked. Rather than fabricate annotations, the feature was
  not built. Next step: obtain an annotated text with a licence, verify that stripping its markup reproduces the
  dataset byte for byte (`backend/scripts/build_datasets.py` style), then render it as a separate layer.
* **Group Quran challenges.** Needs new persistent entities, invitations and ownership in the optional backend,
  and a deployed backend to be meaningful; it is a separate, security-sensitive piece of work (token design, rate
  limits, data isolation tests) that did not fit this pass. The site makes no claim that groups exist.
* **Interactive Quran tutor.** Stages 1–3 (letters, harakat, joining) need new teaching content and audio that does
  not exist in the repository; inventing it was out of scope. Existing tools (academy tajweed fundamentals,
  memorisation lab, per-ayah audio, Journey paths) remain the learning route.

## 4. Storage, privacy, offline

New keys (all registered in `core/storage.js`, so included in backup/restore; `playerVolume` restored as a plain
string, the others validated as JSON): `playerVolume`, `prayerLocation`, `hijriPrefs`, `hijriReminders`. No
existing key or format changed. Everything is local; the Qibla and the cards make no network request. All new
modules and `icons.svg` are precached (service worker `v5.0.0`), so the Qibla (with a saved city), the calendar and
the cards work offline. CSP unchanged.

## 5. Files

New: `assets/js/core/prayer-calc.js`, `assets/js/features/{surah-picker,global-player,qibla,hijri-calendar,ayah-card}.js`,
`assets/js/data/translations-redesign.js`, `assets/img/icons.svg`, `tests/e2e/redesign.test.mjs`,
`tests/unit/{prayer-calc,hijri,ayah-card}.test.mjs`, `backend/tests/test_redesign_fixes.py`, this document,
`docs/prayer_times_accuracy_audit.md`, `docs/ui_redesign.md`.
Modified: `index.html`, `assets/css/main.css`, `assets/js/main.js`, `assets/js/core/{api,storage,backup,prayer-regions}.js`,
`assets/js/features/{player,prayer,reader}.js`, `assets/js/data/translations.js`, `sw.js`, `manifest.json`,
`about.html` (theme colour), `assets/img/backdrop.svg`, `backend/app/{services/upstream.py,services/prayer.py,core/cache.py,api/v1/services.py}`,
two existing e2e expectations (coordinate rounding, manifest colour).

No new dependency. No database change.
