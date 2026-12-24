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

Titles say only what the video shows. Ayahs are referenced, never typed. A reciter is named only when known for certain.

## Not verified

* No community server has been deployed; it is tested locally only.
* The clips were supplied by the owner; the right to republish them was not checked. `reel-recitation` does not name its
  surah or reciter because the video does not.
