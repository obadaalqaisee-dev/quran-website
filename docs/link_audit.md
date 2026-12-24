# External link audit

## 2026-12-24

| Group | Result |
|---|---|
| **Broken and replaced** | YouTube `W-jX2kY0vR8` (academy lesson, scholars): deleted, 404 for the video and its thumbnail. Replaced by `SKQ4wPM_nOA`, "الشيخ د. عثمان الخميس تطبيق صلاة اربع ركعات تعليمية" |
| Added | YouTube `zWzAG0NWgBg`, "صفة وضوء النبي - الشيخ عثمان الخميس", in the wudu lesson |
| Verified working | Both videos (oEmbed: public, embeddable, on the sheikh's own channel `@othmanalkamees`; thumbnails load), 5 YouTube search pages, binothaimeen.net, binbaz.org.sa, dorar.net, sunnah.com, archive.org, the ayah audio, and the three APIs |
| Reciters | 32/32 files answer with a redirect to `cdn.mp3quran.net`, which the site's security policy allows. The files behind the redirect were not fetched today (host not allowed here); the audit of 2026-12-20 did |
| Not checked | Instagram and Facebook profiles, the site's own address (hosts not allowed here); playback inside a phone; regional blocking |

The earlier audit called the deleted video "reachable" because a YouTube watch page answers 200 even for a deleted video. `scripts/check_links.py`
now asks YouTube's oEmbed service, which gives the real state, the title and the channel.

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
