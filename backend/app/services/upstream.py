"""HTTP client for third-party services.

SSRF protection: requests may only go to the hosts in ``ALLOWED_HOSTS``, and
URLs are built from configuration plus validated parameters. User input never
supplies a scheme, host or path segment.
"""

from __future__ import annotations

import asyncio
import logging
from urllib.parse import urlsplit

import httpx

from app.core.errors import APIError

log = logging.getLogger("app.upstream")

ALLOWED_HOSTS = frozenset({"api.aladhan.com", "www.mp3quran.net"})
MAX_REDIRECTS = 3
RETRY_STATUSES = frozenset({502, 503, 504})
RETRY_DELAY_SECONDS = 0.25
USER_AGENT = "quran-website-backend/1.0 (+https://obadaalqaisee-dev.github.io/quran-website/)"


class UpstreamClient:
    def __init__(self, timeout: float, transport: httpx.AsyncBaseTransport | None = None):
        self._client = httpx.AsyncClient(
            timeout=httpx.Timeout(timeout),
            headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
            # Redirects are followed by hand so that every hop is checked against the allow-list *before*
            # it is requested (httpx would otherwise request intermediate hops, e.g. an internal address).
            follow_redirects=False,
            transport=transport,
        )

    async def _get_with_retry(self, url: str, params: dict | None, host: str) -> httpx.Response:
        """One retry for a dropped connection or a transient 502/503/504. Timeouts are not retried: the visitor
        has already waited the full time limit, and the site has its own on-device fallback."""
        try:
            resp = await self._client.get(url, params=params)
            if resp.status_code not in RETRY_STATUSES:
                return resp
            log.info("Upstream %s answered %s; retrying once", host, resp.status_code)
        except httpx.TimeoutException:
            raise
        except httpx.TransportError as exc:
            log.info("Upstream %s connection failed (%s); retrying once", host, type(exc).__name__)
        await asyncio.sleep(RETRY_DELAY_SECONDS)
        return await self._client.get(url, params=params)

    async def get_json(self, url: str, params: dict | None = None) -> dict:
        host = urlsplit(url).hostname
        if urlsplit(url).scheme != "https" or host not in ALLOWED_HOSTS:
            raise APIError(500, "Upstream host not allowed.", "internal_error")
        try:
            resp = await self._get_with_retry(url, params, host)
            for _ in range(MAX_REDIRECTS):
                if not resp.is_redirect:
                    break
                target = resp.url.join(resp.headers.get("location", ""))
                if target.scheme != "https" or target.host not in ALLOWED_HOSTS:
                    log.warning("Upstream %s redirected to a host outside the allow-list", host)
                    raise APIError(502, "The upstream service redirected to an unexpected host.")
                resp = await self._client.get(target)
            else:
                if resp.is_redirect:
                    raise APIError(502, "The upstream service redirected too many times.")
        except httpx.TimeoutException as exc:
            log.warning("Upstream timeout: %s", host)
            raise APIError(504, "The upstream service did not respond in time.") from exc
        except httpx.HTTPError as exc:
            log.warning("Upstream connection error: %s (%s)", host, type(exc).__name__)
            raise APIError(502, "The upstream service is unavailable.") from exc
        # Redirects must not leave the allow-list either.
        if resp.url.host not in ALLOWED_HOSTS:
            raise APIError(502, "The upstream service redirected to an unexpected host.")
        if resp.status_code >= 400:
            log.warning("Upstream %s answered %s", host, resp.status_code)
            raise APIError(502, "The upstream service returned an error.")
        try:
            return resp.json()
        except ValueError as exc:
            raise APIError(502, "The upstream service returned invalid data.") from exc

    async def aclose(self) -> None:
        await self._client.aclose()
