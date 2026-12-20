#!/usr/bin/env python3
"""Build the tajweed annotation layer for the verified Uthmani text (assets/data/tajweed/).

Source of the rules: the "quran-tajweed" edition of api.alquran.cloud (Hafs), which marks rules inline as
``[rule[letters]`` / ``[rule:id[letters]``. Its text is *not* the verified text (it inserts tatweel before dagger
alif, omits some small signs and the leading Basmala), so it is never displayed. Instead each rule span is
transferred onto the verified text (backend/app/data/ayahs.json.gz) by character alignment, and kept only if

  1. the base letters (letters without diacritics/tatweel) of the span are identical in both texts, and
  2. the span contains a letter the rule requires (e.g. qalqalah: ق ط ب ج د
  hamzat al-wasl: ٱ).

Spans that fail either check are dropped (shown uncoloured) and counted in the report. The verified text itself is
never modified: the output holds only [start, end, rule] offsets (Unicode code points) into it.

Usage:  python3 scripts/build_tajweed.py <dir with alquran.cloud surah JSON files 1.json…114.json>
"""
from __future__ import annotations

import difflib
import gzip
import hashlib
import json
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "data" / "tajweed"

# alquran.cloud rule letters → rule ids used by the site (features/tajweed.js holds the colours and explanations).
RULES = {
    "h": "hamzat_wasl", "s": "silent", "l": "lam_shamsiyyah",
    "n": "madd_2", "p": "madd_246", "m": "madd_6", "o": "madd_muttasil",
    "q": "qalqalah", "c": "ikhfa_shafawi", "f": "ikhfa", "w": "idgham_shafawi", "i": "iqlab",
    "a": "idgham_ghunnah", "u": "idgham_no_ghunnah", "d": "idgham_mutajanisayn", "b": "idgham_mutaqaribayn",
    "g": "ghunnah",
}
# A letter (or sign) the span must contain for the rule to make sense on the verified text.
REQUIRED = {
    "hamzat_wasl": set("ٱ"), "lam_shamsiyyah": set("ل"), "qalqalah": set("قطبجد"),
    "iqlab": set("نۢمۭ") | set("ًٌٍ"),
    "ghunnah": set("نم"),
    "madd_2": set("اوىيٰۦۥٓ"), "madd_246": set("اوىيٰۦۥٓ"), "madd_6": set("اوىيٰۦۥٓ"),
    "madd_muttasil": set("اوىيٰۦۥٓ"), "madd_munfasil": set("اوىيٰۦۥٓ"),
}
MARK = re.compile(r"\[([a-z])(?::\d+)?\[([^\]]*)\]")


def parse(marked: str):
    """Marked text → (plain text, [(start, end, rule)]) with offsets in the plain text."""
    plain, spans, pos, i = [], [], 0, 0
    for m in MARK.finditer(marked):
        plain.append(marked[i:m.start()])
        pos += m.start() - i
        rule = RULES.get(m.group(1))
        if rule and m.group(2):
            spans.append((pos, pos + len(m.group(2)), rule))
        plain.append(m.group(2))
        pos += len(m.group(2))
        i = m.end()
    plain.append(marked[i:])
    return "".join(plain), spans


def base(s: str) -> str:
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn" and ch not in "\u0640 ")


def transfer(src: str, dst: str, spans):
    sm = difflib.SequenceMatcher(None, src, dst, autojunk=False)
    mapping = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            mapping[blk.a + k] = blk.b + k
    kept, dropped = [], Counter()
    for start, end, rule in spans:
        inside = [mapping[j] for j in range(start, end) if j in mapping]
        if not inside:
            dropped[rule] += 1
            continue
        a, b = min(inside), max(inside) + 1
        if base(src[start:end]) != base(dst[a:b]):
            dropped[rule] += 1
            continue
        req = REQUIRED.get(rule)
        if req and not (set(dst[a:b]) & req):
            dropped[rule] += 1
            continue
        kept.append([a, b, rule])
    return kept, dropped


def read_dataset() -> bytes:
    with gzip.open(ROOT / "backend/app/data/ayahs.json.gz") as f:
        return f.read()


def main(src_dir: str) -> None:
    raw = read_dataset()
    rows = json.loads(raw)["rows"]
    verified = {(r[1], r[2]): r[3] for r in rows}
    OUT.mkdir(parents=True, exist_ok=True)
    total, kept_n, dropped_all = 0, 0, Counter()
    by_rule = Counter()
    manifest = {}
    for n in range(1, 115):
        ayahs = json.loads(Path(src_dir, f"{n}.json").read_text(encoding="utf-8"))["ayahs"]
        out = {}
        for a in ayahs:
            plain, spans = parse(a["text"])
            dst = verified[(n, a["numberInSurah"])]
            kept, dropped = transfer(plain, dst, spans)
            total += len(spans)
            kept_n += len(kept)
            dropped_all += dropped
            by_rule.update(r for _, _, r in kept)
            if kept:
                out[str(a["numberInSurah"])] = kept
        text = json.dumps(out, separators=(",", ":"), ensure_ascii=False)
        (OUT / f"{n}.json").write_text(text, encoding="utf-8")
        manifest[n] = hashlib.sha256(text.encode()).hexdigest()[:16]
    report = {
        "source": "api.alquran.cloud edition quran-tajweed (Hafs), retrieved 2026-12-20",
        "spans_in_source": total, "spans_kept": kept_n, "spans_dropped": total - kept_n,
        "dropped_by_rule": dict(sorted(dropped_all.items())), "kept_by_rule": dict(sorted(by_rule.items())),
        "verified_text_sha256": hashlib.sha256(raw).hexdigest(),
        "files": manifest,
    }
    (OUT / "report.json").write_text(json.dumps(report, indent=1, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({k: v for k, v in report.items() if k != "files"}, indent=1, ensure_ascii=False))


if __name__ == "__main__":
    main(sys.argv[1])
