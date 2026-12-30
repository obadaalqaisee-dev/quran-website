# «نفحات»: reels, posts and comments

Page: `#/reels`. Code: `assets/js/features/reels.js`, `assets/js/core/reels-store.js`, `backend/app/services/community.py`,
`backend/app/api/v1/community.py`.

## Two modes

| | GitHub Pages alone (today) | With the community backend |
|---|---|---|
| The site's clips | everyone | everyone |
| Likes, comments, posts, videos | on the visitor's own device only | shared, after the owner's review (likes at once) |
| Saved clips | on the device | on the device |

GitHub Pages only serves files: it cannot receive a post from one visitor and show it to another. The page tells
the visitor which mode is active wherever they write.

## Turning on public posting

1. Deploy `backend/` (see [deployment.md](deployment.md)) on a host with a **persistent disk** mounted at
   `/srv/community`, writable by user id 10001. Without one, every redeploy or restart deletes the visitors' posts.
   Render's free plan has no persistent disk, so the included `render.yaml` is not enough as it is.
2. Make a review key: `python3 -c "import secrets; print(secrets.token_urlsafe(32))"` and set it on the host as
   `COMMUNITY_ADMIN_TOKEN`. Never commit it. Run a single instance (SQLite; several workers in it are fine).
3. Connect the site: `python3 scripts/set_api_url.py https://<your-api-host>`, then commit `index.html`.

Limits (environment variables): `COMMUNITY_MAX_VIDEO_MB` (50), `COMMUNITY_MAX_TOTAL_MB` (900), `COMMUNITY_WRITES_PER_WINDOW` (30).

## Reviewing

Open `#/reels/review`, enter the key, then approve or reject each post and comment. The key is not stored.
Three reports from different devices send an approved item back to this list.

## Adding a clip of the site

1. Put `name.mp4` (H.264/AAC, `-movflags +faststart`) and a poster `name.webp` in `assets/video/reels/`.
2. Add an entry to `assets/js/data/reels.js` (four languages) and its id to `SITE_REELS` in `backend/app/services/community.py`.

Titles and descriptions say what the clip is about, its surah, reciter or source, never what the picture looks like (no “over a calm sea”). Ayahs are referenced, never typed. A reciter is named only when known for certain.

## Clips made for the site

Thirteen clips are drawn and rendered by scripts, so they can be corrected and made again:

* `scripts/render_quran_reels.mjs`: `hearts-rest`, `mercy` (Abu Bakr al-Shatri), `ease`, `near` (Mishary Al-Afasy). The ayahs come from
  `backend/app/data`; the recitations from mp3quran.net, which allows any visitor or developer to use its material.
* `scripts/render_narrated_reels.mjs` with `scripts/narrate_reels.py`: `pray-1`, `pray-2`, `wudu`, `look-at-the-sky`, `within-yourself`,
  `what-is-islam`. English speech by a synthetic voice (Kokoro, Apache-2.0), Arabic subtitles in the picture. The voice reads only English,
  including the Sahih International meaning of the ayahs; it never recites the Quran.

  `think-well`, `musa` (recitation: Abu Bakr al-Shatri) and `muhammad` (Saud al-Shuraim) use the reciter's recording
  for the ayahs and show the source of each statement: the Quran, or Sahih al-Bukhari by number. The hadith texts were compared with an open copy
  of the Sahih (github.com/fawazahmed0/hadith-api); dorar.net and sunnah.com refuse automated access. Prophets, angels and companions are never drawn.

The landscapes are drawn by `scripts/reel_studio.mjs`; no third-party pictures or music are used in them.

`al-aqsa` is the owner's own video of the courtyard (played twice) with 48 seconds of the nasheed «تبصرة» by محمد المقيط (2016), from 1:09.7. The recording
was the copy at <https://archive.org/details/qalb_js_hotmail_20160305_0511>, which states no licence: the owner chose to use it on their own responsibility.

The clips added up to 2026-12-28 end with the same animated black screen (a point of light draws an eight-pointed star, then the developer's
name is written letter by letter): `node scripts/end_card.mjs <file>`. It replaces the earlier still screen when a file has one.

The 20 clips added on 2026-12-30 and the tour end with another one, «dev by oba#da»: `node scripts/end_card.mjs --design weave <file>` (drawn by
`scripts/end_card_weave.mjs`). It is quiet at the owner's request: a faint lattice, an arch drawn in one line, and a # woven from four threads; no flashes, sparks or sound.

The tour is recorded from the site: `scripts/tour/script.mjs` holds the words, `scripts/tour/record.mjs` what the screen shows. The voice is
synthetic (Kokoro); the ayahs are the recitations of Mishary Alafasy and Abu Bakr al-Shatri from mp3quran. The recitation practice
in it is simulated: no person was recorded.

## Not verified

* The narrated clips follow the site's lessons but have not been reviewed by a scholar or a teacher.

* No community server has been deployed; it is tested locally only.
* The 24 clips added on 2026-12-28 were supplied by the owner, most of them made by others and saved from social media. Their right to be
  republished, and the statements in them, were not checked. Titles and descriptions come from the text on screen and a machine transcription.
  `history-seth` and `abu-jahl` stand for prophets with faceless or light figures, and `umar-islam` and `umar-letter` for companions; the rule
  above (never drawn) covers only the clips made for the site.
* The 20 clips added on 2026-12-30 were supplied by the owner in the same way, and the same applies to them. Speakers are named only where the video names them.
  `women-recitation` ends with a promotion of the app «Saad» and `never-said-no` shows a sponsor's logo, although the page says it has no advertisements:
  the description of the first says so.
* The other nine clips were supplied by the owner; the right to republish them was not checked. `reel-recitation` does not name its
  surah or reciter because the video does not.
