# UI redesign (2026-12-20, branch `claude/blissful-hamilton-rpqs97`)

## 2026-12-30: burgundy palette, shared tools menu, prayer page, notifications

* **Palette.** Every blue of the interface, the landscapes, the illustrations' clothes and rugs, the icons and the sharing picture became burgundy, crimson
  or a warm rose. Water in the wudu drawings and one tajweed colour (qalqalah) stay blue: there the colour carries a meaning. The previous «Lapis» tokens:
  `--primary #1f4e96`, `--primary-strong #14336b`, `--header-bg #102a5c`, `--bg #f5f1e8`; dark `--bg #0b1120`, `--primary #8db4f2`.
* **Fewer icons at first sight, nothing removed.** The header keeps search and one button; it opens language, dark mode, assistant, settings, reminders,
  favourites and the tour (`features/tools-menu.js`). The floating assistant button moved there. The sidebar's secondary groups start folded. On a phone the
  player shows the surah and the transport buttons; reciter, repeat and the full player open from «···».
* **Play button.** An eight-pointed star that turns slowly while a recitation plays (still with reduced motion).
* **Prayer page** (`features/prayer-extras.js`). The next prayer with a ring from the previous one, middle and last third of the night (counted from Maghrib
  to Fajr), an icon for each prayer, the month's timetable with printing; the calculation's details are folded below the times. The calculation did not change.
* **Notifications** (`core/notify.js`, `core/prayer-alerts.js`). Which prayers, before and/or at the time, a soft tone, a test button; none is repeated after a
  reload or in a second tab; a click opens the page concerned. **Limit:** without a push server the browser cannot notify when the site is closed. For that, a
  calendar file with thirty days of times and alarms can be added to the phone's calendar.


What was actually implemented and tested in this pass. Items not done are listed in §6 — nothing below is planned
work presented as finished.

## 1. Global Quran player (the main UX defect)

**Problem.** A surah could only be chosen from the surah list on the Quran page; the selected surah was visible only
on the audio page, and the mini player appeared only after something was played and the audio page scrolled away.

**Now.** The former mini player (`#miniPlayer`, same element ids kept) is an always-visible player bar on every page:

* searchable surah picker (WAI-ARIA combobox + listbox, all 114 surahs; Arabic Uthmani name as the primary label,
  transliteration, number, ayah count; search by Arabic without diacritics, transliteration, meaning or number;
  arrows/PageUp/PageDown/Home/End/Enter/Escape; a bottom sheet on phones) — `features/surah-picker.js`;
* the selected surah's Arabic and English names beside the reciter's name;
* reciter menu, play/pause (with a loading spinner), previous/next, seek bar with times, volume and mute (new key
  `playerVolume`), repeat (the same state as the audio page's loop button), status line with understandable errors
  and a retry button, a link to the full player (speed, sleep timer, queue);
* a **home "listen" card** with the same picker, reciter menu, play button and "recently played";
* the same picker at the top of the audio page.

**One source of truth.** `features/player.js` keeps the only selection (`state.surah`, plus `state.loaded`) and
publishes `selectedSurah()`, `playerSnapshot()`, `onPlayerChange()`, `selectSurah()`, `togglePlayback()`,
`setReciter()`. The bar, the home card, the audio page, the surah list (highlighted card, `aria-current`) and the
reader's new "listen to this surah" button only render that state (`features/global-player.js`). Reading a surah
while the player is idle cues it in the player (not played by itself); while something plays, reading does not
interrupt it. Reciter URLs, the fallback search, the local Al-Fatihah copy, the queue, the sleep timer, Media
Session and the listening log are unchanged. Listening from the surah list no longer jumps to the audio page.

Tests: `tests/e2e/redesign.test.mjs` § "global Quran player" (7 tests, including the required regression: choose a
surah from the home page and see its name beside the reciter without opening the Quran page; synchronisation with
the reader, list and recently played; 320/390 px layouts). The existing mini-player test still passes.

## 2. Design tokens and themes

`assets/css/main.css` §1: the palette moved from the «Al-Aqsa» sapphire to a manuscript-inspired one —
deep lapis blue `#1f4e96`/`#102a5c` (replaced the first emerald version at the owner’s request), warm ivory surfaces `#f5f1e8`/`#fffdf7`, muted gold `#b08d3c` used sparingly;
dark mode in deep midnight blue (`#0b1120`, `#111a2e`, never pure black) with a soft sky-blue primary.
Every text pair still passes `tests/unit/contrast.test.mjs` (WCAG AA, Quran text AAA) in both themes; axe-core
reports no WCAG 2.1 A/AA violation (home, light and dark). Theme switching and the `theme` key are unchanged.
The backdrop artwork, `theme-color` metas and the manifest colours follow the palette (the manifest test's expected
colour was updated accordingly; what it protects — a branded manifest with shortcuts — is unchanged).

Atmosphere: a faint radial glow and the existing geometric lattice (`pattern.svg`) at ~5 % behind the pages; cards
and the reading box keep solid surfaces, so nothing decorative sits behind the Quran text.

Icon system: `assets/img/icons.svg`, one original 24-px, 1.75-stroke sprite (play, pause, previous, next, repeat,
volume, mute, sliders, mic, search, chevrons, compass, calendar, share, users, book, star), used by every new
control. Icon-only buttons carry translated `aria-label`s.

## 3. Prayer & time page

Location panel, source line, warnings and the Sunrise card (see `docs/prayer_times_accuracy_audit.md`), the Qibla
finder and the Hijri calendar (see `docs/new_features_implementation.md`).

## 4. Reader

"Listen to this surah" button under the surah name (synchronised with the global player) and the "share card"
action in the ayah details panel. The Quran text, Basmala handling and numbering are untouched (existing tests for
Al-Fatihah, Al-Baqarah, At-Tawbah and the basmala still pass).

## 5. Performance

No framework, no build step. New JS modules (≈ 45 KB unminified in total) are module-preloaded and precached;
`icons.svg` is 3 KB. Service-worker cache bumped to `v5.0.0` with every new asset listed (checked by
`tests/e2e/quality.test.mjs`).

## 6. Not done in this pass (honest list)

* No page-by-page re-layout of the Journey, Academy, Assistant, Dashboard, Insights, Notes, Settings and About
  pages beyond the new palette and atmosphere.
* No new illustrations; existing prayer diagrams are unchanged (they remain consistent with the palette's gold).
* No external link audit could be run: the link checker (`scripts/check_links.py`) needs hosts this environment's
  network does not allow.

## 7. Sidebar and icons (follow-up, 2026-12-20)

* Seven groups became five, by intent: **القرآن الكريم** (Mushaf, continue reading, tafsir, recitations, ayah search,
  favourites), **الحفظ والتعلّم** (memorisation, plan and revisions, the new Quran tutor entry, academy, prayer and
  wudu lessons, message of Islam, Islamic search), **العبادات اليومية** (prayer times and Hijri calendar, the new
  Qibla entry `#/prayer/qibla`, adhkar, rosary, reminders), **لوحتي الشخصية** (progress, notes, account, settings),
  **المزيد** (about, contact, donate, login). Home, Journey and Assistant stay at the top. All 28 previous entries
  kept with the same `data-route`/`data-open`/`href`; 2 added (30).
* Every sidebar, header, quick-action and assistant-button emoji replaced by the SVG sprite (`icons.svg`, now 51
  original symbols, one stroke weight); the theme button swaps moon/sun. The symbols match the ones the assistant's
  answers mention (🌙, 🌐, ⚙️, 🔎), so those answers stay accurate.
* Tests: `redesign.test.mjs` § sidebar (5 groups, 30 entries with one SVG and no emoji, every former destination,
  tutor and Qibla routes, theme icon). Two expectations updated for the icon change (theme icon, «من أنا» link text).
