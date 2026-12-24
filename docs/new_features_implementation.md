# New features — audit and implementation (2026-12-20)

> **Removed on 2026-12-24 at the owner's request:** the Qibla finder and its compass (phone compasses were not accurate enough). The parts below that describe it are historical.

## 1. Initial audit (source code, not README)

Base: `main` at `d836574`. Each requested feature was checked in `assets/js`, `index.html` and `backend/`.

| Feature | Before | Decision |
|---|---|---|
| Tajweed Mushaf | **Missing** (no tajweed data or rendering; `academy.js` has text-only tajweed fundamentals) | **Implemented** on 2026-12-20 (second pass) — §6 |
| Qibla finder | **Missing** | **Implemented** |
| Hijri calendar & occasions | **Partial**: today's Hijri date only (Aladhan / `Intl` Umm al-Qura) | **Implemented** (extended) |
| Ayah sharing cards | **Missing** | **Implemented** |
| Group Quran challenges | **Missing** (no accounts, no group storage; backend is read-only data + proxies) | **Deferred** — see §3 |
| Interactive Quran tutor | **Partial**: the Journey's reading path has letter and harakat reference grids and one quiz; academy tajweed lessons, memorisation lab, per-ayah audio exist | **Implemented** (second pass), built on those parts — §7 |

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

* ~~Tajweed Mushaf~~ and ~~the Quran tutor~~: built in the second pass once the sources became reachable (§6, §7).
* **Group Quran challenges.** Needs new persistent entities, invitations and ownership in the optional backend,
  and a deployed backend to be meaningful; it is a separate, security-sensitive piece of work (token design, rate
  limits, data isolation tests) that did not fit this pass. The site makes no claim that groups exist.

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

## 6. Tajweed Mushaf (second pass, 2026-12-20)

**Sources evaluated**

| Source | Licence | Result of the check against the verified text | Decision |
|---|---|---|---|
| `cpfair/quran-tajweed` (GitHub): per-rule code-point ranges for 6,236 ayahs, generated by documented decision trees | CC BY 4.0 | Ranges refer to a 2017 Tanzil file whose encoding differs from today's. Checked against the site's text: from surah 2 on, thousands of spans miss the letter their rule needs (e.g. 6,164 of 13,252 hamzat al-wasl spans hold no `ٱ`). | **Rejected**: it would colour the wrong letters. |
| api.alquran.cloud edition `quran-tajweed` (Hafs): rule markup inside the text (`[q[د]`) | Published by alquran.cloud, the API the site already uses for its Quran text; no separate licence statement found | Its text is not the verified one (tatweel before dagger alif, missing small signs such as ۭ, no Basmala in ayah 1), so it is **never displayed**. | **Used for the rules only**, transferred onto the verified text (below). |

**Transfer and checks** (`scripts/build_tajweed.py`): each rule span is mapped onto the verified text by character
alignment and kept only if (1) its base letters (without marks/tatweel) are identical in both texts and (2) it
contains a letter its rule needs. 57,046 of 59,844 spans kept (95.3 %); 2,798 dropped (left uncoloured).
`assets/data/tajweed/report.json` records counts per rule and the SHA-256 of the verified dataset the layer was built
from (a unit test fails if the dataset ever changes without rebuilding).

**Display** (`features/tajweed.js`): a reader toggle (new key `tajweedMode`); the verse text is wrapped in
`.ayah-text` and, when on, split into coloured runs — widened to whole letters so a mark is never separated from its
letter; stand-alone pause signs are never coloured. Legend of 17 rules (ghunnah, ikhfa, ikhfa shafawi, iqlab, idgham
with/without ghunnah, idgham shafawi, mutajanisayn, mutaqaribayn, four madd types, qalqalah, hamzat al-wasl, lam
shamsiyyah, silent letters) with explanations in four languages; selecting a rule highlights only it (colour +
underline) and shows an example word taken from the open surah. **Izhar is not coloured** (the source marks rules
that change pronunciation; clear pronunciation is the default) — the legend says so. Data is loaded per surah only
when the mode is on, cached by the service worker after first use; without it the plain text is shown with a message.

**Tests**: `tests/unit/tajweed.test.mjs` — runs rejoin to exactly the displayed verified text for **all 6,236 ayahs**;
every span in bounds; rule letters for hamzat al-wasl/qalqalah/lam shamsiyyah; dataset hash; colours ≥ 3:1 on every
reading surface (light, paper, sepia, night, dark); translations. `tests/e2e/redesign.test.mjs` — text content of
every ayah of al-Baqarah identical on and off, persistence, legend example, Basmala of al-Fatihah intact, data
unavailable → plain text.

**Limits**: the rules are automatically produced by the source and were not reviewed ayah by ayah by a tajweed
teacher; ~5 % of rule places are uncoloured; madd muttasil and munfasil are not distinguished by the source.

## 7. Interactive Quran tutor (second pass, 2026-12-20)

`features/tutor.js`, inside the academy page (`#/academy/tutor`), linked from the Journey's reading path (letters and
harakat steps). Eight stages: letters, harakat, joining, reading words, reading short verses, guided listening,
recitation practice, introduction to tajweed.

* Reuses the Journey's `ARABIC_LETTERS` and `HARAKAT` tables; joining forms are rendered by the browser's shaping
  with zero-width joiners (six letters never join the next one).
* Exercises are generated (new questions on every attempt): letter names, marks, joining, and the first letter of
  real words. 4 of 5 completes a stage; every answer gets feedback with the right answer.
* Words and verses come at run time from the verified text (al-Fatihah, al-Ikhlas, al-Falaq, an-Nas) — none typed
  by hand. Listening uses the existing per-ayah recitation (Alafasy) with 1/3/5 repetitions per ayah.
* Practice opens the memorisation lab on al-Fatihah with an explicit notice that speech recognition checks words
  only, not tajweed or articulation; the tajweed stage opens the academy lesson and al-Fatihah with tajweed colours.
* No audio exists for single letters, so none is imitated; the page says so.
* Progress: new key `tutorProgress` (validated on read, included in backup/restore).

Tests: `tests/unit/tutor.test.mjs` (quiz correctness over 40 seeds, joining rules, first letters of every word of
the four surahs, progress validation); `tests/e2e/redesign.test.mjs` § Quran tutor (pass/fail paths, persistence,
words from the verified text, guided listening URL, tools linked, Journey link).

New keys of the second pass: `tajweedMode`, `tutorProgress`. No dependency added; no database change.
