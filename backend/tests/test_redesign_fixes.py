"""Regression tests for the defects fixed by the redesign audit (docs/prayer_times_accuracy_audit.md)."""

from __future__ import annotations

import asyncio
import copy

import httpx
import pytest

from app.core.cache import TTLCache
from app.core.errors import APIError
from app.services import prayer as prayer_service
from app.services.upstream import UpstreamClient
from tests.conftest import ALADHAN_PAYLOAD


def body(r):
    return r.json()


# ---------------------------------------------------------------- prayer-time validation
@pytest.mark.parametrize(
    "timings",
    [
        {"Fajr": "05:36", "Sunrise": "07:08", "Dhuhr": "12:22", "Asr": "15:16", "Maghrib": "17:35"},  # no Isha
        {"Fajr": "5:36", "Sunrise": "07:08", "Dhuhr": "12:22", "Asr": "15:16", "Maghrib": "17:35", "Isha": "19:05"},
        {"Fajr": "05:36", "Sunrise": "07:08", "Dhuhr": "15:16", "Asr": "12:22", "Maghrib": "17:35", "Isha": "19:05"},
        {"Fajr": "25:00", "Sunrise": "07:08", "Dhuhr": "12:22", "Asr": "15:16", "Maghrib": "17:35", "Isha": "19:05"},
        {"Fajr": "--:--", "Sunrise": "07:08", "Dhuhr": "12:22", "Asr": "15:16", "Maghrib": "17:35", "Isha": "19:05"},
    ],
)
def test_malformed_or_out_of_order_timings_are_never_relayed(client, upstream, timings):
    payload = copy.deepcopy(ALADHAN_PAYLOAD)
    payload["data"]["timings"] = timings
    upstream.handler = lambda request: httpx.Response(200, json=payload)
    r = client.get("/api/v1/prayer-times", params={"latitude": 3, "longitude": 3, "date": "2026-11-19"})
    assert r.status_code == 502


def test_sunset_after_midnight_is_valid():
    day = {"Fajr": "02:04", "Sunrise": "02:55", "Dhuhr": "13:30", "Asr": "18:23", "Maghrib": "00:04", "Isha": "00:52"}
    assert prayer_service.valid_timings(day)  # Reykjavik, 21 June
    assert not prayer_service.valid_timings(day | {"Maghrib": "09:00"})


def test_isha_after_midnight_is_valid():
    t = {"Fajr": "01:40", "Sunrise": "04:43", "Dhuhr": "13:02", "Asr": "17:25", "Maghrib": "21:22", "Isha": "00:10"}
    assert prayer_service.valid_timings(t)


def test_default_date_is_utc_today(client, upstream):
    from datetime import UTC, datetime

    assert client.get("/api/v1/prayer-times", params={"latitude": 4, "longitude": 4}).status_code == 200
    assert upstream.requests[-1].url.path == f"/v1/timings/{datetime.now(UTC).date().strftime('%d-%m-%Y')}"


# ---------------------------------------------------------------- redirects are checked hop by hop
def _client(handler):
    return UpstreamClient(timeout=5, transport=httpx.MockTransport(handler))


def test_redirect_to_internal_host_is_refused_before_it_is_requested():
    seen = []

    def handler(request):
        seen.append(str(request.url))
        if request.url.host == "api.aladhan.com":
            return httpx.Response(302, headers={"location": "http://169.254.169.254/latest/meta-data"})
        return httpx.Response(200, json={"secret": True})

    async def run():
        c = _client(handler)
        try:
            with pytest.raises(APIError) as err:
                await c.get_json("https://api.aladhan.com/v1/timings/01-01-2026")
            assert err.value.status_code == 502
        finally:
            await c.aclose()

    asyncio.run(run())
    assert seen == ["https://api.aladhan.com/v1/timings/01-01-2026"], "the internal address was never contacted"


def test_redirect_within_allow_list_is_followed_and_loops_are_bounded():
    def ok(request):
        if request.url.path == "/old":
            return httpx.Response(301, headers={"location": "/v1/new"})
        return httpx.Response(200, json={"ok": True})

    def loop(request):
        return httpx.Response(302, headers={"location": "https://api.aladhan.com/again"})

    async def run():
        c = _client(ok)
        assert await c.get_json("https://api.aladhan.com/old") == {"ok": True}
        await c.aclose()
        c = _client(loop)
        with pytest.raises(APIError):
            await c.get_json("https://api.aladhan.com/start")
        await c.aclose()

    asyncio.run(run())


# ---------------------------------------------------------------- TTL cache lifecycle
def test_failed_factories_do_not_leak_locks_and_size_is_bounded():
    cache = TTLCache(ttl_seconds=60, max_items=10)

    async def fail():
        raise RuntimeError("upstream down")

    async def run():
        for i in range(50):
            with pytest.raises(RuntimeError):
                await cache.get_or_set(("k", i), fail)
        for i in range(50):
            await cache.get_or_set(("v", i), lambda i=i: asyncio.sleep(0, result=i))

    asyncio.run(run())
    assert cache._locks == {}
    assert len(cache) == 10


def test_expired_entries_are_recomputed():
    cache = TTLCache(ttl_seconds=-1, max_items=10)
    calls = []

    async def factory():
        calls.append(1)
        return len(calls)

    async def run():
        assert await cache.get_or_set("a", factory) == 1
        assert await cache.get_or_set("a", factory) == 2

    asyncio.run(run())
