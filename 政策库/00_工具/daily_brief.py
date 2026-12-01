# -*- coding: utf-8 -*-
"""
每日政策看点生成器（面向带教，飞书优先）。

用法：
    python 政策库/00_工具/daily_brief.py                  # 默认生成“昨天”的日报
    python 政策库/00_工具/daily_brief.py --date 2026-11-18
    python 政策库/00_工具/daily_brief.py --force          # 强制写今天（仅调试）
    python 政策库/00_工具/daily_brief.py --commit         # 只提交日报产物，推当前分支
    python 政策库/00_工具/daily_brief.py --date 2026-11-28 --label 11.27-28  # 周末合并版

日期口径（2026-12-01 起）：
    数据日期 report_date：文件名、notes、数据筛选、去重、统计都用它，永远是事实日期。
    可见日期 display_date = 数据日期 + 1 天：标题、微信/飞书/笔记、长图、RPT 索引的
    title/publish_date 用它，避免“今天发昨天的日报”在标题上错位。
    条目里的 publish_date 仍是事实日期。周末合并版用 --label 写数据区间短标题
    （如“每日政策看点（11.27-28）”），标题保持数据区间，不再后移一天。

输出：
    政策库/06_报告输出/日报/YYYY-MM-DD.md          本地完整版（含 doc_id 与数据口径）
    政策库/06_报告输出/日报/YYYY-MM-DD_飞书.md     飞书导入版（干净、可直接粘贴）

判断来源：
    优先读 notes/YYYY-MM-DD.json（doc_id -> why/next/promote/drop），由 Agent 自动写。

判断来源：
    优先读 06_报告输出/日报/notes/YYYY-MM-DD.json（doc_id -> {why, next}）；
    没有则写“待补充判断”，由 Agent 或人工补。
"""
from __future__ import annotations

import argparse
import csv
import difflib
import json
import re
import subprocess
import sys
from datetime import date, datetime, timedelta
from pathlib import Path

from summary import excerpt


def _force_utf8_stdio() -> None:
    """把 stdout/stderr 固定为 UTF-8 + 出错替换。

    日报会把采集到的标题打到控制台，标题里可能出现“¥”这类 GBK 编不出来的字符；
    这里在脚本层兜底，不依赖调用方设置 PYTHONIOENCODING。
    """
    for stream in (sys.stdout, sys.stderr):
        if stream is None:
            continue
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError, OSError):
            continue


_force_utf8_stdio()

LIB = Path(__file__).resolve().parents[1]
INDEX_PATH = LIB / "00_索引" / "index.json"
ANN_PATH = LIB / "00_索引" / "annotations.json"
CHANGES_PATH = LIB / "00_索引" / "changes.csv"
OUT_DIR = LIB / "06_报告输出" / "日报"
NOTES_DIR = OUT_DIR / "notes"

# 选题标准：只保留与眸深（具身智能/机器人）直接相关，或明确可用于申报/资质的信息。
# 2026-11-27 修订：旧版把“人工智能/算力/大模型”等泛词等权计分，
# 导致水利、林业、游戏生图、SpaceX 太空算力等无关条目抢占日报重点。
CORE_TERMS = [
    "具身智能", "具身", "具身大模型", "具身大脑", "人形机器人", "机器人",
    "机器狗", "四足机器人", "灵巧手", "机械臂", "运动控制", "世界模型",
    "VLA", "视觉语言动作", "视觉-语言-动作", "遥操作", "机器人操作系统",
    "具身数据", "机器人数据集", "仿真训练", "机器人本体", "本体智能",
    # 国外信源（英文）：大小写不敏感匹配，robot 同时覆盖 robots/robotic。
    "humanoid", "robot", "robotics", "embodied", "world model",
    "manipulation", "dexterous", "teleoperation", "sim-to-real",
    "exoskeleton", "quadruped", "biped", "actuator", "robot learning",
]
# 关联词：本身不足以入选，需搭配政策/申报语境；媒体新闻只有关联词不入选。
ADJACENT_TERMS = [
    "人工智能", "大模型", "智能体", "端侧", "算力", "芯片", "智能制造",
    "智能装备", "智能工厂", "数字化转型", "数据要素", "语料", "高质量数据集",
    "数据安全", "个人信息保护", "算法备案", "生成式人工智能", "专精特新",
    "高新技术企业", "企业技术中心", "首台套", "首版次", "研发费用",
]
# 政策语境词：判断“关联词+政策”是否构成可用信息。
POLICY_TERMS = [
    "申报", "通知", "办法", "方案", "意见", "规划", "指南", "细则", "条例",
    "标准", "认证", "认定", "遴选", "揭榜挂帅", "试点", "示范", "名单",
    "资金", "专项", "补贴", "支持", "征求意见", "公示", "政策",
]
# 排除词：没有核心词时，命中即剔除，避免泛行业信息混入日报。
NEGATIVE_TERMS = [
    "水利", "水网", "水务", "防洪", "流域", "林业", "草原", "森林", "荒漠",
    "气象", "地震", "游戏", "原画", "3D建模", "渲染", "影视", "动画",
    "卫星", "航天", "火箭", "太空", "星座", "轨道数据中心",
    "会计", "银行", "保险", "证券", "法律服务", "法律顾问",
    # 国外信源的英文排除词：不是机器人的娱乐/航天题材，命中且无核心词即剔除。
    "game", "gaming", "esports", "movie", "film", "box office",
    "satellite", "spacecraft", "rocket", "space station",
]
NEWS_SOURCES = {
    "第一财经·科技", "量子位",
    # 国外信源：英文行业新闻，只进“每日行业热点”，不进政策看点。
    "TechCrunch·Robotics", "IEEE Spectrum·Robotics", "TechNode", "Robohub",
}
LEVEL_SCORE = {"国家": 3, "部委": 3, "上海": 2, "区级园区": 2, "研究": 1, "报告": 0}
# 补录阈值：发布日期早于统计日这么多天以上、当天才入库的条目，不进主列表，单列“补录”。
LATE_ENTRY_DAYS = 7
# 可见日期口径：日报的阅读/发布日 = 数据日期 + 1 天（2026-12-01 起）。
# 文件名、notes、数据筛选、去重、统计仍用数据日期；标题、海报、飞书/微信/笔记、
# RPT 索引的可见日期用 display_date。周末合并版写数据区间标题，不再后移一天。
DISPLAY_OFFSET_DAYS = 1


def display_date_of(report_date: str, offset_days: int = DISPLAY_OFFSET_DAYS) -> str:
    """数据日期 -> 可见日期（阅读/发布日）；日期不合法时原样返回。"""
    try:
        parsed = datetime.strptime(report_date, "%Y-%m-%d")
    except ValueError:
        return report_date
    return (parsed + timedelta(days=offset_days)).date().isoformat()


def heading(kind: str, report_date: str, label: str = "", short: bool = False) -> str:
    """报告标题，如“每日政策看点 · 2026-12-01”（short 时只留 MM-DD）。

    label 是周末合并版的短区间（如 11.27-28）：合并版按数据区间出标题，
    保持“每日政策看点（11.27-28）”，不再后移一天。
    """
    if label:
        return f"{kind}（{label}）"
    shown = display_date_of(report_date)
    return f"{kind} · {shown[5:] if short else shown}"


def clean(value) -> str:
    return re.sub(r"\s+", " ", str(value or "")).strip()


def display_title(doc: dict, note: dict | None = None, limit: int = 0) -> str:
    """日报里的条目显示标题：title_zh（中文译名）> wx_title > 原文标题。

    英文源（TechCrunch·Robotics / IEEE Spectrum·Robotics / TechNode / Robohub）
    由 Agent 在 notes 里写 title_zh；没写就退回 wx_title，再退回英文原文。
    原文链接始终用 doc["source_url"]，不因译名改变。
    """
    note = note or {}
    for key in ("title_zh", "wx_title"):
        value = clean(note.get(key))
        if value:
            return value[:limit] if limit else value
    title = clean(doc.get("title"))
    return title[:limit] if limit else title


def norm_title(title: str) -> str:
    return re.sub(r"[\s\W_]+", "", clean(title)).lower()[:40]


def days_between(a: str, b: str) -> int:
    try:
        return (datetime.strptime(b, "%Y-%m-%d") - datetime.strptime(a, "%Y-%m-%d")).days
    except ValueError:
        return 999


def is_late_entry(doc: dict, report_date: str, limit_days: int = LATE_ENTRY_DAYS) -> bool:
    """发布日期早于统计日 limit_days 天以上（晚收录）。

    候选仍按 first_seen 选；这类条目保守起见不进主列表，单列“补录”。
    """
    publish_date = clean(doc.get("publish_date"))[:10]
    if not re.fullmatch(r"20\d{2}-\d{2}-\d{2}", publish_date):
        return False
    return days_between(publish_date, report_date) >= limit_days


def split_late_entries(docs: list, report_date: str) -> tuple[list, list]:
    """把 first_seen 候选拆成 (主列表, 补录)。"""
    main_docs, late_docs = [], []
    for doc in docs:
        (late_docs if is_late_entry(doc, report_date) else main_docs).append(doc)
    return main_docs, late_docs


def _hits(terms: list[str], text: str) -> list[str]:
    """返回命中的词。中英文统一按小写比较：英文大小写不敏感，中文不受影响。"""
    folded = str(text or "").lower()
    return [word for word in terms if word and str(word).lower() in folded]


_CONTENT_CACHE: dict[str, str] = {}


def _content_text(doc: dict) -> str:
    """读取原文正文，仅用于政策/原文类的相关性兜底判断。"""
    key = str(doc.get("doc_id") or doc.get("path") or "")
    if key in _CONTENT_CACHE:
        return _CONTENT_CACHE[key]
    text = ""
    rel = str(doc.get("path") or "").strip()
    if rel:
        path = LIB / rel
        if path.is_dir():
            path = path / "content.md"
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")[:20000]
        except OSError:
            text = ""
    _CONTENT_CACHE[key] = text
    return text


def relevance(doc: dict) -> tuple[bool, str]:
    """按眸深选题标准判断是否进入日报；返回 (是否相关, 原因)。"""
    title = clean(doc.get("title"))
    summary = clean(doc.get("summary"))
    text = f"{title} {summary}"
    core_title = _hits(CORE_TERMS, title)
    core_summary = _hits(CORE_TERMS, summary)
    adjacent = _hits(ADJACENT_TERMS, text)
    negative = _hits(NEGATIVE_TERMS, text)
    policy = _hits(POLICY_TERMS, text)
    if core_title or core_summary:
        words = core_title or core_summary
        return True, f"核心词：{'、'.join(words[:2])}"
    if negative:
        return False, f"排除词：{'、'.join(negative[:2])}"
    is_news = doc.get("type") == "新闻" or doc.get("source_name") in NEWS_SOURCES
    if not is_news and adjacent and (policy or doc.get("type") == "申报"):
        return True, f"关联词+政策：{'、'.join(adjacent[:2])}"
    if not is_news:
        content = _content_text(doc)
        core_content = _hits(CORE_TERMS, content)
        if core_content:
            return True, f"正文核心词：{'、'.join(core_content[:2])}"
    if is_news:
        return False, "新闻无核心词"
    return False, "无相关词"


def score_doc(doc: dict, target: str) -> int:
    title = clean(doc.get("title"))
    summary = clean(doc.get("summary"))
    text = f"{title} {summary}"
    value = 0
    if _hits(CORE_TERMS, title):
        value += 6
    elif _hits(CORE_TERMS, summary):
        value += 4
    elif _hits(CORE_TERMS, _content_text(doc)):
        value += 3
    elif _hits(ADJACENT_TERMS, text):
        value += 2
    if doc.get("type") == "申报":
        value += 4
    deadline = doc.get("deadline") or ""
    if deadline and deadline > target:
        value += 4
    value += LEVEL_SCORE.get(doc.get("level"), 0)
    if "征求意见" in text:
        value += 2
    if "公示" in text:
        value -= 1
    if "废止" in text:
        value -= 5
    if doc.get("publish_date", "") > target:
        value -= 3
    if not doc.get("summary"):
        value -= 2
    return value


def grade_doc(doc: dict, value: int, target: str) -> str:
    title = clean(doc.get("title"))
    if value >= 10 and (
        doc.get("type") == "申报"
        or _hits(CORE_TERMS, title)
        or (doc.get("deadline") and doc["deadline"] > target)
    ):
        return "A"
    if value >= 6:
        return "B"
    return "C"


def select_highlights(scored: list) -> list:
    """入选重点条目：条数不设上限，有相关就写。

    2026-12-01 起取消原来的 5 条上限：相关条目多就全写进日报，
    不为凑数硬加，也不为保持 5 条替换或删减已入选内容。
    """
    return list(scored)


def is_policy_doc(doc: dict) -> bool:
    """政策看点 vs 行业热点：申报/政府原文归政策，媒体新闻归行业。"""
    if doc.get("type") == "申报":
        return True
    if doc.get("type") == "新闻" or doc.get("source_name") in NEWS_SOURCES:
        return False
    return doc.get("level") in {"国家", "部委", "上海", "区级园区"}


def load_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return default


def source_rank(doc: dict) -> int:
    name = doc.get("source_name") or ""
    authoritative = ("经信委", "人民政府", "政府", "工信部", "科技部", "国家标准委", "市场监管总局", "网信办", "发改委")
    return 2 if any(word in name for word in authoritative) else 1


def dedupe(docs: list) -> tuple[list, int]:
    docs = sorted(
        docs,
        key=lambda doc: (
            source_rank(doc),
            str(doc.get("publish_date") or ""),
            int(doc.get("priority") or 0),
        ),
        reverse=True,
    )
    kept = []
    keys = []
    for doc in docs:
        key = norm_title(doc.get("title"))
        if not key:
            continue
        duplicate = False
        for known in keys:
            if key in known or known in key:
                duplicate = True
                break
            match = difflib.SequenceMatcher(None, key, known).find_longest_match(0, len(key), 0, len(known))
            if match.size >= 12:
                duplicate = True
                break
        if duplicate:
            continue
        kept.append(doc)
        keys.append(key)
    return kept, len(docs) - len(kept)


def render_item(doc: dict, grade: str, note: dict, index: int) -> list[str]:
    why = clean(note.get("why")) or "（待补充判断：为什么跟眸深有关）"
    next_step = clean(note.get("next")) or "（待补充判断：下一步动作）"
    title = display_title(doc, note)
    original_title = clean(doc.get("title"))
    meta = " · ".join(
        part for part in [
            doc.get("level", ""),
            doc.get("type", ""),
            doc.get("issuer") or doc.get("source_name", ""),
            doc.get("publish_date", ""),
        ] if part
    )
    deadline = doc.get("deadline") or ""
    lines = [
        f"{index}. **[{grade} · {doc.get('type','')}] {title}**",
        f"   - 元数据：{meta}",
    ]
    # 译名替换了英文原标题：完整版/飞书版留一行原文标题，便于回查。
    if original_title and title != original_title:
        lines.append(f"   - 原标题：{original_title}")
    lines += [
        f"   - 为什么相关：{why}",
        f"   - 下一步：{next_step}",
    ]
    if deadline:
        lines.append(f"   - 截止：{deadline}")
    if doc.get("source_url"):
        lines.append(f"   - 原文：{doc['source_url']}")
    lines.append(f"   - doc_id：`{doc.get('doc_id','')}`")
    return lines


def render_late_section(docs: list, report_date: str = "", notes: dict | None = None) -> list[str]:
    """补录（晚收录）小节：单列备查，不占重点位。"""
    if not docs:
        return []
    notes = notes or {}
    lines = ["## 补录（晚收录）", ""]
    lines.append(
        f"> 发布日期早于统计日 {LATE_ENTRY_DAYS} 天以上、今天才入库的条目；"
        "单列备查，不占重点位。"
    )
    lines.append("")
    for doc in docs:
        title = display_title(doc, notes.get(doc.get("doc_id")), 52)
        link = doc.get("source_url") or ""
        lines.append(
            f"- {doc.get('publish_date','')} 发布 · 入库 {doc.get('first_seen') or report_date} · "
            f"{doc.get('level','')} · [{title}]({link}) · `{doc.get('doc_id','')}`"
        )
    lines.append("")
    return lines


def main() -> int:
    parser = argparse.ArgumentParser(description="生成每日政策看点（本地 MD + 飞书 MD）")
    parser.add_argument("--date", help="报告日期，默认昨天")
    parser.add_argument(
        "--label",
        default="",
        help="周末合并版短区间标题（如 11.27-28）；给了就保持数据区间标题，不再后移一天",
    )
    parser.add_argument("--force", action="store_true", help="允许在 20:00 前写今天")
    parser.add_argument("--commit", action="store_true", help="生成后提交并推送 Git")
    parser.add_argument("--push", action="store_true", help="生成后用 lark-cli 推送到飞书自己的号")
    args = parser.parse_args()

    today = date.today().isoformat()
    report_date = args.date or (date.today() - timedelta(days=1)).isoformat()
    if report_date == today and not args.force and datetime.now().hour < 20:
        print("日报须在 20:00 后写当天；默认生成昨天，或 --force（仅调试）")
        return 2

    # 数据日期（report_date）定文件名和统计；可见日期（display_date）定标题和发布物。
    label = clean(args.label)
    display_date = display_date_of(report_date)
    shown_date = label or display_date
    shown_note = f"{label} 合并版" if label else f"{display_date} 日报"

    index = load_json(INDEX_PATH, {"documents": []})
    documents = index.get("documents", []) or []
    annotations = load_json(ANN_PATH, {"items": {}}).get("items", {}) or {}
    notes = load_json(NOTES_DIR / f"{report_date}.json", {})

    # 排除脚本自己写入索引的日报条目（RPT-*），否则重跑时会把上一版日报当成候选。
    raw = [
        doc for doc in documents
        if doc.get("first_seen") == report_date
        and not str(doc.get("doc_id", "")).startswith("RPT-")
    ]
    deduped, duplicate_count = dedupe(raw)
    # 候选仍按 first_seen 选；发布日期早于统计日 7 天以上的单列“补录”，不进主列表。
    deduped_main, deduped_late = split_late_entries(deduped, report_date)

    relevance_reasons = {}
    relevant_docs = []
    excluded_docs = []
    for doc in deduped_main:
        ok, reason = relevance(doc)
        relevance_reasons[doc.get("doc_id")] = reason
        (relevant_docs if ok else excluded_docs).append(doc)
    late_relevant = [doc for doc in deduped_late if relevance(doc)[0]]

    scored = []
    for doc in relevant_docs:
        note = notes.get(doc.get("doc_id"), {})
        if note.get("drop"):
            continue
        value = score_doc(doc, report_date) + int(note.get("promote") or 0)
        scored.append((value, grade_doc(doc, value, report_date), doc))
    scored.sort(key=lambda row: (-row[0], -int(row[2].get("priority") or 0)))

    highlights = select_highlights(scored)
    # 截止雷达把补录也算上：晚收录的申报窗口如果还没过期，仍然要提醒。
    deadlines = sorted(
        [
            doc for doc in relevant_docs + late_relevant
            if (doc.get("deadline") or "") > report_date
        ],
        key=lambda doc: doc["deadline"],
    )

    change_rows = []
    if CHANGES_PATH.exists():
        with CHANGES_PATH.open(encoding="utf-8-sig", newline="") as handle:
            change_rows = [row for row in csv.DictReader(handle) if str(row.get("changed_at", "")).startswith(report_date)]
    new_count = sum(1 for row in change_rows if row.get("change_type") == "new")
    updated_count = sum(1 for row in change_rows if row.get("change_type") == "updated")

    pending_count = sum(1 for doc in documents if (annotations.get(doc.get("doc_id"), {}).get("status") or doc.get("status")) == "待研判")
    a_count = sum(1 for _, grade, _ in scored if grade == "A")
    b_count = sum(1 for _, grade, _ in scored if grade == "B")

    late_note = f"，补录（晚收录）{len(late_relevant)} 条" if late_relevant else ""
    if a_count:
        conclusion = (
            f"今天新增 {len(raw)} 条，去重后 {len(deduped)} 条{late_note}；"
            f"与眸深相关 {len(relevant_docs)} 条（过滤 {len(excluded_docs)} 条），"
            f"进入重点 {len(highlights)} 条，其中 {a_count} 条必看、{b_count} 条可关注，"
            f"{len(deadlines)} 条带未来截止。重点：{display_title(highlights[0][2], notes.get(highlights[0][2].get('doc_id')), 36)}。"
        )
    else:
        conclusion = (
            f"今天新增 {len(raw)} 条，去重后 {len(deduped)} 条{late_note}；"
            f"与眸深相关 {len(relevant_docs)} 条（过滤 {len(excluded_docs)} 条），"
            f"进入重点 {len(highlights)} 条，"
            "没有达到 A 级的必看项，建议只做常规浏览。"
        )

    policy_highlights = [row for row in highlights if is_policy_doc(row[2])]
    industry_highlights = [row for row in highlights if not is_policy_doc(row[2])]
    has_policy = bool(policy_highlights) or bool(deadlines)

    lines = [
        f"# {heading('每日政策看点', report_date, label)}",
        "",
        f"> 数据日期：{report_date}；本期为 {shown_note}。",
        "",
    ]
    if policy_highlights:
        for position, (value, grade, doc) in enumerate(policy_highlights, 1):
            lines += render_item(doc, grade, notes.get(doc.get("doc_id"), {}), position)
            lines.append("")
    else:
        lines += ["今日无新增申报/政策窗口。", ""]

    lines += [f"# {heading('每日行业热点', report_date, label)}", ""]
    if industry_highlights:
        for position, (value, grade, doc) in enumerate(industry_highlights, 1):
            lines += render_item(doc, grade, notes.get(doc.get("doc_id"), {}), position)
            lines.append("")
    else:
        lines += ["今日无新增行业热点。", ""]

    if late_relevant:
        lines += render_late_section(late_relevant, report_date, notes)

    lines += [
        f"## 本期数据（数据日期 {report_date}）",
        "",
        f"- 新增：{len(raw)} 条",
        f"- 去重后：{len(deduped)} 条（合并重复 {duplicate_count} 条）",
        f"- 与眸深相关：{len(relevant_docs)} 条（过滤掉 {len(excluded_docs)} 条非相关）",
        f"- 进入重点：{len(highlights)} 条（政策 {len(policy_highlights)} / 行业 {len(industry_highlights)}）",
        f"- 补录（晚收录）：{len(late_relevant)} 条（发布日期早于统计日 {LATE_ENTRY_DAYS} 天以上，单列不占重点位）",
        f"- 库中待研判：{pending_count} 条",
        f"- 未来截止：{len(deadlines)} 条",
        f"- 今日变更：新增 {new_count} / 更新 {updated_count}",
        "",
    ]

    lines += ["## 申报与截止雷达", ""]
    if deadlines:
        for doc in deadlines:
            left = days_between(report_date, doc["deadline"])
            title = clean(doc.get("title"))[:52]
            link = doc.get("source_url") or ""
            lines.append(f"- **{doc['deadline']}**（剩 {left} 天）· {doc.get('level','')} · [{title}]({link}) · `{doc.get('doc_id','')}`")
    else:
        lines.append("- 今天没有未来截止事项。")
    lines.append("")

    lines += ["## 增量变化", ""]
    lines.append(f"- 今日新增 {new_count} 条，更新 {updated_count} 条，重复合并 {duplicate_count} 条。")
    lines.append("- 增量明细见 `政策库/00_索引/changes.csv`。")
    lines.append("")

    lines += ["## 明日关注", ""]
    future_dates = [doc for doc in deduped if (doc.get("publish_date") or "") > report_date]
    empty_body = [doc for doc in deduped if not doc.get("summary")]
    if future_dates:
        lines.append(f"- 未来日期 {len(future_dates)} 条，需核实源站日期：{clean(future_dates[0].get('title'))[:36]}")
    if empty_body:
        lines.append(f"- 无摘要 {len(empty_body)} 条，正文需回源确认。")
    lines.append("- 重复标题按规范化标题合并；跨源同事项请人工确认是否保留多条。")
    lines.append("")

    lines += [
        "## 附录：数据口径",
        "",
        f"- 统计范围：`first_seen = {report_date}`，不是政策发布日期。",
        f"- 收录口径：候选只按 `first_seen = {report_date}`；`publish_date` 早于统计日 {LATE_ENTRY_DAYS} 天以上的归入“补录（晚收录）”，不进主列表、不占重点位，但仍计入截止雷达。",
        "- 排序：核心词（标题优先）、申报/截止、层级、征求意见加权；泛行业排除词过滤；废止/未来日期/空摘要降权。",
        "- 判断字段优先读日报 notes，未标注的为待补充初稿。",
        "- 原文链接为外部 URL；doc_id 供内部追溯，不带本地路径。",
        "",
    ]

    # 相关性过滤明细只放本地版，供复核；飞书版在“数据口径”处截断。
    lines += ["## 附录：相关性过滤（本地版）", ""]
    lines.append("- 规则：核心词直接入选；媒体新闻只有关联词不入选；无核心词时命中排除词即剔除；非新闻的关联词需搭配政策语境，正文兜底只认核心词。")
    if excluded_docs:
        for doc in excluded_docs[:20]:
            reason = relevance_reasons.get(doc.get("doc_id"), "")
            lines.append(f"- 剔除：{clean(doc.get('title'))[:48]}（{reason}）")
    else:
        lines.append("- 今日无剔除条目。")
    lines.append("")

    # 本地完整版：保留 doc_id 与数据口径
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    report_path = OUT_DIR / f"{report_date}.md"
    report_path.write_text("\n".join(lines), encoding="utf-8")

    # 飞书导入版：去掉 doc_id 与本地路径口径，保留原文链接
    feishu = []
    for line in lines:
        if line.startswith("   - doc_id："):
            continue
        if line == "## 附录：数据口径":
            break
        if line.startswith("- 增量明细见"):
            line = "- 增量明细记录在工作台的内部增量日志中。"
        line = re.sub(r"\s*·\s*`[^`]+`\s*$", "", line)
        feishu.append(line)
    feishu += ["", "> 本简报由政策库自动采集与 Agent 判断生成；判断为初稿，请结合原文参考。", ""]
    feishu_path = OUT_DIR / f"{report_date}_飞书.md"
    feishu_path.write_text("\n".join(feishu), encoding="utf-8")

    # 微信版：新闻摘要体，按“政策看点 / 行业热点”两段发，纯文本单条消息
    def wx_section(rows):
        out = []
        for position, (value, grade, doc) in enumerate(rows, 1):
            note = notes.get(doc.get("doc_id"), {})
            label = f"[{doc.get('type','')}]"
            title = display_title(doc, note, 50)
            summary = clean(note.get("wx_summary")) or excerpt(clean(doc.get("summary")), 160)
            meta = " · ".join(
                part for part in [
                    doc.get("issuer") or doc.get("source_name", ""),
                    doc.get("publish_date", ""),
                ] if part
            )
            out.append(f"{position}. {label} {title}".rstrip())
            if meta:
                out.append(meta)
            if summary:
                out.append(summary)
            if doc.get("source_url"):
                out.append(doc["source_url"])
            out.append("")
        return out

    wx = [f"【{heading('每日政策看点', report_date, label, short=True)}】"]
    if policy_highlights:
        wx += [""] + wx_section(policy_highlights)
    else:
        wx += ["今日无新增申报/政策窗口。", ""]
    wx += [f"【{heading('每日行业热点', report_date, label, short=True)}】", ""]
    if industry_highlights:
        wx += wx_section(industry_highlights)
    else:
        wx += ["今日无新增行业热点。", ""]
    wx_path = OUT_DIR / f"{report_date}_微信.txt"
    wx_path.write_text("\n".join(wx).rstrip() + "\n", encoding="utf-8")

    # 微信长图（扫码版）：供微信发送，图片里的链接用二维码兜底
    poster_path = OUT_DIR / f"{report_date}_微信长图_扫码.png"
    try:
        subprocess.run(
            [sys.executable, str(Path(__file__).with_name("wechat_poster.py")), "--date", report_date],
            check=True,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        print(f"poster: {poster_path}")
    except subprocess.CalledProcessError as exc:
        print(f"poster failed: {(exc.stderr or exc.stdout or str(exc)).strip()}")

    # 笔记版：飞书文档形态，按“政策看点 / 行业热点”两段，保留标题层级和可点链接
    def note_section(rows):
        out = []
        for position, (value, grade, doc) in enumerate(rows, 1):
            note = notes.get(doc.get("doc_id"), {})
            title = display_title(doc, note, 50)
            summary = clean(note.get("wx_summary")) or excerpt(clean(doc.get("summary")), 160)
            meta = " · ".join(
                part for part in [
                    doc.get("issuer") or doc.get("source_name", ""),
                    doc.get("publish_date", ""),
                ] if part
            )
            out.append(f"### {position}. [{doc.get('type','')}] {title}")
            out.append("")
            if meta:
                out.append(f"来源：{meta}")
                out.append("")
            if summary:
                out.append(summary)
                out.append("")
            if doc.get("source_url"):
                out.append(f"[原文链接]({doc['source_url']})")
                out.append("")
        return out

    note_lines = [f"# {heading('每日政策看点', report_date, label, short=True)}", ""]
    if policy_highlights:
        note_lines += note_section(policy_highlights)
    else:
        note_lines += ["今日无新增申报/政策窗口。", ""]
    note_lines += [f"# {heading('每日行业热点', report_date, label, short=True)}", ""]
    if industry_highlights:
        note_lines += note_section(industry_highlights)
    else:
        note_lines += ["今日无新增行业热点。", ""]
    note_path = OUT_DIR / f"{report_date}_笔记.md"
    note_path.write_text("\n".join(note_lines).rstrip() + "\n", encoding="utf-8")
    print(f"note: {note_path}")

    # 把这份日报写进索引，工作台“报告 → 日报”能看到。
    # doc_id 用数据日期（与文件名一一对应，避免和下一天撞车）；title/publish_date
    # 用可见日期，工作台里按“阅读日”排序和显示。
    report_doc = {
        "doc_id": f"RPT-{report_date}",
        "title": f"每日政策看点（{shown_date}）",
        "issuer": "内部",
        "doc_number": "",
        "level": "报告",
        "type": "报告",
        "subtype": "日报",
        "theme": ["政策监测"],
        "business_line": [],
        "publish_date": display_date,
        "effective_date": "",
        "deadline": "",
        "status": "已完成",
        "priority": 5,
        "summary": conclusion,
        "source_url": "",
        "source_name": "内部",
        "source_tier": "",
        "folder": "06_报告输出/日报",
        "path": f"06_报告输出/日报/{report_date}.md",
        "original_path": "",
        "hash": "",
        "version": "v1",
        "first_seen": report_date,
        "imported_at": today,
        "updated_at": today,
    }
    docs = [doc for doc in documents if doc.get("doc_id") != report_doc["doc_id"]]
    docs.append(report_doc)
    index["documents"] = docs
    index["generated_at"] = today
    INDEX_PATH.write_text(json.dumps(index, ensure_ascii=False, indent=2), encoding="utf-8")

    # 工作台静态预览读同一份索引，避免面板打包快照过期
    panel_index = LIB.parent / "extension" / "panel" / "index.json"
    if panel_index.parent.exists():
        panel_index.write_text(json.dumps(index, ensure_ascii=False, indent=2), encoding="utf-8")

    # 飞书消息卡片文本打印到标准输出，由定时任务/会话转发
    print(f"【{heading('每日政策看点', report_date, label, short=True)}】")
    print(f"今日新增 {len(raw)} 条，去重后 {len(deduped)} 条，相关 {len(relevant_docs)} 条（过滤 {len(excluded_docs)}），必看 {a_count} 条。")
    for value, grade, doc in highlights:
        note = notes.get(doc.get("doc_id"), {})
        title = display_title(doc, note, 34)
        why = clean(note.get("why"))[:30] or "待补充判断"
        link = doc.get("source_url") or ""
        print(f"· [{grade}] {title}｜{why}｜{link}")

    if args.commit:
        repo_root = LIB.parent
        # 只提交日报自身产物，不把脚本/配置/采集改动卷进日报提交；推当前分支，不硬推 main
        report_paths = [
            "政策库/06_报告输出/日报/",
            "政策库/00_索引/index.json",
        ]
        subprocess.run(["git", "add", *report_paths], cwd=repo_root, check=True)
        if subprocess.run(["git", "diff", "--cached", "--quiet"], cwd=repo_root).returncode != 0:
            subprocess.run(["git", "commit", "-m", f"chore: daily brief {report_date}"], cwd=repo_root, check=True)
            subprocess.run(["git", "push", "origin", "HEAD"], cwd=repo_root, check=True)
            print(f"git: committed and pushed {report_date}")
        else:
            print("git: nothing to commit")

    if args.push:
        push_script = LIB / "00_工具" / "push_feishu.ps1"
        push_cmd = [
            "powershell", "-NoProfile", "-ExecutionPolicy", "Bypass",
            "-File", str(push_script), "-Date", report_date,
        ]
        if label:
            push_cmd += ["-Label", label]
        result = subprocess.run(
            push_cmd,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        if result.returncode != 0:
            print(f"feishu push failed: {result.stderr.strip()}")
        else:
            print("feishu: " + result.stdout.strip().replace("\n", " | "))

    print(f"local:  {report_path}")
    print(f"feishu: {feishu_path}")
    print(f"wechat: {wx_path}")
    print(f"highlights: {len(highlights)} (A={a_count}, B={b_count}), deadlines: {len(deadlines)}, duplicates: {duplicate_count}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

