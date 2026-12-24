"""Prayer times via Aladhan, with validation, normalisation and caching.

Privacy: coordinates are rounded to 2 decimal places (about 1 km) before
being forwarded or used as a cache key. That changes prayer times by seconds
at most, and the visitor's precise location never reaches the third party.
"""

from __future__ import annotations

import re
from datetime import date

from app.core.cache import TTLCache
from app.core.errors import APIError
from app.services.upstream import UpstreamClient

PRAYERS = ("Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha")
# A timetable is fixed for its place, day and method, so an expired copy is still right when a refresh fails.
_cache = TTLCache(ttl_seconds=6 * 3600, max_items=4096, stale_seconds=24 * 3600)

# aladhan.com method ids offered by the site (assets/js/core/prayer-regions.js). 6 does not exist; 0 and 7 are the
# Shia (Jafari) methods, left out by the site's content policy (docs/content_policy.md).
METHODS = frozenset({1, 2, 3, 4, 5, *range(8, 24)})
_HHMM = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")


def _minutes(hhmm: str) -> int:
    return int(hhmm[:2]) * 60 + int(hhmm[3:])


def valid_timings(timings: dict) -> bool:
    """Six HH:MM values in the natural order of the day. The sequence may pass midnight once, at Maghrib or Isha
    (in Iceland the June sunset is after midnight), and must end before the next Fajr."""
    if not all(isinstance(timings.get(k), str) and _HHMM.match(timings[k]) for k in PRAYERS):
        return False
    m = [_minutes(timings[k]) for k in PRAYERS]
    day = 0
    for i in range(1, 6):
        if m[i] + day <= m[i - 1]:
            if i < 4 or day:
                return False
            day = 1440
        m[i] += day
    return m[5] - m[0] <= 1440 and m[4] - m[3] < 720


def _normalize(payload: dict) -> dict:
    try:
        data = payload["data"]
        timings = {k: str(data["timings"][k])[:5] for k in PRAYERS}
        hijri = data["date"]["hijri"]
        if not valid_timings(timings):
            # Never relay an incomplete or implausible timetable (it would be shown as a result).
            raise APIError(502, "The prayer-time service returned unexpected data.")
        return {
            "timings": timings,
            "date": {
                "gregorian": data["date"]["gregorian"]["date"],
                "hijri": {
                    "day": hijri["day"],
                    "year": hijri["year"],
                    "month_ar": hijri["month"]["ar"],
                    "month_en": hijri["month"]["en"],
                },
            },
            "timezone": data.get("meta", {}).get("timezone"),
            "method": data.get("meta", {}).get("method", {}).get("name"),
        }
    except (KeyError, TypeError) as exc:
        raise APIError(502, "The prayer-time service returned unexpected data.") from exc


async def by_coordinates(
    client: UpstreamClient, base: str, lat: float, lng: float, method: int, day: date, school: int = 0
) -> dict:
    lat, lng = round(lat, 2), round(lng, 2)
    key = ("coords", lat, lng, method, school, day.isoformat())

    async def fetch():
        payload = await client.get_json(
            f"{base}/timings/{day.strftime('%d-%m-%Y')}",
            params={"latitude": lat, "longitude": lng, "method": method, "school": school},
        )
        return _normalize(payload) | {"location": {"latitude": lat, "longitude": lng}}

    return await _cache.get_or_set(key, fetch)


async def by_city(
    client: UpstreamClient, base: str, city: str, country: str, method: int, day: date, school: int = 0
) -> dict:
    key = ("city", city.casefold(), country.casefold(), method, school, day.isoformat())

    async def fetch():
        payload = await client.get_json(
            f"{base}/timingsByCity/{day.strftime('%d-%m-%Y')}",
            params={"city": city, "country": country, "method": method, "school": school},
        )
        return _normalize(payload) | {"location": {"city": city, "country": country}}

    return await _cache.get_or_set(key, fetch)


def clear_cache() -> None:
    _cache.clear()
