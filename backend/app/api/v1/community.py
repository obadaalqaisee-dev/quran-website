"""Community API of the reels page: posts, videos, comments, likes, reports and the owner's review.

There are no accounts. A device identifies itself with a random token it made (``X-Device-Token``); only the
token's SHA-256 is stored, so a visitor can delete their own items and like once. Review calls need
``X-Admin-Token``. Every endpoint except the status answers 404 while the feature is off.
"""

from __future__ import annotations

import hashlib
import hmac
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Header, Path, Query, Request
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field, field_validator
from starlette.concurrency import run_in_threadpool

from app.core.errors import APIError
from app.services.community import CommunityStore, clean_text, video_type

router = APIRouter(prefix="/community", tags=["community"])

Kind = Literal["post", "comment"]
ItemId = Annotated[str, Path(pattern=r"^(reel-[a-z0-9-]{1,40}|post-\d{1,12})$")]
RowId = Annotated[int, Path(ge=1, le=10**12)]


def _store(request: Request) -> CommunityStore:
    store = getattr(request.app.state, "community", None)
    if store is None:
        raise APIError(404, "The community is not enabled on this server.", "community_disabled")
    return store


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _viewer(x_device_token: Annotated[str | None, Header(pattern=r"^[0-9a-f]{64}$")] = None) -> str | None:
    return _hash(x_device_token) if x_device_token else None


def _writer(request: Request, viewer: Annotated[str | None, Depends(_viewer)]) -> str:
    if viewer is None:
        raise APIError(401, "A device token is required.", "device_token_required")
    client = request.client.host if request.client else "unknown"
    limit = request.app.state.settings.community_writes_per_window
    allowed, _, retry = request.app.state.limiter.hit(f"community:{client}", limit)
    if not allowed:
        raise APIError(429, "Too many requests. Please slow down.", headers={"Retry-After": str(int(retry) + 1)})
    return viewer


def _admin(request: Request, x_admin_token: Annotated[str | None, Header(max_length=256)] = None) -> None:
    client = request.client.host if request.client else "unknown"
    expected = request.app.state.settings.community_admin_token.get_secret_value()
    if not hmac.compare_digest(_hash(x_admin_token or ""), _hash(expected)):
        # Guessing is slowed per address; a correct token is never counted.
        allowed, _, _ = request.app.state.limiter.hit(f"community-admin:{client}", 10)
        raise APIError(401 if allowed else 429, "Wrong review key.", "wrong_admin_token")


Store = Annotated[CommunityStore, Depends(_store)]
Viewer = Annotated[str | None, Depends(_viewer)]
Writer = Annotated[str, Depends(_writer)]


class CommentIn(BaseModel):
    author: str = Field(max_length=40)
    text: str = Field(max_length=500)

    @field_validator("author")
    @classmethod
    def _author(cls, value: str) -> str:
        return clean_text(value, multiline=False)

    @field_validator("text")
    @classmethod
    def _text(cls, value: str) -> str:
        value = clean_text(value)
        if not value:
            raise ValueError("The text is empty.")
        return value


class PostIn(BaseModel):
    author: str = Field(max_length=40)
    text: str = Field(max_length=1000)
    with_video: bool = False

    @field_validator("author")
    @classmethod
    def _author(cls, value: str) -> str:
        return clean_text(value, multiline=False)

    @field_validator("text")
    @classmethod
    def _text(cls, value: str) -> str:
        return clean_text(value)


@router.get("", summary="Whether visitors can post here, and the video size limit")
def status(request: Request):
    settings = request.app.state.settings
    enabled = getattr(request.app.state, "community", None) is not None
    return {"data": {"enabled": enabled, "max_video_mb": settings.community_max_video_mb}}


@router.get("/feed", summary="Approved posts (and this device's own waiting posts) with like and comment counts")
def feed(
    store: Store,
    viewer: Viewer,
    before: Annotated[int | None, Query(ge=1, le=10**12)] = None,
    limit: Annotated[int, Query(ge=1, le=50)] = 20,
):
    return {"data": store.feed(viewer, before, limit)}


@router.post("/posts", status_code=201, summary="Create a post; it is public once approved")
def create_post(store: Store, writer: Writer, post: PostIn):
    if not post.text and not post.with_video:
        raise APIError(422, "Write something or add a video.", "validation_error")
    return {"data": store.create_post(writer, post.author, post.text, post.with_video)}


@router.put("/posts/{post_id}/video", summary="Upload the video of a new post (raw MP4 or WebM body)")
async def upload_video(request: Request, store: Store, writer: Writer, post_id: RowId):
    limit = request.app.state.settings.community_max_video_mb * 1024 * 1024
    declared = request.headers.get("content-length", "")
    if declared.isdigit() and int(declared) > limit:
        raise APIError(413, "The video is too large.", "video_too_large")
    part = await run_in_threadpool(store.upload_target, post_id, writer)
    room = await run_in_threadpool(store.remaining_bytes)
    size, head = 0, b""
    try:
        with part.open("wb") as out:
            async for chunk in request.stream():
                size += len(chunk)
                if size > limit:
                    raise APIError(413, "The video is too large.", "video_too_large")
                if size > room:
                    raise APIError(507, "The server has no room for more videos.", "storage_full")
                if len(head) < 16:
                    head += chunk[:16]
                await run_in_threadpool(out.write, chunk)
        extension = video_type(head)
        if extension is None:
            raise APIError(415, "Only MP4 and WebM videos are accepted.", "unsupported_video")
        return {"data": await run_in_threadpool(store.attach_video, post_id, writer, part, size, extension)}
    finally:
        part.unlink(missing_ok=True)  # already renamed on success


def _video_response(path) -> FileResponse:
    media_type = "video/mp4" if path.suffix == ".mp4" else "video/webm"
    return FileResponse(path, media_type=media_type)  # answers range requests


@router.get("/posts/{post_id}/video", summary="The video of an approved post")
def video(store: Store, post_id: RowId):
    response = _video_response(store.video_path(post_id, admin=False))
    response.headers["Cache-Control"] = "public, max-age=3600"
    return response


@router.get("/items/{item}/comments", summary="Comments of a reel or post, newest first")
def comments(store: Store, viewer: Viewer, item: ItemId):
    return {"data": store.comments(item, viewer)}


@router.post("/items/{item}/comments", status_code=201, summary="Comment; it is public once approved")
def add_comment(store: Store, writer: Writer, item: ItemId, comment: CommentIn):
    return {"data": store.add_comment(item, writer, comment.author, comment.text)}


@router.put("/items/{item}/like", summary="Like a reel or post")
def like(store: Store, writer: Writer, item: ItemId):
    return {"data": store.set_like(item, writer, True)}


@router.delete("/items/{item}/like", summary="Remove a like")
def unlike(store: Store, writer: Writer, item: ItemId):
    return {"data": store.set_like(item, writer, False)}


@router.post("/{kind}/{row_id}/report", summary="Report a post or comment to the site owner")
def report(store: Store, writer: Writer, kind: Kind, row_id: RowId):
    store.report(kind, row_id, writer)
    return {"data": {"ok": True}}


@router.delete("/{kind}/{row_id}", summary="Delete your own post or comment")
def delete_own(store: Store, writer: Writer, kind: Kind, row_id: RowId):
    store.remove(kind, row_id, writer)
    return {"data": {"ok": True}}


# ------------------------------------------------------------------ the owner's review
@router.get("/review", dependencies=[Depends(_store), Depends(_admin)], summary="Items waiting for review")
def review_queue(store: Store):
    return {"data": store.queue()}


@router.get("/review/posts/{post_id}/video", dependencies=[Depends(_store), Depends(_admin)])
def review_video(store: Store, post_id: RowId):
    response = _video_response(store.video_path(post_id, admin=True))
    response.headers["Cache-Control"] = "no-store"
    return response


@router.post("/review/{kind}/{row_id}/approve", dependencies=[Depends(_store), Depends(_admin)])
def approve(store: Store, kind: Kind, row_id: RowId):
    store.approve(kind, row_id)
    return {"data": {"ok": True}}


@router.delete("/review/{kind}/{row_id}", dependencies=[Depends(_store), Depends(_admin)])
def reject(store: Store, kind: Kind, row_id: RowId):
    store.remove(kind, row_id, None)
    return {"data": {"ok": True}}
