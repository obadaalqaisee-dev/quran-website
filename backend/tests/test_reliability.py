"""Upstream retry, stale fallback, health status, and the calculation methods the site offers."""

from __future__ import annotations

import asyncio

import httpx
import pytest

from app.core.cache import TTLCache
from app.core.errors import APIError
from app.db.session import get_db
from app.services import upstream as upstream_module
from tests.conftest import ALADHAN_PAYLOAD

URL = "/api/v1/prayer-times?latitude=31.95&longitude=35.91&date=2026-12-24"


@pytest.fixture(autouse=True)
def no_delay(monkeypatch):
    monkeypatch.setattr(upstream_module, "RETRY_DELAY_SECONDS", 0)


@pytest.mark.parametrize("first", [502, 503, 504, "drop"])
def test_transient_upstream_failure_is_retried_once(client, upstream, first):
    def handler(request):
        if len(upstream.requests) == 1:
            if first == "drop":
                raise httpx.ConnectError("reset")
            return httpx.Response(first)
        return httpx.Response(200, json=ALADHAN_PAYLOAD)

    upstream.handler = handler
    assert client.get(URL).status_code == 200
    assert len(upstream.requests) == 2


@pytest.mark.parametrize(("status", "calls"), [(503, 2), (404, 1), (500, 1)])
def test_permanent_upstream_failure_is_reported_without_more_retries(client, upstream, status, calls):
    upstream.handler = lambda request: httpx.Response(status)
    assert client.get(URL).status_code == 502
    assert len(upstream.requests) == calls


def test_timeouts_are_not_retried(client, upstream):
    def handler(request):
        raise httpx.ReadTimeout("slow")

    upstream.handler = handler
    assert client.get(URL).status_code == 504
    assert len(upstream.requests) == 1


def test_expired_value_replaces_a_failed_refresh_only_inside_the_stale_window():
    async def good():
        return "times"

    async def bad():
        raise APIError(502, "down")

    async def run(cache):
        assert await cache.get_or_set("k", good) == "times"
        return await cache.get_or_set("k", bad)

    assert asyncio.run(run(TTLCache(ttl_seconds=-1, stale_seconds=60))) == "times"
    with pytest.raises(APIError):
        asyncio.run(run(TTLCache(ttl_seconds=-1)))


@pytest.mark.parametrize("method", [0, 6, 7])
def test_methods_the_site_does_not_offer_are_refused(client, upstream, method):
    assert client.get(f"{URL}&method={method}").status_code == 422
    assert upstream.requests == []


@pytest.mark.parametrize("date", ["1999-12-31", "2101-01-01"])
def test_dates_out_of_range_are_refused(client, upstream, date):
    assert client.get("/api/v1/prayer-times", params={"latitude": 1, "longitude": 1, "date": date}).status_code == 422
    assert upstream.requests == []


def test_health_is_503_when_the_database_is_unavailable(client):
    class Broken:
        def execute(self, *_):
            raise RuntimeError("no such table: surahs")

    client.app.dependency_overrides[get_db] = lambda: Broken()
    try:
        r = client.get("/api/v1/health")
    finally:
        client.app.dependency_overrides.pop(get_db)
    assert r.status_code == 503
    assert r.json()["status"] == "degraded"
    assert "surahs" not in r.text
