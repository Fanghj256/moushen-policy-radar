# -*- coding: utf-8 -*-
"""回填政策库摘要：把“正文前 220 字硬截断”换成完整的导语/句群。

用法：
    python 政策库/00_工具/backfill_summaries.py            # 只体检，不改文件
    python 政策库/00_工具/backfill_summaries.py --write    # 写回索引、meta 和工作台副本

只替换“明显是正文节选”的摘要（空摘要、以省略号结尾、或能在原文里逐字找到的片段）；
人工改过、与原文对不上的摘要保持不动。annotations.json 完全不动。
"""
from __future__ import annotations

import argparse
import csv
import json
import re
import shutil
import sys
from datetime import datetime
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

HERE = Path(__file__).resolve().parent
LIB = HERE.parent
INDEX_PATH = LIB / "00_索引" / "index.json"
PANEL_INDEX = LIB.parent / "extension" / "panel" / "index.json"
AUDIT_PATH = LIB.parents[2] / ".tmp" / "summary-audit.csv"

sys.path.insert(0, str(HERE))
import summary  # noqa: E402


def norm(value: str) -> str:
    return re.sub(r"\s+", "", str(value or ""))


SENT_END = "。！？!?；;"


def is_cut(old: str, raw: str) -> bool:
    """判断旧摘要是不是“正文被截断”：空、以省略号收尾，或停在半句且原文还有后文。"""
    old_text = str(old or "").strip()
    if not old_text:
        return True
    has_ellipsis = old_text.endswith("…") or old_text.endswith("...")
    probe = old_text.rstrip("…")
    if probe.endswith("..."):
        probe = probe[:-3]
    old_norm = norm(probe)
    raw_norm = norm(raw)
    pos = raw_norm.find(old_norm)
    if pos < 0:
        return False  # 与原文对不上，视为人工/外部摘要，不动
    if has_ellipsis:
        return True
    after = raw_norm[pos + len(old_norm):]
    return bool(after) and old_norm[-1] not in SENT_END


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--write", action="store_true", help="写回 index.json / meta.json / 工作台副本")
    args = parser.parse_args()

    index = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
    documents = index.get("documents") or []
    rows = []
    changed = 0
    skipped_no_content = 0
    kept_manual = 0
    old_cut = 0

    for doc in documents:
        rel = str(doc.get("path") or "")
        path = LIB / rel if rel else None
        if not path or not path.exists():
            skipped_no_content += 1
            continue
        raw = path.read_text(encoding="utf-8", errors="replace")
        old = str(doc.get("summary") or "")
        if doc.get("type") == "报告" or str(doc.get("doc_id", "")).startswith("RPT-"):
            kept_manual += 1
            rows.append([doc["doc_id"], len(old), len(old), "keep-report", old[-20:], old[-20:]])
            continue
        if not is_cut(old, raw):
            kept_manual += 1
            rows.append([doc["doc_id"], len(old), len(old), "keep-complete", old[-20:], old[-20:]])
            continue
        old_cut += 1
        new = summary.make_summary(raw, str(doc.get("title") or ""))
        if not new:
            skipped_no_content += 1
            continue
        if new != old:
            changed += 1
            doc["summary"] = new
            rows.append([doc["doc_id"], len(old), len(new), "rebuilt", old[-24:], new[-24:]])
            if args.write:
                meta_path = path.parent / "meta.json"
                if meta_path.exists():
                    try:
                        meta = json.loads(meta_path.read_text(encoding="utf-8"))
                        meta["summary"] = new
                        meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
                    except (OSError, ValueError):
                        pass
        else:
            rows.append([doc["doc_id"], len(old), len(new), "unchanged", old[-20:], new[-20:]])

    total = len(documents)
    print(f"政策库共 {total} 条；可读原文 {total - skipped_no_content} 条")
    print(f"疑似正文被截断（空摘要 / 省略号收尾 / 停在半句）: {old_cut} 条")
    print(f"本次重写: {changed} 条；判定为人工摘要保留: {kept_manual} 条；缺原文跳过: {skipped_no_content} 条")

    if not args.write:
        print("\n体检模式：没有改文件。加 --write 写回。")
        samples = [row for row in rows if row[3] == "rebuilt"][:5]
        for row in samples:
            print(f"- {row[0]}  {row[1]} -> {row[2]} 字  旧尾: {row[4]}")
        return

    index["generated_at"] = datetime.now().strftime("%Y-%m-%d")
    INDEX_PATH.write_text(json.dumps(index, ensure_ascii=False, indent=2), encoding="utf-8")
    if PANEL_INDEX.parent.exists():
        PANEL_INDEX.write_text(json.dumps(index, ensure_ascii=False, indent=2), encoding="utf-8")
    AUDIT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with AUDIT_PATH.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.writer(handle)
        writer.writerow(["doc_id", "old_len", "new_len", "result", "old_tail", "new_tail"])
        writer.writerows(rows)
    print(f"已写回 {INDEX_PATH}")
    print(f"已同步 {PANEL_INDEX}")
    print(f"明细 {AUDIT_PATH}")


if __name__ == "__main__":
    main()

