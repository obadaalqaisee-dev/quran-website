# القرآن الكريم · The Noble Quran

**Live site:** <https://obadaalqaisee-dev.github.io/quran-website/>

A bilingual (Arabic-first, also English, Spanish and French) Quran platform:
- **organised into pages with a sidebar** (Home, Quran Journey, Assistant, the Holy Quran, Memorisation & learning,
  Islamic education, Daily worship, Prayer & time, My dashboard): every page has its own link (`#/quran`, `#/prayer`…),
  and the home page is a calm dashboard (dates, today's prayers and countdown, continue reading, shortcuts, daily content);
- **«رحلتي مع القرآن» Quran Journey**: six guided learning paths (reading, memorisation, recitation, understanding,
  wudu & prayer, basics of Islam) built on the site's tools, with progress, goals, achievements, history and gentle reminders;
- read the Mushaf page by page (the 604 pages of the Madinah Mushaf, or a continuous view) in Uthmani script, with Tafsir al-Muyassar and translations;
- listen to 16 reciters, or to any single ayah;
- memorise with speech recognition (التسميع): word-by-word feedback, six practice modes, a microphone check,
  memorisation plans, spaced revision and a mistake history;
- **learn the correct prayer (تعلم الصلاة الصحيحة)**: 18 lessons, illustrated wudu (12 steps) and prayer at a glance and step by step, quizzes,
  scholarly differences explained, and scholars' resources with honest link status;
- an **Islamic Learning Academy** (الأكاديمية التعليمية الإسلامية) of short courses (prayer, memorisation, tajweed fundamentals, basics, daily practice);
- a personal dashboard (daily goal, khatma progress, revisions due, recently played) and a daily companion;
- juz/page navigation, reading themes, ayah-range repeat, a sleep timer and a play queue;
- a **global Quran player** on every page: choose any of the 114 surahs and a reciter without leaving the page;
- prayer times for any place in the world, calculated on the device (checked against the JPL ephemeris and published
  timetables; works offline), with city search, coordinates or GPS, 21 calculation methods, both Asr schools, three
  high-latitude rules, personal adjustments, a live countdown, the month's timetable, notifications you can choose per prayer, a calendar file whose alarms work with the site closed, aladhan.com as a second opinion, a **Hijri calendar** with
  Islamic occasions; **ayah sharing cards** made in the browser;
- a **Tajweed Mushaf**: optional tajweed colours (17 rules, legend with explanations) as a layer over the verified
  Uthmani text, and an **interactive Quran tutor** (eight stages from the letters to recitation) in the academy;
- Hisn al-Muslim adhkar with the electronic rosary (its own tab), the daily wird, favourites, settings and a local profile;
- a narrated **video tour** (at the top of the home page, and with chapters at `#/tour`) of the whole site, in English with Arabic, Spanish and English subtitles and chapters (recorded from the site by `scripts/tour/record.mjs`);
- **«نفحات» reels page** (`#/reels`): short clips, one per screen, with likes, saves, comments, sharing and visitors' posts and videos;
  clips with ayahs open them in the Mushaf. Without a backend everything a visitor adds stays on their device; with the
  community enabled it is shared after the owner's review ([docs/community.md](docs/community.md));
- **a landscape at the head of each page**, new illustrations of the prayer and wudu, and one icon set, all drawn for the site (`scripts/scenes.mjs`, `scripts/illustrations.mjs`);
- a **privacy page** (`#/privacy`): visit statistics are on by default and can be turned off there;
- **«بصيرة» insights** on the dashboard: the next step with its reason, a 12-week activity map and streaks, a khatma
  planner, listening statistics, the suggested revision order, ayahs and words that need strengthening, and recitation accuracy;
- **ayah notes and collections** (reflection, memorisation, review, Quranic supplications, or your own), a daily
  question from the site's own lessons, and a **backup/restore** file for everything stored on the device;
- a **conversational site assistant** («💬 المساعد»): greetings and follow-up questions, 139 questions about the site,
  introductory Islamic knowledge with Quran and hadith references, and a welcoming guide for people who want to embrace
  Islam (no AI model, works offline, issues no fatwas).

The site is a static frontend served by **GitHub Pages**. An optional **Python (FastAPI) backend** serves verified Quran data and privacy-preserving proxies. The site works fully without it.

| | |
|---|---|
| Frontend | HTML + CSS + native ES modules, no build step (GitHub Pages) |
| Backend | Python 3.11+, FastAPI, SQLAlchemy 2, Alembic, SQLite/PostgreSQL |
| Tests | see [docs/testing.md](docs/testing.md) for the latest counts |
| CI | GitHub Actions (`.github/workflows/ci.yml`) |

## Documentation

| Document | Contents |
|---|---|
| [docs/community.md](docs/community.md) | The «نفحات» reels page: adding clips, turning on public posting, reviewing, limits |
| [docs/transformation_2026-12-24.md](docs/transformation_2026-12-24.md) | The transformation of 2026-12-24: what changed, test results before and after, what is not verified |
| [docs/prayer_times_verification.md](docs/prayer_times_verification.md) | Verification of the prayer-time engine: references, differences in minutes, corrected defects, uncertainties |
| [docs/content_policy.md](docs/content_policy.md) | Content policy: sources, scholarly differences, organisations |
| [docs/ui_redesign.md](docs/ui_redesign.md) | Redesign of 2026-12-20: global Quran player, palette and themes, what was not done |
| [docs/prayer_times_accuracy_audit.md](docs/prayer_times_accuracy_audit.md) | Prayer-time accuracy audit: method, Jordan, defects fixed, tests, unverified items |
| [docs/new_features_implementation.md](docs/new_features_implementation.md) | Feature audit; Hijri calendar, ayah cards; deferred features and why |
| [docs/platform_transformation.md](docs/platform_transformation.md) | The platform transformation (2026-11-26): feature inventory and new locations, pages and sidebar, Quran Journey, assistant, tests, limitations |
| [docs/assistant_questions.md](docs/assistant_questions.md) | Every question the assistant's knowledge bases answer |
| [docs/innovation_phase.md](docs/innovation_phase.md) | The innovation phase (2026-11-25): research, evaluated ideas, what was built and why, privacy |
| [docs/evolution_audit.md](docs/evolution_audit.md) | Audit before the platform evolution: test baseline, findings and resolutions, content policy |
| [docs/technical_audit.md](docs/technical_audit.md) | Audit of the original site: features, defects, security, performance, SEO |
| [docs/feature_preservation_checklist.md](docs/feature_preservation_checklist.md) | Every reciter, page, dialog, icon and behaviour that must be preserved, with verification status |
| [docs/architecture.md](docs/architecture.md) | Technology choices and why, system design, data model, deployment topology |
| [docs/implementation_plan.md](docs/implementation_plan.md) | The prioritised plan that was executed |
| [docs/api.md](docs/api.md) | REST API reference |
| [docs/deployment.md](docs/deployment.md) | GitHub Pages, deploying the backend, connecting the two |
| [docs/security.md](docs/security.md) | Threat model and the controls in place |
| [docs/testing.md](docs/testing.md) | Test strategy, how to run every suite, latest results |
| [docs/completion_report.md](docs/completion_report.md) | What was done, verified and left open |

## Repository layout

```
index.html, 404.html, manifest.json,  ← the website (GitHub Pages serves the repo root);
sw.js, robots.txt, sitemap.xml, Quran.mp3, icon.png
assets/css/main.css                              ← design tokens, light/dark themes, responsive layout
assets/js/main.js                                ← entry point
assets/js/core/                                  ← api (backend + public-API fallback), i18n, dialogs, storage, Arabic text…
assets/js/features/                              ← one module per feature (player, reader, prayer, adhkar, voice lab…)
assets/js/data/                                  ← surahs, reciters, adhkar, translations, Quran index (generated from backend
                                                   data), prayer lessons, academy courses, scholar resources
assets/fonts/, assets/icons/                     ← self-hosted Amiri & Cairo (OFL), PWA icons
assets/img/                                      ← original artwork: backdrop, pattern, icon source, prayer diagrams
backend/                                         ← FastAPI application, Alembic migrations, verified datasets, pytest suite
scripts/set_api_url.py                           ← connects the Pages site to a deployed backend
scripts/generate_artwork.mjs                     ← regenerates the artwork, prayer diagrams and PNG icons
scripts/build_quran_index.py                     ← regenerates the juz/page/sajda index from the dataset
scripts/export_learning_resources.mjs            ← exports scholar resources to the backend dataset
scripts/check_links.py                           ← checks external links, reciter audio and APIs (needs internet)
tests/                                           ← Node unit tests and Playwright end-to-end tests
render.yaml                                      ← one-click backend deployment on Render
docs/                                            ← documentation
```

## Run it locally

### Website only (exactly like GitHub Pages)

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000/>. With no backend, the site uses the public APIs, as the original did.

### Website + backend

Requires Python 3.11+.

```bash
cd backend
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env                  # optional; no secrets are needed
alembic upgrade head                  # create the schema
python -m app.cli seed                # import the verified datasets (refuses tampered files)
uvicorn app.main:app --reload         # http://127.0.0.1:8000  (site + /api/v1, docs at /api/docs)
```

In development the backend also serves the website, and the page detects it automatically on the same origin.

## Tests

```bash
cd backend && pytest && ruff check . && pip-audit -r requirements.txt
```

```bash
cd tests && npm ci && npx playwright install chromium && npm test
```

Details, including the live-deployment test, are in [docs/testing.md](docs/testing.md).

## Deployment in one paragraph

Merging into `main` publishes the website on GitHub Pages at the same URL as today; nothing else is required. To add the backend, deploy `backend/` to a Python host. A [Render blueprint](render.yaml) and a [Dockerfile](backend/Dockerfile) are included. Then run:

```bash
python3 scripts/set_api_url.py https://<your-api-host>
```

Commit `index.html`. The script updates the API address and the Content Security Policy together. If the backend is ever unreachable, the site silently falls back to the public APIs. See [docs/deployment.md](docs/deployment.md).

## Data sources and credits

- **Quran text:** Tanzil Uthmani text, via api.alquran.cloud (the source the site always used). It was verified against an independent Tanzil download; see `backend/scripts/build_datasets.py`.
- **Tafsir and translations:** Tafsir al-Muyassar, Sahih International (en), Cortés (es) and Hamidullah (fr), via api.alquran.cloud.
- **Recitations:** mp3quran.net (16 reciters) and cdn.islamic.network (Mishary Alafasy, per ayah).
- **Prayer times:** calculated on the device (`assets/js/core/prayer-calc.js`), with the calculation method of the visitor's country (Umm al-Qura, Egyptian authority, Jordanian Awqaf ministry, Diyanet, ISNA…) and its Asr school; both can be changed in the settings. Without geolocation, the device's time zone gives the region and its reference city (Amman is the last-resort default).
- **Cities and time zones:** GeoNames (CC BY 4.0) and @photostructure/tz-lookup (CC0).
- **Fonts:** [Amiri](https://github.com/aliftype/amiri) and [Cairo](https://github.com/Gue3bara/Cairo), SIL Open Font License.
- **Artwork and prayer diagrams:** original vector work generated by `scripts/generate_artwork.mjs` for this project.
- **Prayer lessons:** summarised on the Hanbali classification explained by Sheikh Muhammad ibn Salih al-Uthaymeen in
  *al-Sharh al-Mumti'*, with the main differences between schools noted. Quran citations are rendered from the verified
  dataset; hadith are cited by collection with a search link to check them. The site issues no fatwas and does not
  represent any scholar.

Developed by Oba_Alqaisee.
