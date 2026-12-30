"""Community store: visitors' posts, videos, comments and likes for the reels page.

It is deliberately separate from the verified Quran database: its own SQLite file and video folder live in
``COMMUNITY_DIR`` (put that on a persistent disk). Nothing a visitor sends is public before the site owner
approves it, and the whole feature is off unless ``COMMUNITY_ADMIN_TOKEN`` is set.
"""

from __future__ import annotations

import re
import unicodedata
import uuid
from collections.abc import Iterable
from datetime import UTC, datetime, timedelta
from pathlib import Path

from sqlalchemy import DateTime, Integer, String, Text, create_engine, delete, event, func, select
from sqlalchemy.exc import IntegrityError, OperationalError
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

from app.core.errors import APIError

# The site's own reels (assets/js/data/reels.js); a test keeps the two lists equal.
SITE_REELS = frozenset(
    f"reel-{name}"
    for name in (
        "sharia",
        "firdaws",
        "tawheed-lesson",
        "knowledge",
        "no-regret",
        "tawbah",
        "recitation",
        "role-models",
        "jihad-conditions",
        "hearts-rest",
        "look-at-the-sky",
        "pray-1",
        "mercy",
        "pray-2",
        "within-yourself",
        "ease",
        "wudu",
        "near",
        "what-is-islam",
        "think-well",
        "musa",
        "muhammad",
        "al-aqsa",
        "fussilat",
        "shuara",
        "ahzab",
        "rectify",
        "adhkar-shield",
        "hope-and-repent",
        "save-yourselves",
        "la-ilaha",
        "christmas",
        "question-poem",
        "people-and-money",
        "ibn-al-wardi",
        "umar-letter",
        "umar-islam",
        "madinah",
        "abu-jahl",
        "history-seth",
        "history-noah",
        "backbiting",
        "second-chance",
        "seek-forgiveness",
        "forbid-wrong",
        "bidah-evidence",
        "bracelet",
        "merry-christmas",
        "pray-in-shoes",
        "zamzam",
        "women-recitation",
        "say-sorry",
        "utbah",
        "patched-cloak",
        "least-salawat",
        "after-adhan",
        "salaf-ramadan",
        "rich-or-poor",
        "not-emotions",
        "say-tawakkul",
        "sunrise-prayer",
        "now-questioned",
        "procrastination",
        "haram-income",
        "sleep-and-food",
        "never-said-no",
        "abu-talib",
    )
)

UPLOADING, PENDING, APPROVED = "uploading", "pending", "approved"
REPORTS_TO_HIDE = 3  # distinct reporters that send an approved item back to review
MAX_PENDING_POSTS = 5  # per device
MAX_PENDING_COMMENTS = 20  # per device
MAX_QUEUE = 1000  # everything waiting for review, all visitors together


class CommunityBase(DeclarativeBase):
    pass


def _now() -> datetime:
    return datetime.now(UTC).replace(tzinfo=None)


class Post(CommunityBase):
    __tablename__ = "posts"
    __table_args__ = {"sqlite_autoincrement": True}  # ids are never reused: likes and links stay unambiguous

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    owner: Mapped[str] = mapped_column(String(64), index=True)
    author: Mapped[str] = mapped_column(String(40))
    text: Mapped[str] = mapped_column(Text)
    video: Mapped[str | None] = mapped_column(String(64), nullable=True)  # file name in the videos folder
    video_bytes: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(12), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)


class Comment(CommunityBase):
    __tablename__ = "comments"
    __table_args__ = {"sqlite_autoincrement": True}

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    item: Mapped[str] = mapped_column(String(64), index=True)
    owner: Mapped[str] = mapped_column(String(64), index=True)
    author: Mapped[str] = mapped_column(String(40))
    text: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(12), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)


class Like(CommunityBase):
    __tablename__ = "likes"

    item: Mapped[str] = mapped_column(String(64), primary_key=True)
    owner: Mapped[str] = mapped_column(String(64), primary_key=True)


class Report(CommunityBase):
    __tablename__ = "reports"

    target: Mapped[str] = mapped_column(String(64), primary_key=True)  # "post-12" or "comment-7"
    owner: Mapped[str] = mapped_column(String(64), primary_key=True)


# Control characters and bidirectional overrides (used to disguise text) are dropped; joiners used by Arabic
# and Persian writing, and line breaks, are kept.
_UNSAFE = re.compile(r"[\x00-\x09\x0b-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069\ufeff]")


def clean_text(value: str, *, multiline: bool = True) -> str:
    text = _UNSAFE.sub("", unicodedata.normalize("NFC", value).replace("\r\n", "\n"))
    if multiline:
        return re.sub(r"\n{3,}", "\n\n", text).strip()
    return re.sub(r"\s+", " ", text).strip()


def video_type(head: bytes) -> str | None:
    """File extension from the file's own signature (the name and Content-Type sent are not trusted)."""
    if len(head) >= 12 and head[4:8] == b"ftyp":
        return "mp4"
    if head.startswith(b"\x1a\x45\xdf\xa3"):
        return "webm"
    return None


class CommunityStore:
    def __init__(self, directory: Path, max_total_bytes: int):
        self.videos = directory / "videos"
        self.videos.mkdir(parents=True, exist_ok=True)
        self.max_total_bytes = max_total_bytes
        self.engine = create_engine(
            f"sqlite:///{directory / 'community.sqlite3'}", connect_args={"check_same_thread": False, "timeout": 10}
        )

        @event.listens_for(self.engine, "connect")
        def _pragmas(conn, _):
            conn.execute("PRAGMA journal_mode=WAL")

        try:
            CommunityBase.metadata.create_all(self.engine)
        except OperationalError:  # another worker created the tables between the check and the CREATE
            CommunityBase.metadata.create_all(self.engine)
        self.session = sessionmaker(bind=self.engine, expire_on_commit=False)

    def close(self) -> None:
        self.engine.dispose()

    # ---------------------------------------------------------------- reading
    def feed(self, owner: str | None, before: int | None, limit: int) -> dict:
        with self.session() as db:
            visible = Post.status == APPROVED
            if owner:
                visible = visible | ((Post.owner == owner) & (Post.status == PENDING))
            query = select(Post).where(visible).order_by(Post.id.desc()).limit(limit + 1)
            if before:
                query = query.where(Post.id < before)
            rows = list(db.scalars(query))
            page = rows[:limit]
            items = [f"post-{p.id}" for p in page] + ([] if before else sorted(SITE_REELS))
            return {
                "posts": [self._post(p, owner) for p in page],
                "stats": self._stats(db, items, owner),
                "next": page[-1].id if len(rows) > limit else None,
            }

    @staticmethod
    def _post(p: Post, owner: str | None) -> dict:
        return {
            "id": f"post-{p.id}",
            "author": p.author,
            "text": p.text,
            "video": f"community/posts/{p.id}/video" if p.video else None,
            "status": p.status,
            "mine": p.owner == owner,
            "at": p.created_at.isoformat() + "Z",
        }

    @staticmethod
    def _comment(c: Comment, owner: str | None) -> dict:
        return {
            "id": c.id,
            "item": c.item,
            "author": c.author,
            "text": c.text,
            "status": c.status,
            "mine": c.owner == owner,
            "at": c.created_at.isoformat() + "Z",
        }

    @staticmethod
    def _stats(db: Session, items: Iterable[str], owner: str | None) -> dict:
        items = list(items)
        likes = dict(db.execute(select(Like.item, func.count()).where(Like.item.in_(items)).group_by(Like.item)).all())
        comments = dict(
            db.execute(
                select(Comment.item, func.count())
                .where(Comment.item.in_(items), Comment.status == APPROVED)
                .group_by(Comment.item)
            ).all()
        )
        mine = set(db.scalars(select(Like.item).where(Like.item.in_(items), Like.owner == owner))) if owner else set()
        return {i: {"likes": likes.get(i, 0), "comments": comments.get(i, 0), "liked": i in mine} for i in items}

    def _require_item(self, db: Session, item: str) -> None:
        if item in SITE_REELS:
            return
        match = re.fullmatch(r"post-(\d{1,12})", item)
        post = db.get(Post, int(match[1])) if match else None
        if post is None or post.status != APPROVED:
            raise APIError(404, "Unknown item.")

    def comments(self, item: str, owner: str | None) -> list[dict]:
        with self.session() as db:
            self._require_item(db, item)
            visible = Comment.status == APPROVED
            if owner:
                visible = visible | (Comment.owner == owner)
            rows = db.scalars(
                select(Comment).where(Comment.item == item, visible).order_by(Comment.id.desc()).limit(200)
            )
            return [self._comment(c, owner) for c in rows]

    def video_path(self, post_id: int, *, admin: bool) -> Path:
        with self.session() as db:
            post = db.get(Post, post_id)
            if post is None or not post.video or not (post.status == APPROVED or (admin and post.status == PENDING)):
                raise APIError(404, "Video not found.")
            path = self.videos / post.video
        if not path.is_file():
            raise APIError(404, "Video not found.")
        return path

    # ---------------------------------------------------------------- writing
    @staticmethod
    def _check_queue(db: Session, model, owner: str, limit: int) -> None:
        waiting = model.status != APPROVED
        mine = db.scalar(select(func.count()).select_from(model).where(waiting, model.owner == owner))
        everyone = db.scalar(select(func.count()).select_from(model).where(waiting))
        if mine >= limit or everyone >= MAX_QUEUE:
            raise APIError(429, "Too many items are waiting for review.", "review_queue_full")

    def create_post(self, owner: str, author: str, text: str, with_video: bool) -> dict:
        with self.session() as db:
            self._drop_abandoned(db)
            self._check_queue(db, Post, owner, MAX_PENDING_POSTS)
            post = Post(owner=owner, author=author, text=text, status=UPLOADING if with_video else PENDING)
            db.add(post)
            db.commit()
            return self._post(post, owner)

    def _drop_abandoned(self, db: Session) -> None:
        """Posts whose video never arrived."""
        old = Post.created_at < _now() - timedelta(days=1)
        db.execute(delete(Post).where(Post.status == UPLOADING, old))
        for part in self.videos.glob("*.part"):
            if part.stat().st_mtime < (datetime.now(UTC) - timedelta(days=1)).timestamp():
                part.unlink(missing_ok=True)
        db.commit()

    def upload_target(self, post_id: int, owner: str) -> Path:
        with self.session() as db:
            post = db.get(Post, post_id)
            if post is None or post.owner != owner or post.status != UPLOADING:
                raise APIError(404, "Post not found.")
            return self.videos / f"{uuid.uuid4().hex}.part"

    def remaining_bytes(self) -> int:
        with self.session() as db:
            used = db.scalar(select(func.coalesce(func.sum(Post.video_bytes), 0)))
        return self.max_total_bytes - used

    def attach_video(self, post_id: int, owner: str, part: Path, size: int, extension: str) -> dict:
        with self.session() as db:
            post = db.get(Post, post_id)
            if post is None or post.owner != owner or post.status != UPLOADING:
                raise APIError(404, "Post not found.")
            final = part.with_suffix(f".{extension}")
            part.replace(final)
            post.video, post.video_bytes, post.status = final.name, size, PENDING
            db.commit()
            return self._post(post, owner)

    def add_comment(self, item: str, owner: str, author: str, text: str) -> dict:
        with self.session() as db:
            self._require_item(db, item)
            self._check_queue(db, Comment, owner, MAX_PENDING_COMMENTS)
            comment = Comment(item=item, owner=owner, author=author, text=text, status=PENDING)
            db.add(comment)
            db.commit()
            return self._comment(comment, owner)

    def set_like(self, item: str, owner: str, liked: bool) -> dict:
        with self.session() as db:
            self._require_item(db, item)
            if liked:
                db.add(Like(item=item, owner=owner))
                try:
                    db.commit()
                except IntegrityError:  # already liked
                    db.rollback()
            else:
                db.execute(delete(Like).where(Like.item == item, Like.owner == owner))
                db.commit()
            return self._stats(db, [item], owner)[item]

    def report(self, kind: str, target_id: int, owner: str) -> None:
        with self.session() as db:
            row = db.get(Post if kind == "post" else Comment, target_id)
            if row is None or row.status != APPROVED:
                raise APIError(404, "Unknown item.")
            target = f"{kind}-{target_id}"
            db.add(Report(target=target, owner=owner))
            try:
                db.commit()
            except IntegrityError:  # already reported by this device
                db.rollback()
                return
            if db.scalar(select(func.count()).select_from(Report).where(Report.target == target)) >= REPORTS_TO_HIDE:
                row.status = PENDING
                db.commit()

    def remove(self, kind: str, target_id: int, owner: str | None) -> None:
        """Delete a post or comment; ``owner`` None means the site owner."""
        with self.session() as db:
            row = db.get(Post if kind == "post" else Comment, target_id)
            if row is None or (owner is not None and row.owner != owner):
                raise APIError(404, "Unknown item.")
            video = row.video if kind == "post" else None
            db.execute(delete(Report).where(Report.target == f"{kind}-{target_id}"))
            if kind == "post":
                db.execute(delete(Like).where(Like.item == f"post-{target_id}"))
                db.execute(delete(Comment).where(Comment.item == f"post-{target_id}"))
            db.delete(row)
            db.commit()
        if video:
            (self.videos / video).unlink(missing_ok=True)

    # ---------------------------------------------------------------- moderation
    def queue(self) -> dict:
        with self.session() as db:
            posts = db.scalars(select(Post).where(Post.status == PENDING).order_by(Post.id).limit(50))
            comments = db.scalars(select(Comment).where(Comment.status == PENDING).order_by(Comment.id).limit(100))
            return {
                "posts": [self._post(p, None) for p in posts],
                "comments": [self._comment(c, None) for c in comments],
            }

    def approve(self, kind: str, target_id: int) -> None:
        with self.session() as db:
            row = db.get(Post if kind == "post" else Comment, target_id)
            if row is None or row.status != PENDING:
                raise APIError(404, "Unknown item.")
            row.status = APPROVED
            db.execute(delete(Report).where(Report.target == f"{kind}-{target_id}"))  # reports were reviewed
            db.commit()
