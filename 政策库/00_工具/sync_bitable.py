# -*- coding: utf-8 -*-
"""政策/申报台账 -> 飞书多维表格增量同步。

用法：
    python 政策库/00_工具/sync_bitable.py --dry-run
    python 政策库/00_工具/sync_bitable.py
    python 政策库/00_工具/sync_bitable.py --date 2026-12-08
    python 政策库/00_工具/sync_bitable.py --start 2026-11-18

口径：
    只收 level 属于 国家/部委/上海/区级园区、first_seen >= start_date、
    且 daily_brief.relevance() 判定与眸深相关的条目。
    type=申报 进「申报台账」，其余（原文/解读）进「政策台账」。

写入原则（B 模式：协作台账）：
    - 机器列（标题、文号、层级、主题、业务线、日期、链接、优先级、剩余天数、最后更新）
      每天按政策库刷新；
    - 人工列（状态、负责人、备注、我方是否申报、阶段）永不覆盖，新记录只吃字段默认值；
    - 相关判断 / 下一步动作：优先 ledger_notes.json，其次日报 notes/<日期>.json；
      已有值不覆盖，留给人工修改。
"""
from __future__ import annotations

import argparse
import difflib
import json
import os
import re
import subprocess
import sys
import tempfile
from datetime import date, datetime
from pathlib import Path

LIB = Path(__file__).resolve().parents[1]
CONFIG_PATH = LIB / "00_索引" / "bitable.json"
INDEX_PATH = LIB / "00_索引" / "index.json"
NOTES_DIR = LIB / "06_报告输出" / "日报" / "notes"
LEDGER_NOTES_PATH = LIB / "00_索引" / "ledger_notes.json"
EXCLUDE_PATH = LIB / "00_索引" / "bitable_exclude.json"

POLICY_LEVELS = {"国家", "部委", "上海", "区级园区"}
HUMAN_FIELDS = {"状态", "负责人", "备注", "我方是否申报", "阶段"}
AGENT_FIELDS = {"相关判断", "下一步动作"}
META_FIELDS = {"最后更新"}


def _utf8_stdio() -> None:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError, OSError):
            pass


def load_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return default


def load_config() -> dict:
    cfg = load_json(CONFIG_PATH, {})
    if not cfg.get("base_token") or not cfg.get("tables"):
        raise SystemExit(f"配置缺失：{CONFIG_PATH}（需要 base_token 和 tables）")
    return cfg


def cli_prefix(cfg: dict) -> list[str]:
    env = os.environ.get("LARK_CLI_BIN")
    if env:
        return [env]
    run_js = cfg.get("cli_run_js") or ""
    if run_js and Path(run_js).is_file():
        return [os.environ.get("NODE_BIN") or "node", run_js]
    return ["lark-cli"]


def run_cli(cfg: dict, argv: list[str], json_body=None, dry_run=False) -> dict:
    args = cli_prefix(cfg) + argv
    tmp_path = None
    if json_body is not None:
        fd, tmp_path = tempfile.mkstemp(prefix="bitable-", suffix=".json")
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            json.dump(json_body, handle, ensure_ascii=False)
        args += ["--json", "@" + tmp_path]
    proc = subprocess.run(args, capture_output=True, text=True, encoding="utf-8")
    if tmp_path:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass
    text = (proc.stdout or "").strip()
    if not text:
        raise RuntimeError(f"lark-cli 无输出：{argv[:2]} {proc.stderr[:300]}")
    try:
        data = json.loads(text)
    except ValueError:
        raise RuntimeError(f"lark-cli 返回非 JSON：{text[:300]}")
    if not data.get("ok") and not dry_run:
        raise RuntimeError(f"lark-cli 失败：{json.dumps(data, ensure_ascii=False)[:400]}")
    return data


def fetch_records(cfg: dict, table_id: str) -> list[dict]:
    """拉全表记录，返回 [{"record_id": ..., "cells": {字段名: 值}}]。

    --format json 返回的是二维数组：data 按行、fields 是列名、record_id_list 是行主键。
    """
    data = run_cli(cfg, [
        "base", "+record-list",
        "--base-token", cfg["base_token"],
        "--table-id", table_id,
        "--format", "json",
        "--as", "user",
    ])
    body = data.get("data") or {}
    names = body.get("fields") or []
    ids = body.get("record_id_list") or []
    out = []
    for index, row in enumerate(body.get("data") or []):
        cells = dict(zip(names, row))
        out.append({
            "record_id": ids[index] if index < len(ids) else "",
            "cells": cells,
        })
    return out


def cell_names(value) -> list[str]:
    if value is None:
        return []
    if isinstance(value, list):
        out = []
        for item in value:
            if isinstance(item, dict):
                out.append(str(item.get("name") or item.get("text") or ""))
            else:
                out.append(str(item))
        return [x for x in out if x]
    if isinstance(value, dict):
        return [str(value.get("name") or value.get("text") or "")]
    return [str(value)]


def as_date_str(value) -> str:
    if value in (None, ""):
        return ""
    if isinstance(value, (int, float)):
        try:
            return datetime.fromtimestamp(value / 1000).strftime("%Y-%m-%d")
        except (OverflowError, OSError, ValueError):
            return ""
    text = str(value)[:10]
    return text if len(text) == 10 and text[4] == "-" else ""


def norm(value) -> str:
    if value in (None, ""):
        return ""
    if isinstance(value, list):
        return "|".join(sorted(cell_names(value)))
    if isinstance(value, dict):
        return "|".join(sorted(cell_names(value)))
    return str(value).strip()


def days_left(deadline: str, today: date) -> int | None:
    if not deadline:
        return None
    try:
        return (datetime.strptime(deadline, "%Y-%m-%d").date() - today).days
    except ValueError:
        return None


def load_judgments() -> dict:
    """doc_id -> {why, next}。ledger_notes.json 优先，日报 notes 兜底。"""
    result: dict[str, dict] = {}
    if NOTES_DIR.is_dir():
        for path in sorted(NOTES_DIR.glob("*.json")):
            data = load_json(path, {})
            if not isinstance(data, dict):
                continue
            for doc_id, note in data.items():
                if not isinstance(note, dict) or note.get("drop"):
                    continue
                item = result.setdefault(doc_id, {})
                item["why"] = item.get("why") or (note.get("why") or "")
                item["next"] = item.get("next") or (note.get("next") or "")
    ledger = load_json(LEDGER_NOTES_PATH, {})
    if isinstance(ledger, dict):
        for doc_id, note in ledger.items():
            if not isinstance(note, dict):
                continue
            item = result.setdefault(doc_id, {})
            if note.get("why"):
                item["why"] = note["why"]
            if note.get("next"):
                item["next"] = note["next"]
    return result


def load_excluded(path: Path | None = None) -> dict[str, str]:
    """人工确认与眸深无关、不放进台账的 doc_id（含原因）。"""
    data = load_json(path or EXCLUDE_PATH, {})
    excluded = data.get("excluded") if isinstance(data, dict) else None
    return {k: str(v) for k, v in excluded.items()} if isinstance(excluded, dict) else {}


def build_rows(cfg: dict, today: date, start: str) -> tuple[list[dict], list[dict]]:
    import daily_brief as brief  # 复用日报的相关性判定

    docs = load_json(INDEX_PATH, {}).get("documents") or []
    excluded = load_excluded()
    docs = [doc for doc in docs if doc.get("doc_id") not in excluded]
    return build_rows_from(docs, load_judgments(), today, start, lambda doc: brief.relevance(doc)[0])


def build_rows_from(docs: list[dict], judgments: dict, today: date, start: str,
                    related) -> tuple[list[dict], list[dict]]:
    """把政策库文档转成两张表的行；related 是可注入的相关性判定，便于测试。"""
    policy_rows, proj_rows = [], []
    for doc in docs:
        if doc.get("level") not in POLICY_LEVELS:
            continue
        if (doc.get("first_seen") or "") < start:
            continue
        if str(doc.get("doc_id") or "").startswith("RPT"):
            continue
        if not related(doc):
            continue
        note = judgments.get(doc.get("doc_id") or "", {})
        publish = (doc.get("publish_date") or "")[:10]
        deadline = (doc.get("deadline") or "")[:10]
        left = days_left(deadline, today)
        common = {
            "doc_id": doc.get("doc_id") or "",
            "层级": [doc.get("level")] if doc.get("level") else [],
            "发布日": publish,
            "原文链接": doc.get("source_url") or "",
            "优先级": doc.get("priority"),
            "首次入库日": (doc.get("first_seen") or "")[:10],
        }
        if note.get("why"):
            common["相关判断"] = note["why"]
        if note.get("next"):
            common["下一步动作"] = note["next"]
        if doc.get("type") == "申报":
            row = {
                "项目名称": doc.get("title") or "",
                "主管单位": doc.get("issuer") or doc.get("source_name") or "",
                "申报类型": doc.get("subtype") or "",
                "文号": doc.get("doc_number") or "",
                "截止日": deadline,
                "剩余天数": left,
            }
            row.update(common)
            proj_rows.append(row)
        else:
            row = {
                "政策名称": doc.get("title") or "",
                "发文单位": doc.get("issuer") or doc.get("source_name") or "",
                "文号": doc.get("doc_number") or "",
                "类型": [doc.get("type")] if doc.get("type") else [],
                "主题": list(doc.get("theme") or []),
                "业务线": list(doc.get("business_line") or []),
                "生效日": (doc.get("effective_date") or "")[:10],
                "截止日": deadline,
                "剩余天数": left,
            }
            row.update(common)
            policy_rows.append(row)
    return policy_rows, proj_rows


def merged_ids(cells: dict) -> list[str]:
    raw = canonical("合并来源", cells.get("合并来源"))
    return [part for part in re.split(r"[,\s]+", raw) if part]


def existing_map(records: list[dict]) -> dict[str, dict]:
    """doc_id -> 记录；被合并的来源 doc_id 也指到同一条记录。"""
    out = {}
    for rec in records:
        cells = rec.get("cells") or {}
        entry = {"record_id": rec.get("record_id") or "", "cells": cells}
        for doc_id in [canonical("doc_id", cells.get("doc_id"))] + merged_ids(cells):
            if doc_id:
                out[doc_id] = entry
    return out


def title_key(title: str) -> str:
    return re.sub(r"[\s\W_]+", "", title or "").lower()


# 申报标题里的发文机关/介词/文种，去掉后再比对，避免“市通知/区转发”被当成两个项目。
PROJ_BOILERPLATE = (
    "上海市经济和信息化委员会", "上海市经济信息化委", "经济和信息化委员会",
    "上海市", "徐汇区", "关于开展", "关于组织", "关于", "组织", "开展",
    "申报工作", "申报", "工作", "的通知", "通知", "的",
    "2026年度", "2026年", "年度",
)


def proj_key(title: str) -> str:
    text = re.sub(r"[\s\W_]+", "", title or "")
    for word in PROJ_BOILERPLATE:
        text = text.replace(word, "")
    return text


def similar_project(title_a: str, title_b: str) -> bool:
    a, b = proj_key(title_a), proj_key(title_b)
    if not a or not b:
        return False
    if a == b:
        return True
    if a in b or b in a:
        return True
    return difflib.SequenceMatcher(None, a, b).ratio() >= 0.85


def _deadlines_compatible(a: str, b: str) -> bool:
    return not a or not b or a == b


def merge_proj_rows(rows: list[dict]) -> list[dict]:
    """同一申报项目被多源抓到时合成一行。

    只对申报表做：标题相似度 ≥ 0.85 且截止日不冲突。政策表不合并，
    因为“公告第 29 号 / 第 30 号”这类标题高度相似但内容完全不同。
    """
    groups: list[list[dict]] = []
    for row in rows:
        for group in groups:
            primary = group[0]
            if (similar_project(primary.get("项目名称") or "", row.get("项目名称") or "")
                    and _deadlines_compatible(primary.get("截止日") or "", row.get("截止日") or "")):
                group.append(row)
                break
        else:
            groups.append([row])

    merged = []
    for group in groups:
        chosen = max(group, key=lambda r: (
            bool(r.get("文号")), bool(r.get("截止日")), len(r.get("项目名称") or "")))
        others = sorted(r.get("doc_id") or "" for r in group
                        if r is not chosen and r.get("doc_id"))
        primary = dict(chosen)
        if others:
            primary["合并来源"] = ",".join(others)
        merged.append(primary)
    return merged


DATE_FIELDS = {"发布日", "生效日", "截止日", "首次入库日", "最后更新"}


def canonical(name: str, value) -> str:
    """把 CellValue 归一到可比较的字符串，避免日期时区/链接 Markdown 造成假变更。"""
    if name in DATE_FIELDS:
        return as_date_str(value)
    if name == "原文链接":
        text = str(value or "")
        match = re.search(r"https?://[^\s)\]]+", text)
        return match.group(0) if match else text.strip()
    if name == "合并来源":
        parts = re.split(r"[,\s]+", str(value or ""))
        return ",".join(sorted(part for part in parts if part))
    if isinstance(value, list):
        return "|".join(sorted(cell_names(value)))
    if isinstance(value, dict):
        return "|".join(sorted(cell_names(value)))
    if value is None:
        return ""
    return str(value).strip()


def same_value(name: str, a, b) -> bool:
    return canonical(name, a) == canonical(name, b)


def plan_changes(row: dict, record: dict | None) -> dict | None:
    """返回要写入的字段；没有变化返回 None。"""
    if record is None:
        payload = dict(row)
        payload.pop("最后更新", None)
        return payload
    cells = record["cells"]
    payload = {}
    for key, value in row.items():
        if key in HUMAN_FIELDS or key in META_FIELDS:
            continue
        if key in AGENT_FIELDS:
            if canonical(key, cells.get(key)):
                continue
            if canonical(key, value):
                payload[key] = value
            continue
        if not same_value(key, cells.get(key), value):
            payload[key] = value
    if payload:
        payload["最后更新"] = today_str()
    return payload or None


def today_str() -> str:
    return date.today().strftime("%Y-%m-%d")


def sync_table(cfg: dict, table_id: str, rows: list[dict], dry_run: bool,
               title_field: str = "", fuzzy: bool = False,
               exclude: set[str] | None = None) -> tuple[int, int, int, int]:
    records = fetch_records(cfg, table_id)
    existing = existing_map(records)
    exclude = exclude or set()
    stale = []
    if exclude:
        for candidate in records:
            cells = candidate.get("cells") or {}
            ids = {canonical("doc_id", cells.get("doc_id")), *merged_ids(cells)}
            if ids & exclude:
                stale.append(candidate.get("record_id") or "")
        stale = [rid for rid in stale if rid]
    creates, updates = [], {}
    for row in rows:
        doc_id = row.get("doc_id") or ""
        record = existing.get(doc_id)
        if record is None and fuzzy and title_field:
            title = row.get(title_field) or ""
            for candidate in records:
                cells = candidate.get("cells") or {}
                if (similar_project(cells.get(title_field) or "", title)
                        and _deadlines_compatible(
                            canonical("截止日", cells.get("截止日")), row.get("截止日") or "")):
                    record = {"record_id": candidate.get("record_id") or "", "cells": cells}
                    merged = merged_ids(cells)
                    if doc_id and doc_id != canonical("doc_id", cells.get("doc_id")):
                        merged = sorted(set(merged + [doc_id]))
                        row = dict(row)
                        row["合并来源"] = ",".join(merged)
                    break
        payload = plan_changes(row, record)
        if payload is None:
            continue
        if record is None:
            creates.append(payload)
        else:
            updates[record["record_id"]] = payload

    # 已按排除清单删除的记录不再更新，否则记录刚删掉又去写它会 not_found。
    if stale:
        stale_ids = set(stale)
        updates = {rid: payload for rid, payload in updates.items() if rid not in stale_ids}
    unchanged = len(rows) - len(creates) - len(updates)
    if dry_run:
        return len(creates), len(updates), unchanged, len(stale)

    chunk = 20
    for start in range(0, len(stale), chunk):
        batch = stale[start:start + chunk]
        argv = ["base", "+record-delete",
                "--base-token", cfg["base_token"],
                "--table-id", table_id]
        for record_id in batch:
            argv += ["--record-id", record_id]
        run_cli(cfg, argv + ["--yes"])
    for start in range(0, len(creates), chunk):
        batch = creates[start:start + chunk]
        run_cli(cfg, [
            "base", "+record-batch-create",
            "--base-token", cfg["base_token"],
            "--table-id", table_id,
        ], json_body={"create_records": batch})
    items = list(updates.items())
    for start in range(0, len(items), chunk):
        batch = dict(items[start:start + chunk])
        run_cli(cfg, [
            "base", "+record-batch-update",
            "--base-token", cfg["base_token"],
            "--table-id", table_id,
        ], json_body={"update_records": batch})
    return len(creates), len(updates), unchanged, len(stale)


def main() -> int:
    _utf8_stdio()
    parser = argparse.ArgumentParser(description="政策/申报台账 -> 飞书多维表格增量同步")
    parser.add_argument("--date", default="", help="算剩余天数的基准日，默认今天")
    parser.add_argument("--start", default="", help="first_seen 起点，默认读配置的 start_date")
    parser.add_argument("--table", choices=["policy", "proj", "all"], default="all")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    cfg = load_config()
    start = args.start or cfg.get("start_date") or "2026-11-18"
    today = datetime.strptime(args.date, "%Y-%m-%d").date() if args.date else date.today()

    policy_rows, proj_rows = build_rows(cfg, today, start)
    raw_proj = len(proj_rows)
    proj_rows = merge_proj_rows(proj_rows)
    merged = raw_proj - len(proj_rows)
    print(f"候选：政策 {len(policy_rows)} 条，申报 {len(proj_rows)} 条（多源合并 {merged} 条，起点 {start}）")

    excluded = set(load_excluded())
    if args.table in ("policy", "all"):
        c, u, s, d = sync_table(cfg, cfg["tables"]["policy"], policy_rows, args.dry_run,
                                title_field="政策名称", exclude=excluded)
        print(f"政策台账：新增 {c}、更新 {u}、不变 {s}、按排除清单删除 {d}")
    if args.table in ("proj", "all"):
        c, u, s, d = sync_table(cfg, cfg["tables"]["proj"], proj_rows, args.dry_run,
                                title_field="项目名称", fuzzy=True, exclude=excluded)
        print(f"申报台账：新增 {c}、更新 {u}、不变 {s}、按排除清单删除 {d}")
    if args.dry_run:
        print("dry-run：未写入飞书")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())