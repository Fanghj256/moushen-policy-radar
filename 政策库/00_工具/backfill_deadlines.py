# -*- coding: utf-8 -*-
"""从原文补抽申报截止日（deadline）。

用法：
    python 政策库/00_工具/backfill_deadlines.py --dry-run
    python 政策库/00_工具/backfill_deadlines.py --write
    python 政策库/00_工具/backfill_deadlines.py --write --all    # 连政策原文也扫

口径：
    - 默认只处理 type=申报 且 deadline 为空的条目；
    - 截止日从 content.md 正文抽取（fetch_core.extract_deadline），reference 用发布日；
    - 抽到的日期必须落在“发布日 - 30 天 ~ 发布日 + 400 天”之间，否则视为不可信；
    - --write 时同步更新 meta.json 和 index.json，不动正文、不升版本。
"""
from __future__ import annotations

import argparse
import json
import os
import sys
from datetime import date, timedelta
from pathlib import Path

LIB = Path(__file__).resolve().parents[1]
INDEX_PATH = LIB / "00_索引" / "index.json"
sys.path.insert(0, str(LIB / "00_工具"))

from fetch_core import extract_deadline  # noqa: E402


def load_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return default


def save_json(path: Path, data) -> None:
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def plausible(deadline: str, publish: str) -> bool:
    try:
        extracted = date.fromisoformat(deadline)
    except ValueError:
        return False
    if not publish:
        return True
    try:
        published = date.fromisoformat(publish[:10])
    except ValueError:
        return True
    return published - timedelta(days=30) <= extracted <= published + timedelta(days=400)


def main() -> int:
    parser = argparse.ArgumentParser(description="补抽申报截止日")
    parser.add_argument("--write", action="store_true", help="写回 meta.json 和 index.json")
    parser.add_argument("--all", action="store_true", help="连政策原文一起扫")
    parser.add_argument("--limit", type=int, default=0, help="最多打印多少条候选")
    args = parser.parse_args()

    index = load_json(INDEX_PATH, {"documents": []})
    docs = index.get("documents") or []
    changed = []
    for doc in docs:
        if doc.get("deadline"):
            continue
        if not args.all and doc.get("type") != "申报":
            continue
        rel = doc.get("path") or ""
        if not rel:
            continue
        path = LIB / rel
        try:
            text = path.read_text(encoding="utf-8")
        except OSError:
            continue
        publish = (doc.get("publish_date") or "")[:10]
        found = extract_deadline(text, publish)
        if not found or not plausible(found, publish):
            continue
        changed.append((doc, found))

    print(f"可补抽 {len(changed)} 条" + ("（dry-run）" if not args.write else ""))
    for doc, found in changed[: args.limit or len(changed)]:
        print(f"  {doc.get('doc_id')}  {publish_of(doc)} -> {found}  {doc.get('title', '')[:48]}")

    if args.write and changed:
        for doc, found in changed:
            doc["deadline"] = found
            folder = doc.get("folder") or ""
            meta_path = LIB / folder / "meta.json"
            meta = load_json(meta_path, None)
            if isinstance(meta, dict):
                meta["deadline"] = found
                save_json(meta_path, meta)
        save_json(INDEX_PATH, index)
        print(f"已写回 {len(changed)} 条")
    return 0


def publish_of(doc: dict) -> str:
    return (doc.get("publish_date") or "")[:10]


if __name__ == "__main__":
    raise SystemExit(main())