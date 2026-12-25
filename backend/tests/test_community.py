"""Community API: off by default, nothing public before review, ownership, limits and upload validation."""

from __future__ import annotations

import re

import pytest
from pydantic import ValidationError

from app.core.config import REPO_ROOT, Settings
from app.services import community as service

ADMIN = "test-admin-token-0123456789"
A = {"X-Device-Token": "a" * 64}
B = {"X-Device-Token": "b" * 64}
OWNER = {"X-Admin-Token": ADMIN}
MP4 = b"\x00\x00\x00\x18ftypmp42" + b"\x00" * 2000
API = "/api/v1/community"


@pytest.fixture
def make_api(make_client, tmp_path):
    def factory(**overrides):
        base = dict(community_admin_token=ADMIN, community_dir=tmp_path / "c", community_writes_per_window=1000)
        return make_client(**{**base, **overrides})

    return factory


@pytest.fixture
def api(make_api):
    return make_api()


def post(api, text="نص", headers=A, **extra):
    return api.post(f"{API}/posts", json={"author": "زائر", "text": text, **extra}, headers=headers)


def approve(api, item):
    kind, _, number = item.partition("-")
    return api.post(f"{API}/review/{kind}/{number}/approve", headers=OWNER)


def test_off_by_default(client):
    assert client.get(API).json()["data"]["enabled"] is False
    assert client.get(f"{API}/feed").status_code == 404
    assert client.get(f"{API}/review", headers=OWNER).status_code == 404
    assert post(client).status_code == 404


def test_short_admin_token_is_refused():
    with pytest.raises(ValidationError):
        Settings(community_admin_token="short")
    assert Settings(community_admin_token="").community_admin_token is None


def test_site_reels_match_the_website():
    js = (REPO_ROOT / "assets/js/data/reels.js").read_text(encoding="utf-8")
    assert set(re.findall(r"id: '(reel-[a-z0-9-]+)'", js)) == service.SITE_REELS


def test_post_is_private_until_approved(api):
    created = post(api, "منشور\u202e مخفي\x00")
    assert created.status_code == 201
    item = created.json()["data"]
    assert item["text"] == "منشور مخفي" and item["status"] == "pending"
    assert [p["id"] for p in api.get(f"{API}/feed", headers=A).json()["data"]["posts"]] == [item["id"]]
    assert api.get(f"{API}/feed", headers=B).json()["data"]["posts"] == []
    assert api.put(f"{API}/items/{item['id']}/like", headers=B).status_code == 404
    assert approve(api, item["id"]).status_code == 200
    seen = api.get(f"{API}/feed", headers=B).json()["data"]["posts"]
    assert seen[0]["id"] == item["id"] and seen[0]["mine"] is False
    assert "owner" not in seen[0]


def test_comments_and_likes(api):
    url = f"{API}/items/reel-sharia"
    c = api.post(f"{url}/comments", json={"author": "", "text": "جزاكم الله خيرا"}, headers=A)
    assert c.status_code == 201
    cid = c.json()["data"]["id"]
    assert len(api.get(f"{url}/comments", headers=A).json()["data"]) == 1
    assert api.get(f"{url}/comments", headers=B).json()["data"] == []
    approve(api, f"comment-{cid}")
    assert api.get(f"{url}/comments").json()["data"][0]["text"] == "جزاكم الله خيرا"
    assert api.put(f"{url}/like", headers=A).json()["data"]["likes"] == 1
    assert api.put(f"{url}/like", headers=A).json()["data"]["likes"] == 1  # once per device
    assert api.put(f"{url}/like", headers=B).json()["data"] == {"likes": 2, "comments": 1, "liked": True}
    assert api.delete(f"{url}/like", headers=A).json()["data"]["likes"] == 1
    assert api.put(f"{API}/items/reel-unknown/like", headers=A).status_code == 404
    assert api.delete(f"{API}/comment/{cid}", headers=B).status_code == 404  # not theirs
    assert api.delete(f"{API}/comment/{cid}", headers=A).status_code == 200


@pytest.mark.parametrize("text", ["", "   ", "x" * 501])
def test_bad_comments_are_refused(api, text):
    body = {"author": "a", "text": text}
    assert api.post(f"{API}/items/reel-sharia/comments", json=body, headers=A).status_code == 422


def test_writing_needs_a_device_token(api):
    assert post(api, headers={}).status_code == 401
    assert post(api, headers={"X-Device-Token": "nope"}).status_code == 422


def test_video_flow(api, tmp_path):
    item = post(api, "", with_video=True).json()["data"]["id"]
    number = item.split("-")[1]
    url = f"{API}/posts/{number}/video"
    assert api.get(f"{API}/review", headers=OWNER).json()["data"]["posts"] == []  # still uploading
    assert api.put(url, content=MP4, headers=B).status_code == 404
    assert api.put(url, content=b"<html>not a video</html>", headers=A).json()["error"]["code"] == "unsupported_video"
    assert api.put(url, content=MP4, headers=A).status_code == 200
    assert api.get(url).status_code == 404  # not public yet
    assert api.get(f"{API}/review/posts/{number}/video", headers=OWNER).content == MP4
    assert api.get(f"{API}/review/posts/{number}/video").status_code == 401
    approve(api, item)
    part = api.get(url, headers={"Range": "bytes=4-7"})
    assert part.status_code == 206 and part.content == b"ftyp"
    assert part.headers["content-type"] == "video/mp4" and part.headers["x-content-type-options"] == "nosniff"
    assert api.delete(f"{API}/post/{number}", headers=A).status_code == 200
    assert list((tmp_path / "c" / "videos").iterdir()) == []


def test_video_size_and_storage_limits(make_api, tmp_path):
    big = MP4 + b"\x00" * (1024 * 1024)
    api = make_api(community_max_video_mb=1)
    number = post(api, with_video=True).json()["data"]["id"].split("-")[1]
    assert api.put(f"{API}/posts/{number}/video", content=big, headers=A).status_code == 413
    # Without a Content-Length the limit is enforced while reading.
    assert api.put(f"{API}/posts/{number}/video", content=iter([big]), headers=A).status_code == 413
    full = make_api(community_max_total_mb=1, community_max_video_mb=5, community_dir=tmp_path / "full")
    number = post(full, with_video=True).json()["data"]["id"].split("-")[1]
    assert full.put(f"{API}/posts/{number}/video", content=big, headers=A).status_code == 507
    assert list((tmp_path / "full" / "videos").iterdir()) == []


def test_reports_send_an_item_back_to_review(api):
    item = post(api).json()["data"]["id"]
    approve(api, item)
    url = f"{API}/post/{item.split('-')[1]}/report"
    for _ in range(3):
        api.post(url, headers=A)  # one device counts once
    assert len(api.get(f"{API}/feed").json()["data"]["posts"]) == 1
    for letter in "bc":
        assert api.post(url, headers={"X-Device-Token": letter * 64}).status_code == 200
    assert api.get(f"{API}/feed").json()["data"]["posts"] == []
    assert api.get(f"{API}/review", headers=OWNER).json()["data"]["posts"][0]["id"] == item


def test_review_needs_the_admin_token_and_guessing_is_slowed(api):
    codes = [api.get(f"{API}/review", headers={"X-Admin-Token": f"guess{i}"}).status_code for i in range(12)]
    assert codes[0] == 401 and codes[-1] == 429
    assert api.get(f"{API}/review", headers=OWNER).status_code == 200


def test_reject_deletes(api):
    item = post(api).json()["data"]["id"]
    assert api.delete(f"{API}/review/post/{item.split('-')[1]}", headers=OWNER).status_code == 200
    assert api.get(f"{API}/feed", headers=A).json()["data"]["posts"] == []


def test_queue_and_write_limits(make_api, tmp_path):
    api = make_api()
    assert [post(api).status_code for _ in range(6)] == [201] * 5 + [429]
    slow = make_api(community_writes_per_window=2, community_dir=tmp_path / "slow")
    codes = [slow.put(f"{API}/items/reel-sharia/like", headers=A).status_code for _ in range(3)]
    assert codes == [200, 200, 429]


def test_feed_pages(api):
    for i in range(3):
        approve(api, post(api, f"p{i}").json()["data"]["id"])
    first = api.get(f"{API}/feed?limit=2").json()["data"]
    assert [p["text"] for p in first["posts"]] == ["p2", "p1"]
    second = api.get(f"{API}/feed?limit=2&before={first['next']}").json()["data"]
    assert [p["text"] for p in second["posts"]] == ["p0"] and second["next"] is None


def test_cors_allows_writing_from_the_site_only_when_enabled(api, client):
    ask = {
        "Origin": "https://obadaalqaisee-dev.github.io",
        "Access-Control-Request-Method": "PUT",
        "Access-Control-Request-Headers": "x-device-token,content-type",
    }
    assert api.options(f"{API}/items/reel-sharia/like", headers=ask).status_code == 200
    assert client.options(f"{API}/items/reel-sharia/like", headers=ask).status_code == 400
