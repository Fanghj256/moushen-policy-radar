# -*- coding: utf-8 -*-
"""
政策库定时采集器。

用法：
    python 政策库/00_采集/collect.py --list
    python 政策库/00_采集/collect.py --dry-run
    python 政策库/00_采集/collect.py --due
    python 政策库/00_采集/collect.py --source "上海市经信委" --limit 3 --force
    python 政策库/00_采集/collect.py --loop

机制：
    - sources.yaml 存“怎么抓”
    - schedule.yaml 存“多久抓一次”
    - state.json 存“上次抓到哪、下次什么时候”
    - 每抓一条，写 content.md / meta.json / original.html，并更新 index.json / changes.csv
    - 原文不改；annotations.json 不碰
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import os
import re
import sys
import time
import traceback
from datetime import date, datetime, timedelta
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
# POLICY_LIB 只给测试/演练用：指向另一份政策库（例如主检出），避免在 worktree 里
# 复制整库。日常运行不设置，仍按脚本所在位置定位政策库。
LIB = Path(os.environ.get("POLICY_LIB") or HERE.parent).resolve()
INDEX_PATH = LIB / "00_索引" / "index.json"
SOURCES_PATH = LIB / "00_索引" / "sources.yaml"
SCHEDULE_PATH = HERE / "schedule.yaml"
STATE_PATH = HERE / "state.json"
LOG_DIR = HERE / "logs"
LOG_PATH = LOG_DIR / "collector.log"
LOCK_PATH = HERE / "collect.lock"
TOOLS = LIB / "00_工具"

sys.path.insert(0, str(TOOLS))
import fetch_core  # noqa: E402
from origin_classify import classify_origin  # noqa: E402
from summary import make_summary  # noqa: E402


def _force_utf8_stdio() -> None:
    """把 stdout/stderr 固定为 UTF-8 + 出错替换。

    Windows 控制台默认 GBK，日志里出现“¥”这类字符会直接抛 UnicodeEncodeError
    把整轮采集打断。这里在脚本层兜底，不依赖调用方设置 PYTHONIOENCODING；
    run_daily.cmd 里再设一次是同名变量的双保险。
    """
    for stream in (sys.stdout, sys.stderr):
        if stream is None:
            continue
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError, OSError):
            continue


_force_utf8_stdio()

LEVEL_FOLDER = {
    "国家": "01_国家宏观",
    "部委": "02_部委产业",
    "上海": "03_上海市",
    "区级园区": "04_区级园区",
    "国际": "05_研究支持",
    "研究": "05_研究支持",
}
LEVEL_CODE = {
    "国家": "CN",
    "部委": "MIN",
    "上海": "SH",
    "区级园区": "DIST",
    "国际": "INT",
    "研究": "RES",
}

THEME_RULES = [
    (("具身智能", "人形机器人", "机器人"), "具身智能"),
    (("人工智能", "智能体", "大模型", "世界模型", "VLA"), "人工智能"),
    (("数据", "数据集", "数据要素"), "数据要素"),
    (("算力", "芯片", "终端", "端侧"), "算力/端侧"),
    (("规划", "纲要", "十五五"), "规划"),
    (("财政", "预算", "金融", "货币", "基金"), "财政金融"),
    (("标准", "计量", "质量", "认证"), "标准"),
    (("网信", "网络安全", "信息化", "算法", "备案"), "网信"),
    (("科技", "研发", "创新", "专项"), "科技创新"),
    (("产业", "工业", "制造业", "园区"), "产业"),
    (("人才", "职称", "落户"), "人才"),
    (("消费", "就业", "民生"), "民生"),
]
BUSINESS_RULES = [
    (("大脑", "世界模型", "VLA", "智能体"), "大脑/世界模型"),
    (("本体", "机器人", "灵巧手", "关节"), "本体"),
    (("端侧", "终端", "芯片", "模组"), "端侧"),
    (("数据", "数据集", "语料"), "数据"),
    (("场景", "应用", "示范", "试点", "对接"), "场景"),
]


def now_iso() -> str:
    return datetime.now().replace(microsecond=0).isoformat()


def today() -> str:
    return date.today().isoformat()


def log(message: str) -> None:
    line = f"[{now_iso()}] {message}"
    try:
        print(line)
    except UnicodeEncodeError:
        # 控制台仍不接受 UTF-8 时的最后一道保险：非 ASCII 字符替换掉，日志文件里保留完整文本。
        print(line.encode("ascii", "replace").decode("ascii"))
    try:
        LOG_DIR.mkdir(parents=True, exist_ok=True)
        with LOG_PATH.open("a", encoding="utf-8") as handle:
            handle.write(line + "\n")
    except Exception:
        pass


def load_yaml(path: Path, default):
    try:
        return yaml.safe_load(path.read_text(encoding="utf-8")) or default
    except FileNotFoundError:
        return default


def load_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return default
    except json.JSONDecodeError:
        return default


def save_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def load_sources():
    doc = load_yaml(SOURCES_PATH, {})
    defaults = doc.get("defaults", {}) or {}
    result = []
    for raw in doc.get("sources", []) or []:
        if not isinstance(raw, dict):
            continue
        merged = {**defaults, **raw}
        merged["enabled"] = bool(raw.get("enabled", defaults.get("enabled", False)))
        if merged["enabled"]:
            result.append(merged)
    return result


def load_schedule():
    return load_yaml(SCHEDULE_PATH, {})


def load_state():
    return load_json(STATE_PATH, {})


def save_state(state) -> None:
    save_json(STATE_PATH, state)


def acquire_lock() -> bool:
    """避免计划任务和手动运行同时写索引。用 O_EXCL 原子创建。"""
    try:
        descriptor = os.open(LOCK_PATH, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
    except FileExistsError:
        try:
            age = time.time() - LOCK_PATH.stat().st_mtime
        except OSError:
            age = 0
        if age >= 3600:
            try:
                LOCK_PATH.unlink()
            except OSError:
                pass
            return acquire_lock()
        return False
    with os.fdopen(descriptor, "w", encoding="utf-8") as handle:
        handle.write(str(os.getpid()))
    return True


def release_lock() -> None:
    try:
        LOCK_PATH.unlink(missing_ok=True)
    except OSError:
        pass


def interval_hours(src, schedule) -> float:
    name = src.get("name", "")
    intervals = schedule.get("intervals", {}) or {}
    if name in intervals:
        return float(intervals[name])
    tier = src.get("source_tier", "L3")
    if tier == "L1":
        return float(schedule.get("default_l1_hours", 6))
    if tier == "L2":
        return float(schedule.get("default_l2_hours", 12))
    return float(schedule.get("default_interval_hours", 24))


def is_due(src, state, schedule, now: datetime) -> bool:
    record = state.get(src.get("name", ""), {}) or {}
    last = record.get("last_run")
    if not last:
        return True
    try:
        last_dt = datetime.fromisoformat(last)
    except ValueError:
        return True
    return now - last_dt >= timedelta(hours=interval_hours(src, schedule))


def fetch_items(src, limit=None):
    source = dict(src)
    if not source.get("filter_keywords") and source.get("keywords"):
        source["filter_keywords"] = source["keywords"]
    if limit:
        source["max_items"] = int(limit)
    adapter = source.get("adapter")
    if adapter == "manual":
        return list(source.get("_manual_items") or [])
    if adapter == "html":
        return fetch_core.fetch_html(source)
    if adapter == "json":
        return fetch_core.fetch_json(source)
    if adapter == "json_html":
        return fetch_core.fetch_json_html(source)
    if adapter == "rss":
        return fetch_core.fetch_rss(source)
    raise RuntimeError(f"unsupported adapter: {adapter}")


def map_level(src) -> str:
    name = src.get("name", "")
    level = src.get("level", "")
    if level in ("媒体", "同行", "协会") or name in ("量子位", "第一财经·科技", "银河通用", "宇树科技", "智元机器人"):
        return "研究"
    if level in ("徐汇区", "杨浦区", "园区") or "徐汇" in name or "杨浦" in name or "漕河泾" in name:
        return "区级园区"
    if level == "上海市":
        return "上海"
    if level == "国家":
        ministries = ("工信部", "科技部", "国家数据局", "中央网信办", "市场监管总局", "国家标准委", "国家知识产权局", "人社部")
        if any(keyword in name for keyword in ministries):
            return "部委"
        return "国家"
    return "研究"


def map_type(src, item) -> str:
    title = str(item.get("title") or "")
    policy_type = str(item.get("policy_type") or "")
    signal = str(src.get("signal") or "政策")
    if "解读" in title or policy_type == "解读":
        return "解读"
    if signal == "舆情":
        return "新闻"
    if signal == "同行":
        return "竞品"
    if signal == "政策":
        if any(keyword in title for keyword in ("申报", "指南", "征集", "遴选", "认定")) or policy_type == "申报":
            return "申报"
        return "原文"
    return "原文"


def type_folder(level: str, doc_type: str) -> str:
    if level == "国际":
        # 国际条目仍归 05_研究支持 下的既有子目录，避免搬动已有文件；level 是唯一分类字段。
        if doc_type == "竞品":
            return "05_研究支持/竞品"
        if doc_type == "数据":
            return "05_研究支持/数据"
        return "05_研究支持/行业"
    if level == "研究":
        if doc_type == "竞品":
            return "05_研究支持/竞品"
        if doc_type == "数据":
            return "05_研究支持/数据"
        return "05_研究支持/行业"
    return f"{LEVEL_FOLDER[level]}/{doc_type}"


def keyword_hit(text, words) -> bool:
    """关键词命中：英文按大小写不敏感比较，中文不受影响。"""
    folded = str(text or "").lower()
    return any(str(word).lower() in folded for word in words)


def keeps_by_keywords(item, keywords, body_keywords, mode="any") -> bool:
    """按关键词决定是否保留一条。

    mode:
      - any（默认）：标题或摘要/正文任一处命中就保留；
      - title：只看标题（旧行为）；
      - none：不过滤，交给每源 max_items 与日报相关性控量。

    mode="none" 是给国外中文源用的：中文标题习惯用公司名当主词
    （“优艾智合通过港交所聆讯”），按标题硬过滤会把该发的条目滤掉。
    """
    if mode == "none":
        return True
    if keywords and keyword_hit(item.get("title"), keywords):
        return True
    if mode == "title":
        return False
    body = "\n".join((
        str(item.get("summary") or ""),
        str(item.get("content") or "")[:3000],
    ))
    return bool(body_keywords) and keyword_hit(body, body_keywords)


def pick_rules(text: str, rules, limit: int = 2):
    found = []
    for keywords, label in rules:
        if any(keyword in text for keyword in keywords) and label not in found:
            found.append(label)
    return found[:limit]


def extract_doc_no(text: str) -> str:
    patterns = (
        r"([\u4e00-\u9fa5]{1,12}〔\d{4}〕\d+号)",
        r"([\u4e00-\u9fa5]{1,12}\[\d{4}\]\d+号)",
    )
    for pattern in patterns:
        match = re.search(pattern, text or "")
        if match:
            return match.group(1)
    return ""


def clean_filename(value: str) -> str:
    value = re.sub(r"[\\/:*?\"<>|\s]+", "_", value or "")
    value = re.sub(r"_+", "_", value).strip("_")
    return value[:80].rstrip("_")


# ---------------------------------------------------------------------------
# 内容版本判定
#
# 同一篇原文常被多个源抓到（例：工信部栏目 + 上海企业服务云），不同源对正文的
# 提取精度不一样：一份带“文号”前缀和“附件”尾注，另一份不带。若直接按原始正文
# 哈希比对，每轮采集都会在两种写法之间判一次“更新”，version 无限增长
# （2026-12-07 的 content_v2…v6 来回翻就是这么来的）。
#
# 写版本前先做三步判断：
#   1) 去掉文号、附件尾注、落款、空白后再比正文，确认有没有实质变化；
#   2) 新正文的哈希命中任一历史版本时，不再新建版本；
#   3) 只有实质变化才 version+1 并写 changes.csv；仅“更完整”的元信息差异
#      （多出文号/附件行）原地刷新当前版本，不新增版本。
# ---------------------------------------------------------------------------

_LEADING_DOC_NO = re.compile(
    r"^[\s\u3000]*[\u4e00-\u9fa5]{1,12}〔\d{4}〕\d+号[\s\u3000]*"
)
_ATTACH_MARK = re.compile(r"(?:【相关附件】|附件[:：])")
_SIGN_TAIL = re.compile(
    r"[\u4e00-\u9fa5（）()·]{2,30}[\s\u3000]*20\d{2}年\d{1,2}月\d{1,2}日[\s\u3000]*$"
)
# 文末“附件：xxx”这类尾注一般不超过这么长；超过就当成正文/附件清单，不裁。
_ATTACH_TAIL_LIMIT = 300


def normalize_text(value: str) -> str:
    """统一空白：全角空格、不换行空格、零宽字符、CRLF 都归一。"""
    text = (value or "").replace("\u3000", " ").replace("\xa0", " ")
    text = text.replace("\u200b", "").replace("\ufeff", "")
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    return re.sub(r"[ \t\f\v]+", " ", text)


def content_core(value: str) -> str:
    """去掉与正文无关的元信息，得到用于“是否实质变化”比较的骨架。"""
    text = normalize_text(value).strip()
    # 只把“开头的发文文号”当元信息；正文里引用的〔2016〕32号 要保留。
    # 真文号后面紧跟主送单位（“各省、…：”），引用后面通常没有冒号。
    head = _LEADING_DOC_NO.match(text)
    if head and "：" in text[head.end():head.end() + 80]:
        text = text[head.end():]
    # 只在文末、且尾注很短时裁掉“附件/相关附件”，避免误删正文里的附件清单。
    for match in reversed(list(_ATTACH_MARK.finditer(text))):
        if len(text) - match.start() <= _ATTACH_TAIL_LIMIT:
            text = text[: match.start()]
            break
    text = _SIGN_TAIL.sub("", text.strip())
    return re.sub(r"\s+", "", text)


def classify_content_update(old_text, old_hash, new_text, new_hash, history=()):
    """判断这次抓取要不要动版本：skip / refresh（原地补全）/ update（新版本）。"""
    known = {h for h in [old_hash, *history] if h}
    if new_hash and new_hash in known:
        return "skip"
    core_old = content_core(old_text)
    core_new = content_core(new_text)
    if core_old == core_new:
        # 正文没变，只是这次多抓到了文号/附件这类元信息：补全当前版本，不升版本。
        # 只多了空白不算“更完整”，避免无意义的原地重写。
        weight_old = len(re.sub(r"\s+", "", normalize_text(old_text)))
        weight_new = len(re.sub(r"\s+", "", normalize_text(new_text)))
        if weight_new > weight_old:
            return "refresh"
        return "skip"
    return "update"


def read_content_body(path: Path) -> str:
    """读出 content*.md 里的正文（去掉标题和来源行）。"""
    try:
        text = path.read_text(encoding="utf-8")
    except OSError:
        return ""
    match = re.search(r"^> 原文：.*\n", text, re.M)
    body = text[match.end():] if match else text
    return body.strip("\n")


def content_history(doc) -> list:
    """这篇文档历史上出现过的正文哈希：meta 里的记录 + 目录下的 content*.md。"""
    hashes = []
    current = str(doc.get("hash") or "")
    if current:
        hashes.append(current)
    for value in doc.get("content_hashes") or []:
        if value and value not in hashes:
            hashes.append(value)
    folder = LIB / str(doc.get("folder") or "")
    if folder.is_dir():
        for path in sorted(folder.glob("content*.md")):
            body = read_content_body(path)
            if not body:
                continue
            digest = hashlib.sha256(body.encode("utf-8")).hexdigest()
            if digest not in hashes:
                hashes.append(digest)
    return hashes


def build_doc(item, src, existing=None):
    title = str(item.get("title") or "").strip()
    content = str(item.get("content") or item.get("summary") or "").strip()
    summary = make_summary(content, title)
    publish_date = str(item.get("publish_date") or today())
    hint = str(item.get("level_hint") or "")
    level_map = {"区级": "区级园区", "上海市": "上海", "国家": "国家", "国际": "国际"}
    level = level_map.get(hint) or map_level(src)
    doc_type = map_type(src, item)
    department = str(item.get("department") or "").strip()
    if department in ("历史数据", "其他", "未知", "?"):
        department = ""
    issuer = department or str(item.get("source_name") or src.get("name") or "")
    doc_no = str(item.get("doc_no") or extract_doc_no(f"{title}\n{content[:4000]}"))
    theme = pick_rules(f"{title} {content[:8000]}", THEME_RULES) or ["综合"]
    business = pick_rules(f"{title} {content[:8000]}", BUSINESS_RULES)
    # 聚合站/镜像源只更新正文，不用它较低质量的元数据覆盖原文档
    preserve = bool(src.get("preserve_metadata")) and existing
    if preserve:
        title = str(existing.get("title") or title)
        publish_date = str(existing.get("publish_date") or publish_date)
        level = str(existing.get("level") or level)
        doc_type = str(existing.get("type") or doc_type)
        issuer = str(existing.get("issuer") or issuer)
        doc_no = str(existing.get("doc_number") or doc_no)
        theme = existing.get("theme") or theme
        business = existing.get("business_line") or business
        summary = str(existing.get("summary") or summary)
    source_name = str(
        existing.get("source_name")
        if preserve and existing.get("source_name")
        else (item.get("source_name") or src.get("name") or "")
    )
    source_tier = str(
        existing.get("source_tier")
        if preserve and existing.get("source_tier")
        else (item.get("source_tier") or src.get("source_tier") or "")
    )
    deadline = str(
        item.get("deadline")
        # 人工投喂/公众号正文里常只写申报窗口，采集端没算截止日时在这里补一次。
        or fetch_core.extract_deadline(content, publish_date)
        or (existing.get("deadline") if preserve else "")
        or ""
    )
    # 地区：日报按 region 拆出“每日国外动态”；老条目没有这个字段，按国内处理。
    region = str(
        item.get("region")
        or src.get("region")
        or (existing.get("region") if preserve else "")
        or "国内"
    )
    # 再分发范围：internal = 仅组织内部使用（如 RoboHot 条款），微信/长图等对外版本不出。
    redistribute = str(
        item.get("redistribute")
        or src.get("redistribute")
        or (existing.get("redistribute") if preserve else "")
        or "public"
    )
    # 事件主体归属：国外动态只放主体在国外的新闻。中国政策/公司被外媒转述时
    # 主体仍在中国，按国内事件处理（日报里回国内段，以国内源为准）。
    origin = classify_origin(
        title, content or summary, src.get("region") or "国内"
    )
    # 层级与来源范围互斥：事件主体在国外 → 国际；外媒报道中国公司仍归研究。
    # 手工传入 level_hint 时以人工为准，避免自动分类覆盖人工判断。
    if not hint and origin == "国外" and level == "研究":
        level = "国际"
    content_hash = hashlib.sha256(content.encode("utf-8")).hexdigest()
    year = publish_date[:4] if re.match(r"\d{4}", publish_date) else str(date.today().year)
    code = LEVEL_CODE.get(level, "DOC")
    doc_id = existing.get("doc_id") if existing else f"{code}-{year}-{content_hash[:8]}"
    version = 1
    if existing:
        try:
            version = int(str(existing.get("version", "v1")).lstrip("v")) + 1
        except ValueError:
            version = 2
    folder = existing.get("folder") if existing else f"{type_folder(level, doc_type)}/{clean_filename(f'{publish_date}_{issuer}_{title}')}"
    priority = 5 if doc_type == "申报" else 4 if level in ("国家", "部委") and doc_type == "原文" else 3 if level == "上海" else 2 if doc_type in ("解读", "新闻") else 1
    content_hashes = content_history(existing) if existing else []
    if content_hash not in content_hashes:
        content_hashes.append(content_hash)
    return {
        "doc_id": doc_id,
        "title": title,
        "issuer": issuer,
        "doc_number": doc_no,
        "level": level,
        "type": doc_type,
        "subtype": str(item.get("policy_type") or ""),
        "region": region,
        "origin": origin,
        "redistribute": redistribute,
        "theme": theme,
        "business_line": business,
        "publish_date": publish_date,
        "effective_date": "",
        "deadline": deadline,
        "status": "待研判",
        "priority": priority,
        "summary": summary,
        "source_url": str(item.get("source_url") or ""),
        "source_name": source_name,
        "source_tier": source_tier,
        "folder": folder,
        "path": existing.get("path", "") if existing else "",
        "original_path": existing.get("original_path", "") if existing else "",
        "hash": content_hash,
        "version": f"v{version}",
        "content_hashes": content_hashes,
        "first_seen": existing.get("first_seen") if existing else today(),
        "imported_at": existing.get("imported_at") if existing else today(),
        "updated_at": today(),
        "_content": content,
        "_html": str(item.get("html") or ""),
        "_source_item": {
            "source_url": item.get("source_url"),
            "source_name": source_name,
            "publish_date": publish_date,
            "doc_no": doc_no,
            "policy_type": item.get("policy_type") or (existing.get("subtype") if preserve else None),
            "signal": item.get("signal"),
            "source_tier": source_tier,
            "region": region,
            "origin": origin,
            "summary": item.get("summary"),
        },
    }


def write_doc(doc, version: int) -> None:
    folder = LIB / doc["folder"]
    folder.mkdir(parents=True, exist_ok=True)
    suffix = "" if version <= 1 else f"_v{version}"
    content_name = f"content{suffix}.md"
    original_name = f"original{suffix}.html"

    content = doc.pop("_content", "")
    html = doc.pop("_html", "")
    source_item = doc.pop("_source_item", {})

    markdown = (
        f"# {doc['title']}\n\n"
        f"> 来源：{doc['issuer']} · 发布日期：{doc['publish_date']} · 文号：{doc['doc_number'] or '—'}\n"
        f"> 原文：{doc['source_url']}\n\n"
        f"{content}\n"
    )
    (folder / content_name).write_text(markdown, encoding="utf-8")
    if html:
        (folder / original_name).write_text(html, encoding="utf-8")

    doc["path"] = (folder / content_name).relative_to(LIB).as_posix()
    if html:
        doc["original_path"] = (folder / original_name).relative_to(LIB).as_posix()

    meta = {key: value for key, value in doc.items() if not key.startswith("_")}
    meta["source_item"] = source_item
    (folder / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")


def append_changes(rows) -> None:
    if not rows:
        return
    path = LIB / "00_索引" / "changes.csv"
    exists = path.exists()
    with path.open("a", encoding="utf-8", newline="") as handle:
        if not exists:
            handle.write("doc_id,change_type,changed_at,summary,old_hash,new_hash\n")
        for doc_id, change_type, summary, old_hash, new_hash in rows:
            clean = (summary or "").replace('"', '""')[:120]
            handle.write(f'{doc_id},{change_type},{now_iso()},"{clean}",{old_hash},{new_hash}\n')


def save_index(documents) -> None:
    documents = sorted(
        documents,
        key=lambda doc: (str(doc.get("publish_date") or ""), int(doc.get("priority") or 0)),
        reverse=True,
    )
    payload = {
        "schema": 1,
        "generated_at": today(),
        "library_root": "政策库",
        "documents": documents,
    }
    save_json(INDEX_PATH, payload)


def run_source(src, args, schedule) -> dict:
    name = src.get("name", "")
    interval = interval_hours(src, schedule)
    log(f"[source] {name} · interval={interval:g}h · adapter={src.get('adapter')}")
    items = fetch_items(src, args.limit)
    district_scope = src.get("district_scope") or []
    district_exclude = src.get("district_exclude") or []
    if district_scope:
        def _in_district_scope(item):
            text = f"{item.get('title') or ''} {item.get('department') or ''}"
            if district_exclude and any(name in text for name in district_exclude):
                return False
            if str(item.get("level_hint") or "") != "区级":
                return True
            return any(name in text for name in district_scope)

        items = [item for item in items if _in_district_scope(item)]
    keywords = src.get("run_keywords") or src.get("filter_keywords") or src.get("keywords") or []
    body_keywords = src.get("body_keywords") or []
    filter_mode = str(src.get("filter_mode") or "any")
    if keywords or body_keywords:
        items = [
            item for item in items
            if keeps_by_keywords(item, keywords, body_keywords, filter_mode)
        ]
    if filter_mode == "none":
        log(f"  filter: none（不过滤关键词，按 max_items 控量）")
    log(f"  fetched {len(items)} items")
    index = load_json(INDEX_PATH, {"documents": []})
    documents = index.get("documents", []) or []
    by_url = {doc.get("source_url"): doc for doc in documents if doc.get("source_url")}
    by_hash = {doc.get("hash"): doc for doc in documents if doc.get("hash")}

    def _norm_title(value):
        return re.sub(r"[\s\u3000“”‘’\"'《》()（）·—\-]+", "", str(value or ""))

    by_title = {}
    for doc in documents:
        key = (_norm_title(doc.get("title")), str(doc.get("publish_date") or "")[:10])
        by_title.setdefault(key, doc)
    changes = []
    new_count = updated_count = refreshed_count = skipped = 0

    for item in items:
        url = str(item.get("source_url") or "")
        if not url:
            skipped += 1
            continue
        existing = by_url.get(url)
        doc = build_doc(item, src, existing)
        if existing:
            history = content_history(existing)
            decision = classify_content_update(
                old_text=read_content_body(LIB / str(existing.get("path") or "")),
                old_hash=str(existing.get("hash") or ""),
                new_text=doc.get("_content") or "",
                new_hash=doc["hash"],
                history=history,
            )
            if decision == "skip":
                existing["updated_at"] = today()
                skipped += 1
                continue
            if decision == "refresh":
                # 正文没变，只是这次抓到更完整的元信息（文号/附件行）：
                # 原地补全当前版本，版本号与 changes.csv 都不动。
                version = int(str(existing.get("version") or "v1").lstrip("v"))
                doc["version"] = f"v{version}"
                write_doc(doc, version)
                for index_pos, old_doc in enumerate(documents):
                    if old_doc.get("doc_id") == existing.get("doc_id"):
                        documents[index_pos] = doc
                        break
                by_url[url] = doc
                by_hash[doc["hash"]] = doc
                refreshed_count += 1
                continue
            write_doc(doc, int(str(doc["version"]).lstrip("v")))
            for index_pos, old_doc in enumerate(documents):
                if old_doc.get("doc_id") == existing.get("doc_id"):
                    documents[index_pos] = doc
                    break
            by_url[url] = doc
            changes.append((doc["doc_id"], "updated", doc["summary"], existing.get("hash", ""), doc["hash"]))
            updated_count += 1
        else:
            title_key = (_norm_title(doc["title"]), str(doc["publish_date"])[:10])
            if doc["hash"] in by_hash or title_key in by_title:
                skipped += 1
                continue
            write_doc(doc, 1)
            documents.append(doc)
            by_url[url] = doc
            by_hash[doc["hash"]] = doc
            changes.append((doc["doc_id"], "new", doc["summary"], "", doc["hash"]))
            new_count += 1

    append_changes(changes)
    save_index(documents)
    log(f"  new={new_count} updated={updated_count} refreshed={refreshed_count} skipped={skipped} total={len(documents)}")
    return {"items": len(items), "new": new_count, "updated": updated_count, "refreshed": refreshed_count, "skipped": skipped, "total": len(documents), "interval": interval}


def run_due(args) -> int:
    schedule = load_schedule()
    sources = load_sources()
    state = load_state()
    now = datetime.now()
    due = [src for src in sources if args.force or is_due(src, state, schedule, now)]
    priority = {name: pos for pos, name in enumerate(schedule.get("priority", []) or [])}
    due.sort(key=lambda src: (priority.get(src.get("name", ""), 999), state.get(src.get("name", ""), {}).get("last_run", "")))
    max_sources = int(args.max_sources or schedule.get("max_sources_per_run", 6))
    due = due[:max_sources]

    if args.dry_run:
        log(f"[dry-run] {len(due)} source(s) due:")
        for src in due:
            record = state.get(src.get("name", ""), {}) or {}
            log(f"  - {src.get('name')} · {interval_hours(src, schedule):g}h · last={record.get('last_run') or 'never'}")
        return 0

    if not due:
        log("[due] nothing due")
        return 0

    log(f"[due] running {len(due)} source(s)")
    for src in due:
        name = src.get("name", "")
        started = now_iso()
        try:
            result = run_source(src, args, schedule)
            state[name] = {
                "last_run": started,
                "last_success": now_iso(),
                "last_error": "",
                "interval_hours": result["interval"],
                "next_due": (datetime.now() + timedelta(hours=result["interval"])).replace(microsecond=0).isoformat(),
                "items": result["items"],
                "new": result["new"],
                "updated": result["updated"],
                "skipped": result["skipped"],
                "total": result["total"],
            }
        except Exception as error:
            retry = float(schedule.get("retry_hours", 1))
            state[name] = {
                "last_run": started,
                "last_success": state.get(name, {}).get("last_success", ""),
                "last_error": f"{type(error).__name__}: {error}"[:300],
                "interval_hours": interval_hours(src, schedule),
                "next_due": (datetime.now() + timedelta(hours=retry)).replace(microsecond=0).isoformat(),
            }
            log(f"  [error] {name}: {type(error).__name__}: {error}")
            if args.verbose:
                log(traceback.format_exc())
        save_state(state)
    return 0


def list_sources(args) -> int:
    schedule = load_schedule()
    state = load_state()
    sources = load_sources()
    now = datetime.now()
    for src in sources:
        name = src.get("name", "")
        record = state.get(name, {}) or {}
        due = "due" if is_due(src, state, schedule, now) else "wait"
        log(f"{name:24} {interval_hours(src, schedule):>5g}h  last={record.get('last_run') or 'never':20} {due}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="政策库定时采集器")
    parser.add_argument("--source", help="只跑一个源（按 name 精确匹配）")
    parser.add_argument("--limit", type=int, help="每个源最多抓几条")
    parser.add_argument("--force", action="store_true", help="忽略周期，立即跑")
    parser.add_argument("--due", action="store_true", help="只跑到期的源（默认）")
    parser.add_argument("--dry-run", action="store_true", help="只列出到期的源，不抓")
    parser.add_argument("--list", action="store_true", help="列出所有启用源和周期")
    parser.add_argument("--max-sources", type=int, help="本次最多跑几个源")
    parser.add_argument("--loop", action="store_true", help="常驻循环，每隔 run_every_minutes 跑一次")
    parser.add_argument("--verbose", action="store_true")
    args = parser.parse_args()

    if args.list:
        return list_sources(args)

    if not args.dry_run and not acquire_lock():
        log("[lock] another collector is running; skip")
        return 3

    try:
        if args.loop:
            schedule = load_schedule()
            minutes = int(schedule.get("run_every_minutes", 15))
            log(f"[loop] every {minutes} minutes")
            while True:
                try:
                    run_due(args)
                except KeyboardInterrupt:
                    log("[loop] stopped")
                    return 0
                except Exception as error:
                    log(f"[loop] error: {type(error).__name__}: {error}")
                time.sleep(minutes * 60)

        if args.source:
            schedule = load_schedule()
            sources = load_sources()
            matches = [src for src in sources if src.get("name") == args.source]
            if not matches:
                log(f"[source] not found or not enabled: {args.source}")
                return 2
            state = load_state()
            name = matches[0].get("name")
            started = now_iso()
            try:
                result = run_source(matches[0], args, schedule)
                state[name] = {
                    "last_run": started,
                    "last_success": now_iso(),
                    "last_error": "",
                    "interval_hours": result["interval"],
                    "next_due": (datetime.now() + timedelta(hours=result["interval"])).replace(microsecond=0).isoformat(),
                    "items": result["items"],
                    "new": result["new"],
                    "updated": result["updated"],
                    "skipped": result["skipped"],
                    "total": result["total"],
                }
                save_state(state)
                return 0
            except Exception as error:
                state[name] = {
                    "last_run": started,
                    "last_success": state.get(name, {}).get("last_success", ""),
                    "last_error": f"{type(error).__name__}: {error}"[:300],
                    "interval_hours": interval_hours(matches[0], schedule),
                    "next_due": (datetime.now() + timedelta(hours=float(schedule.get("retry_hours", 1)))).replace(microsecond=0).isoformat(),
                }
                save_state(state)
                log(f"[error] {name}: {type(error).__name__}: {error}")
                if args.verbose:
                    log(traceback.format_exc())
                return 1

        return run_due(args)
    finally:
        if not args.dry_run:
            release_lock()


if __name__ == "__main__":
    raise SystemExit(main())

