# Transformation of 2026-12-24

## What changed
| Area | Change |
|---|---|
| Prayer times | New on-device engine for any place, verified: see [prayer_times_verification.md](prayer_times_verification.md) |
| Quran reader | Shown as the 604 pages of the Madinah Mushaf: next/previous, arrow keys, swipe; neighbouring surahs on shared pages; the continuous view is still a choice. Lines wrap to the screen, not as printed |
| Wudu | 12 illustrated steps (there were none), at a glance and one by one, with the differences between the four schools |
| Prayer | 10 redrawn positions and one rak'ah at a glance with what is said |
| Icons | One SVG set in place of about 800 emoji (`core/icons.js`) |
| Layout | The divider that looked like a cross is an eight-point star; cards hidden behind the header, cut surah names and a lone Isha card fixed |
| Languages | Lessons, quizzes, adhkar meanings, the Quran Journey, course goals and scholars translated into English, Spanish and French |
| Content | See [content_policy.md](content_policy.md) |
| Backend | One retry for a dropped connection or 502/503/504; stale fallback; `/health` answers 503 without a database; dates and methods checked |
| Links | The site's only YouTube video had been deleted; replaced, and a wudu video added, both from the sheikh's own channel. The checker now detects this |

New files of note: `core/prayer-places.js`, `core/icons.js`, `core/art.js`, `data/lesson-i18n.js`, `data/journey-i18n.js`, `data/lesson-steps.js`,
`assets/data/cities.json`, `assets/vendor/tz-lookup.js`, `scripts/illustrations.mjs`.

## Tests
| Suite | Before | After |
|---|---|---|
| Backend (pytest) | 120 passed | 136 passed |
| Unit (Node) | 122 passed | 163 passed |
| End-to-end (Playwright) | 162 passed, 2 skipped | 191 passed, 1 skipped |

The skipped test needs the live site; one other live test runs only where the services are reachable. `ruff` is clean; `pip-audit` found nothing before the changes, and no dependency was added.

Existing tests changed on purpose: the count of calculation methods (23 → 21), method 0 and Iran's default (content policy), the clock test (real
Amman time instead of a mocked one), ayahs that are now on a later page, the new settings fields, and the Jordan/aladhan comparison (it now asks the engine for aladhan's own convention).

## Not done or not verified
- Links: the reciters' final audio files and the social profiles were not re-checked today: [link_audit.md](link_audit.md).
- The screenshot of organisations to remove was not received: [content_policy.md](content_policy.md).
- Translations and rulings were written with care but not reviewed by a scholar or a native speaker.
- The city list (485 kB) is not precached: city search needs a connection the first time. Prayer times do not.
- Behind Render's proxy the rate limiter trusts `X-Forwarded-For`, which a client can forge (`--forwarded-allow-ips='*'` in the Dockerfile).
- The site was tested in Chromium only.
