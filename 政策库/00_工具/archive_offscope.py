# -*- coding: utf-8 -*-
"""把“标题命中不了信源关注词”的已入库文档归档。

背景：信源关键词曾写成“重点研发 / 申报指南 / 专项 / 标准”这类栏目词，
导致整个栏目被收进政策库。收紧 sources.yaml 后，用本脚本清理历史遗留。

用法：
    python 政策库/00_工具/archive_offscope.py --dry-run
    python 政策库/00_工具/archive_offscope.py --write
    python 政策库/00_工具/archive_offscope.py --source "科技部·重点研发申报" --write

规则：
    - 只处理 --source 指定的信源（默认 7 个已知宽口径源）
    - 标题不含该信源任一关注词 → 归档
    - 文件夹移到 99_归档/<日期>_采集口径清理/<doc_id>/
    - 从 index.json 移除；annotations.json / changes.csv 不动
"""
from __future__ import annotations

import argparse
import csv
import json
import shutil
import sys
from datetime import date
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
LIB = HERE.parent
INDEX_PATH = LIB / "00_索引" / "index.json"
SOURCES_PATH = LIB / "00_索引" / "sources.yaml"

DEFAULT_SOURCES = [
    "上海市经信委",
    "上海市科委",
    "科技部·重点研发申报",
    "国家发改委",
    "上海市市监局·标准化",
    "国家标准委·通知公告",
    "市场监管总局·总局文件",
]


def load_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return default


def source_keywords(src: dict) -> list[str]:
    return src.get("run_keywords") or src.get("filter_keywords") or src.get("keywords") or []


def main() -> int:
    parser = argparse.ArgumentParser(description="归档不在信源关注词内的已入库文档")
    parser.add_argument("--source", action="append", help="信源名称，可重复；默认 7 个宽口径源")
    parser.add_argument("--write", action="store_true", help="真正移动文件并写索引；默认只预览")
    parser.add_argument("--date", default=date.today().isoformat(), help="归档目录日期，默认今天")
    args = parser.parse_args()

    names = args.source or DEFAULT_SOURCES
    data = yaml.safe_load(SOURCES_PATH.read_text(encoding="utf-8")) or {}
    sources = {
        s.get("name"): s
        for s in data.get("sources", [])
        if isinstance(s, dict) and s.get("enabled")
    }
    missing = [n for n in names if n not in sources]
    if missing:
        print("未知信源：" + "、".join(missing))
        return 2

    index = load_json(INDEX_PATH, {"documents": []})
    documents = index.get("documents", []) or []
    archive_root = LIB / "99_归档" / f"{args.date}_采集口径清理"

    dropped = []
    drop_reasons = {}
    kept_docs = []
    for doc in documents:
        name = doc.get("source_name") or ""
        if name not in names:
            kept_docs.append(doc)
            continue
        src = sources[name]
        districts = src.get("district_scope") or []
        if districts:
            text = f"{doc.get('title') or ''} {doc.get('issuer') or ''}"
            excluded = src.get("district_exclude") or []
            if any(name in text for name in excluded) or (
                doc.get("level") == "区级园区"
                and not any(name in text for name in districts)
            ):
                dropped.append(doc)
                drop_reasons[doc.get("doc_id")] = "区级不在徐汇/杨浦/漕河泾"
                continue
            kept_docs.append(doc)
            continue
        keywords = source_keywords(src)
        title = str(doc.get("title") or "")
        if not keywords or any(word in title for word in keywords):
            kept_docs.append(doc)
            continue
        dropped.append(doc)
        drop_reasons[doc.get("doc_id")] = "标题未命中信源关注词"

    print(f"信源：{'、'.join(names)}")
    print(f"现有索引 {len(documents)} 条；保留 {len(kept_docs)} 条；归档 {len(dropped)} 条")
    by_source = {}
    for doc in dropped:
        by_source[doc.get("source_name", "?")] = by_source.get(doc.get("source_name", "?"), 0) + 1
    for name, count in sorted(by_source.items(), key=lambda item: -item[1]):
        print(f"  {count:3}  {name}")
    for doc in dropped:
        print(f"  DROP {doc.get('doc_id')}  {str(doc.get('title') or '')[:60]}")

    if not args.write:
        print("\n预览模式：未移动文件、未改索引。确认后加 --write。")
        return 0

    archive_root.mkdir(parents=True, exist_ok=True)
    manifest_path = archive_root / "manifest.csv"
    rows = []
    moved = 0
    for doc in dropped:
        doc_id = str(doc.get("doc_id") or "").strip()
        folder = str(doc.get("folder") or "").strip()
        if not doc_id or not folder:
            print(f"  跳过（缺 doc_id/folder）：{doc.get('title')}")
            kept_docs.append(doc)
            continue
        src = LIB / folder
        if not src.exists():
            print(f"  跳过（文件夹不存在）：{folder}")
            kept_docs.append(doc)
            continue
        dst = archive_root / doc_id
        suffix = 2
        while dst.exists():
            dst = archive_root / f"{doc_id}_{suffix}"
            suffix += 1
        shutil.move(str(src), str(dst))
        moved += 1
        rows.append({
            "doc_id": doc_id,
            "title": doc.get("title", ""),
            "source_name": doc.get("source_name", ""),
            "publish_date": doc.get("publish_date", ""),
            "original_folder": folder,
            "archive_folder": str(dst.relative_to(LIB)),
            "reason": drop_reasons.get(doc_id, ""),
        })

    fields = [
        "doc_id", "title", "source_name", "publish_date",
        "original_folder", "archive_folder", "reason",
    ]
    merged = {}
    if manifest_path.exists():
        with manifest_path.open("r", encoding="utf-8-sig", newline="") as handle:
            for row in csv.DictReader(handle):
                if row.get("doc_id"):
                    merged[row["doc_id"]] = {key: row.get(key, "") for key in fields}
    for row in rows:
        merged[row["doc_id"]] = row
    with manifest_path.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(merged.values())

    index["documents"] = kept_docs
    index["generated_at"] = args.date
    INDEX_PATH.write_text(json.dumps(index, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n已归档 {moved} 条 → {archive_root}")
    print(f"索引已更新：{INDEX_PATH}")
    print(f"清单：{manifest_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
