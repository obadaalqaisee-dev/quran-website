#!/usr/bin/env python3
"""Build assets/data/cities.json (city search) and assets/data/zone-countries.json (country of a time zone).

Needs (development only):  pip install geonamescache==3.0.2 tzdata
Data: GeoNames (https://www.geonames.org), CC BY 4.0, through the geonamescache package; zone → country from the IANA
time-zone database (zone.tab). Rows are sorted by population: [name, latitude, longitude, zone index, country, [Arabic spellings]].
"""

from __future__ import annotations

import importlib.resources
import json
import re
import sys
from pathlib import Path

import geonamescache

DATA = Path(__file__).resolve().parents[1] / "assets" / "data"
OUT = DATA / "cities.json"
# Smaller towns are included where most visitors looking for prayer times live.
MUSLIM_MAJORITY = set(
    "AE AF AL AZ BD BF BH BN DJ DZ EG EH GM GN ID IQ IR JO KG KM KW KZ LB LY MA ML MR MV MY NE OM PK PS QA SA SD SL SN "
    "SO SY TD TJ TM TN TR UZ XK YE YT".split()
)
ARABIC = re.compile(r"^[\u0621-\u063A\u0641-\u064A\u064B-\u0652 \-]+$")  # Arabic letters only (no Persian/Urdu/Kurdish)
MARKS = re.compile(r"[\u064B-\u0652]")


def key(text: str) -> str:
    text = MARKS.sub("", text)
    return re.sub("[أإآ]", "ا", text).replace("ة", "ه").replace("ى", "ي")


def arabic_names(city: dict) -> list[str]:
    names: dict[str, str] = {}
    for alt in city["alternatenames"]:
        alt = alt.strip()
        if ARABIC.match(alt) and len(alt) > 1:
            names.setdefault(key(alt), MARKS.sub("", alt))
    return list(names.values())[:4]


def write_towns(path: Path) -> None:
    """Every place of 500 people or more as [latitude, longitude, zone], for scripts/build_zone_borders.mjs."""
    towns = geonamescache.GeonamesCache(min_city_population=500).get_cities().values()
    path.write_text(json.dumps([[c["latitude"], c["longitude"], c["timezone"]] for c in towns]), encoding="utf-8")


def main() -> None:
    cities = geonamescache.GeonamesCache(min_city_population=15000).get_cities().values()
    countries = geonamescache.GeonamesCache().get_countries()
    capitals = {(c["iso"], c["capital"]) for c in countries.values()}
    keep = [
        c for c in cities
        if c["population"] >= 75_000 or (c["population"] >= 25_000 and c["countrycode"] in MUSLIM_MAJORITY)
        or (c["countrycode"], c["name"]) in capitals
    ]
    keep.sort(key=lambda c: -c["population"])
    zones = sorted({c["timezone"] for c in keep})
    index = {z: i for i, z in enumerate(zones)}
    rows = []
    for c in keep:
        row = [c["name"], round(c["latitude"], 3), round(c["longitude"], 3), index[c["timezone"]], c["countrycode"]]
        if ar := arabic_names(c):
            row.append(ar)
        rows.append(row)
    tab = importlib.resources.files("tzdata") / "zoneinfo" / "zone.tab"
    zone_country = {}
    for line in tab.read_text(encoding="utf-8").splitlines():
        if line and not line.startswith("#"):
            country, _, zone = line.split("\t")[:3]
            zone_country[zone] = country
    data = {
        "source": "GeoNames (geonames.org), CC BY 4.0",
        "zones": zones, "cities": rows,
    }
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    # Small and always cached by the service worker: the country selects the calculation method, so it must never be missing.
    countries_out = json.dumps(dict(sorted(zone_country.items())), separators=(",", ":"))
    (DATA / "zone-countries.json").write_text(countries_out, encoding="utf-8")
    print(f"{len(rows)} cities, {len(zones)} zones, {OUT.stat().st_size // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--towns":
        write_towns(Path(sys.argv[2]))
    else:
        main()
