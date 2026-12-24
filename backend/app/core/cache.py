"""A small async-safe TTL cache for upstream responses."""

from __future__ import annotations

import asyncio
import time
from collections import OrderedDict
from collections.abc import Awaitable, Callable
from typing import Any


class TTLCache:
    def __init__(self, ttl_seconds: float, max_items: int = 2048, stale_seconds: float = 0):
        self.ttl = ttl_seconds
        self.stale = stale_seconds  # how long an expired value may still replace a failed refresh
        self.max_items = max_items
        self._data: OrderedDict[Any, tuple[float, Any]] = OrderedDict()
        self._locks: dict[Any, asyncio.Lock] = {}

    def get(self, key):
        item = self._data.get(key)
        if item is None:
            return None
        expires, value = item
        if expires < time.monotonic():
            if expires + self.stale < time.monotonic():
                self._data.pop(key, None)
            return None
        self._data.move_to_end(key)
        return value

    def set(self, key, value) -> None:
        self._data[key] = (time.monotonic() + self.ttl, value)
        self._data.move_to_end(key)
        while len(self._data) > self.max_items:
            self._data.popitem(last=False)

    def get_stale(self, key):
        """An expired value still inside the stale window (used only when a refresh fails), or None."""
        item = self._data.get(key)
        return item[1] if item and item[0] + self.stale >= time.monotonic() else None

    async def get_or_set(self, key, factory: Callable[[], Awaitable[Any]]):
        """Return a cached value, computing it once even under concurrent requests.

        When computing fails and an expired value is still inside the stale window, that value is returned."""
        cached = self.get(key)
        if cached is not None:
            return cached
        lock = self._locks.setdefault(key, asyncio.Lock())
        try:
            async with lock:
                cached = self.get(key)
                if cached is None:
                    try:
                        cached = await factory()
                    except Exception:
                        cached = self.get_stale(key)
                        if cached is None:
                            raise
                    else:
                        self.set(key, cached)
        finally:
            # Also when the factory fails: otherwise every failing key would leave a lock behind for ever.
            if self._locks.get(key) is lock and not lock.locked():
                self._locks.pop(key, None)
        return cached

    def __len__(self) -> int:
        return len(self._data)

    def clear(self) -> None:
        self._data.clear()
