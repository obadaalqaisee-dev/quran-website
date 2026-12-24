#!/usr/bin/env python3
"""Check every external link and media URL the site uses, and report — never delete — failures.

Covers: links in index.html, scholar resources (backend/app/data/learning_resources.json), the 16
reciters (first and last surah of each, original URL), the per-ayah audio CDN, and the public APIs.
Internal links, assets and the service-worker precache list are checked offline by
tests/unit/evolution.test.mjs on every CI run; this script needs internet access.

YouTube videos are checked through oEmbed, which reports deleted/private videos and gives the title and channel;
compare those with the title shown on the site.

Usage:  python3 scripts/check_links.py [--json report.json] [--timeout 15]
Exit code 1 if any URL failed. A failed scholar resource must be repaired with a verified
replacement or marked unavailable in assets/js/data/scholar-resources.js — not silently removed.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "backend" / "app" / "data"
AGENT = "quran-website-link-check/1.0"


# Not links: API base prefixes (their real endpoints are checked below) and the analytics loader's template.
NOT_LINKS = {
    "https://api.aladhan.com/v1", "https://api.alquran.cloud/v1", "https://www.mp3quran.net/api/v3",
    "https://www.googletagmanager.com/gtag/js?id=",
}


def collect() -> list[tuple[str, str]]:
    urls: list[tuple[str, str]] = []
    seen: set[str] = set()
    # Links in the pages, and every https URL written in the site's scripts (data modules: videos, artwork, sources).
    # API endpoints with placeholders (${...}) and bare origins used as API bases are skipped here; the APIs are
    # checked below with real requests.
    pages = [ROOT / "index.html", ROOT / "about.html", ROOT / "404.html"]
    sources = [*pages, *sorted((ROOT / "assets" / "js").rglob("*.js"))]
    for path in sources:
        text = path.read_text(encoding="utf-8")
        in_js = r"[\'\"`](https://[^\'\"`\s]+)[\'\"`]"
        pattern = r'href="(https://[^"]+)"' if path.suffix == ".html" else in_js
        for url in sorted(set(re.findall(pattern, text))):
            url = url.replace("&amp;", "&")
            bare_origin = path.suffix == ".js" and re.fullmatch(r"https://[^/]+/?", url)
            if "${" in url or url in NOT_LINKS or url in seen or bare_origin:
                continue
            seen.add(url)
            urls.append((str(path.relative_to(ROOT)), url))
    for r in json.loads((DATA / "learning_resources.json").read_text(encoding="utf-8"))["resources"]:
        urls.append((f"resource:{r['id']} ({r['status']})", r["url"]))
    for r in json.loads((DATA / "reciters.json").read_text(encoding="utf-8")):
        for n in (1, 114):
            urls.append((f"reciter:{r['slug']}", f"{r['base_url']}{n:03d}.mp3"))
    urls += [
        ("ayah-audio", "https://cdn.islamic.network/quran/audio/128/ar.alafasy/1.mp3"),
        ("api", "https://api.alquran.cloud/v1/surah/1/quran-uthmani"),
        ("api", "https://api.aladhan.com/v1/timingsByCity?city=Amman&country=Jordan&method=8"),
        ("api", "https://www.mp3quran.net/api/v3/reciters?language=ar&reciter=51"),
    ]
    return urls


def unsafe_blank_links() -> list[str]:
    """Links that open a new tab must carry rel="noopener noreferrer" (static check, no network)."""
    bad = []
    for path in (ROOT / "index.html", ROOT / "about.html", ROOT / "404.html"):
        for tag in re.findall(r"<a\b[^>]*>", path.read_text(encoding="utf-8")):
            rel = re.search(r'rel="([^"]*)"', tag)
            if 'target="_blank"' in tag and not (rel and {"noopener", "noreferrer"} <= set(rel.group(1).split())):
                bad.append(f"{path.name}: {tag[:120]}")
    return bad


def youtube_id(url: str) -> str | None:
    """Video id of a YouTube watch / short / embed / youtu.be URL; None for searches, channels and other sites."""
    parts = urllib.parse.urlsplit(url)
    host = (parts.hostname or "").removeprefix("www.").removeprefix("m.")
    if host == "youtu.be":
        candidate = parts.path.strip("/")
    elif host in {"youtube.com", "youtube-nocookie.com"}:
        kind, _, rest = parts.path.strip("/").partition("/")
        candidate = urllib.parse.parse_qs(parts.query).get("v", [""])[0] if kind == "watch" else rest if kind in {"embed", "shorts"} else ""
    else:
        return None
    return candidate if re.fullmatch(r"[A-Za-z0-9_-]{11}", candidate) else None


def check_youtube(origin: str, url: str, video: str, timeout: float) -> dict:
    """A watch page answers 200 even for a deleted or private video, so ask oEmbed, which names the video:
    200 = public and embeddable, 401/403 = private or not embeddable, 400/404 = deleted or wrong id."""
    watch = urllib.parse.quote(f"https://www.youtube.com/watch?v={video}", safe="")
    api = f"https://www.youtube.com/oembed?url={watch}&format=json"
    result = {"origin": origin, "url": url, "youtube": video, "status": None, "ok": False}
    try:
        with urllib.request.urlopen(urllib.request.Request(api, headers={"User-Agent": AGENT}), timeout=timeout) as res:  # noqa: S310
            data = json.loads(res.read())
        return result | {"status": 200, "ok": True, "title": data.get("title"), "channel": data.get("author_name")}
    except urllib.error.HTTPError as exc:
        meaning = {400: "wrong id", 401: "private or embedding disabled", 403: "private or embedding disabled", 404: "deleted or wrong id"}
        return result | {"status": exc.code, "error": meaning.get(exc.code, "unexpected answer")}
    except Exception as exc:  # noqa: BLE001 - report every failure
        return result | {"error": str(exc)[:120]}


def check(item: tuple[str, str], timeout: float) -> dict:
    origin, url = item
    if video := youtube_id(url):
        return check_youtube(origin, url, video, timeout)
    for method in ("HEAD", "GET"):
        req = urllib.request.Request(url, method=method, headers={"User-Agent": AGENT, "Range": "bytes=0-1023"})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as res:  # noqa: S310 - fixed https URLs
                return {"origin": origin, "url": url, "status": res.status, "ok": res.status < 400}
        except urllib.error.HTTPError as exc:
            if method == "HEAD" and exc.code in (403, 405, 501):
                continue  # some servers refuse HEAD; retry with GET
            return {"origin": origin, "url": url, "status": exc.code, "ok": False}
        except Exception as exc:  # noqa: BLE001 - report every failure
            return {"origin": origin, "url": url, "status": None, "ok": False, "error": str(exc)[:120]}
    return {"origin": origin, "url": url, "status": None, "ok": False}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--json", type=Path)
    parser.add_argument("--timeout", type=float, default=15)
    args = parser.parse_args()
    items = collect()
    with ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(lambda i: check(i, args.timeout), items))
    failed = [r for r in results if not r["ok"]]
    for r in results:
        # No HTTP answer at all says nothing about the link itself (outage, firewall): unverified, not broken.
        state = "OK  " if r["ok"] else "FAIL" if r["status"] else "????"
        detail = f"  «{r['title']}» — {r['channel']}" if r.get("title") else f"  ({r['error']})" if r.get("error") else ""
        print(f"{state} {r['status'] or '---'} {r['origin']}: {r['url']}{detail}")
    unverified = [r for r in failed if r["status"] is None]
    print(f"\n{len(results) - len(failed)}/{len(results)} reachable, {len(failed) - len(unverified)} refused or broken, {len(unverified)} unverified (no answer)")
    unsafe = unsafe_blank_links()
    for tag in unsafe:
        print(f"UNSAFE target=_blank without rel=\"noopener noreferrer\": {tag}")
    if args.json:
        args.json.write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
    return 1 if failed or unsafe else 0


if __name__ == "__main__":
    sys.exit(main())
