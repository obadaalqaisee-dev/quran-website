# External link audit

## 2026-12-24: could not be re-run

The environment of this session blocks every external site, so **no link was re-verified on this date** and nothing is claimed about them.

- `scripts/check_links.py` now checks YouTube videos through oEmbed, which tells a public video from a deleted, private or wrong one
  and prints its title and channel. (A watch page answers 200 even for a deleted video.) It also separates "refused or broken" from
  "unverified (no answer)".
- **Open:** video `W-jX2kY0vR8` (academy, `kham-video`). Its title, speaker and availability have never been confirmed. A web search did not find it.
- To run it where the network allows: `python3 scripts/check_links.py`

The results below are from the previous audit.

# External link audit (2026-12-20)

Run with `python3 scripts/check_links.py` (needs internet). The checker now covers `index.html`, `about.html`,
`404.html` **and every https URL written in `assets/js`** (it used to read `index.html` only), the scholar
resources, all 16 reciters (first and last surah), the per-ayah CDN and the three APIs; it also reports any
`target="_blank"` link without `rel="noopener noreferrer"`. The offline part (https only, `rel` on new-tab links in
pages and in script-created links) is a CI unit test: `tests/unit/links.test.mjs`.

## Result: 70 URLs, none broken, nothing replaced

| Group | Result |
|---|---|
| 16 reciters × 2 surahs (mp3quran servers 6–13) | 32/32 reachable (original URLs) |
| Per-ayah audio (cdn.islamic.network), Quran API (alquran.cloud), prayer API (aladhan.com), mp3quran API | reachable |
| Fonts, artwork, about-page media, other script URLs | reachable |
| binothaimeen.net (`uth-site`) | 200 — page title «الموقع الرسمي لفضيلة الشيخ محمد بن صالح بن عثيمين»: matches its label |
| binbaz.org.sa (`baz-site`) | 200 — official home page: matches its label |
| dorar.net/hadith, sunnah.com (hadith verification) | reachable; serve a Cloudflare bot check to automated clients (403 to scripts, normal pages in a browser) |
| YouTube video `W-jX2kY0vR8` (academy, `kham-video`) and 5 YouTube search links | reachable; YouTube answers automated clients with a bot check, so the video's title could not be read here — **content unverified**, link kept |
| YouTube thumbnail `i.ytimg.com/vi/W-jX2kY0vR8/hqdefault.jpg` | **not checked**: host not reachable from this environment |
| Instagram / Facebook profiles (footer, contact) | reachable; redirect anonymous visitors to a login page, so the profile content cannot be checked without an account |
| `target="_blank"` links | all carry `rel="noopener noreferrer"` (pages and scripts) |

Not counted as links (skipped by the checker, listed in `NOT_LINKS`): the API base prefixes `…/v1`, `…/api/v3`
(their real endpoints are checked) and the analytics loader template `gtag/js?id=`.

No URL was changed: no link was found broken, and unverifiable ones are reported as such rather than replaced.
