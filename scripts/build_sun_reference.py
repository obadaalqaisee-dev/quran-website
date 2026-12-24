#!/usr/bin/env python3
"""Build tests/fixtures/sun-events-jpl-de421.json: an independent reference for the prayer-time engine.

Needs (development only):  pip install skyfield skyfield-data
The events come from NASA/JPL's DE421 numerical ephemeris; nothing here is shared with assets/js/core/prayer-calc.js.
"""

from __future__ import annotations

import datetime as dt
import json
import math
from pathlib import Path
from zoneinfo import ZoneInfo

import skyfield_data
from skyfield import almanac
from skyfield.api import Loader, wgs84

OUT = Path(__file__).resolve().parents[1] / "tests" / "fixtures" / "sun-events-jpl-de421.json"
CITIES = json.loads(OUT.read_text(encoding="utf-8"))["cities"]  # name → [latitude, longitude, zone]
DATES = [
    "2026-03-20", "2026-06-21", "2026-09-23", "2026-12-21",  # equinoxes and solstices
    "2028-02-29", "2026-12-31", "2027-01-01",  # leap day, turn of the year
    "2026-03-29", "2026-11-01",  # daylight-saving changes in Europe and North America
]
EVENTS = ["noon", "sunrise", "sunset", "fajr18", "fajr15", "isha17", "isha15", "asr1", "asr2"]

load = Loader(skyfield_data.get_skyfield_data_path(), expire=False)
ts = load.timescale(builtin=True)
eph = load("de421.bsp")
SUN, EARTH = eph["sun"], eph["earth"]


def events(lat: float, lng: float, zone: str, date: str) -> list[int | None]:
    tz = ZoneInfo(zone)
    observer = EARTH + wgs84.latlon(lat, lng)
    start = dt.datetime.fromisoformat(date).replace(tzinfo=tz)
    end = start + dt.timedelta(days=1)
    transits = almanac.find_transits(observer, SUN, ts.from_datetime(start), ts.from_datetime(end))
    noon = transits[0]
    half = dt.timedelta(hours=12)
    before, after = ts.from_datetime(noon.utc_datetime() - half), ts.from_datetime(noon.utc_datetime() + half)

    def rising(altitude: float):
        t, real = almanac.find_risings(observer, SUN, before, noon, horizon_degrees=altitude)
        return t[0] if len(t) and real[0] else None

    def setting(altitude: float):
        t, real = almanac.find_settings(observer, SUN, noon, after, horizon_degrees=altitude)
        return t[0] if len(t) and real[0] else None

    def declination(t) -> float:
        return observer.at(t).observe(SUN).apparent().radec("date")[1].degrees

    def asr(shadow: int):
        t = noon
        for _ in range(6):
            t = setting(math.degrees(math.atan(1 / (shadow + math.tan(math.radians(abs(lat - declination(t))))))))
            if t is None:
                return None
        return t

    found = [
        noon, rising(-0.833), setting(-0.833), rising(-18), rising(-15), setting(-17), setting(-15), asr(1), asr(2)
    ]
    zero = dt.datetime.fromisoformat(date).replace(tzinfo=dt.UTC)
    return [None if t is None else int((t.utc_datetime() - zero).total_seconds()) for t in found]


def main() -> None:
    head = json.loads(OUT.read_text(encoding="utf-8"))
    rows = [[name, date, *events(*place, date)] for name, place in CITIES.items() for date in DATES]
    body = ",\n".join(json.dumps(r, separators=(",", ":")) for r in rows)
    OUT.write_text(
        "{\n" + "".join(f'"{k}": {json.dumps(head[k])},\n' for k in ("source", "events", "unit", "cities"))
        + f'"rows": [\n{body}\n]}}\n',
        encoding="utf-8",
    )
    print(f"{len(rows)} rows")


if __name__ == "__main__":
    main()
