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

from origin_classify import DOMESTIC as ORIGIN_DOMESTIC
from origin_classify import FOREIGN as ORIGIN_FOREIGN
from origin_classify import DOMESTIC_COMPANIES, DOMESTIC_INSTITUTIONS, classify_origin
from doc_type import classify_type, policy_unit_label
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
    "双足", "四足", "腿式", "轮足", "灵巧操作",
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
LEVEL_SCORE = {"国家": 3, "部委": 3, "上海": 2, "区级园区": 2, "国际": 1, "研究": 1, "报告": 0}
# 补录阈值：发布日期早于统计日这么多天以上、当天才入库的条目，不进主列表，单列“补录”。
LATE_ENTRY_DAYS = 7
# 国外源的“当期”窗口：首批国外源一次补了一周的旧闻，只有近两天的才算
# 当期国外动态，更早的归“补录（晚收录）”。
FOREIGN_LATE_DAYS = 2
# 可见日期口径：日报的阅读/发布日 = 数据日期 + 1 天（2026-12-01 起）。
# 文件名、notes、数据筛选、去重、统计仍用数据日期；标题、海报、飞书/微信/笔记、
# RPT 索引的可见日期用 display_date。周末合并版写数据区间标题，不再后移一天。
DISPLAY_OFFSET_DAYS = 1

# ==================== 每日国外动态 ====================
# sources.yaml 里 region: 国外 的源，日报按 region 拆进“每日国外动态”这一节，
# 不再混在“每日行业热点”里。老条目没有 region 字段，按来源名兜底判断。
FOREIGN_REGION = "国外"
FOREIGN_SOURCE_RANK = {
    # 同事件合并时保留权威度最高的一条作主条，其余进“另见”。
    "Robrief·中文": 6,
    "The Robot Daily": 5,
    "RoboHot·精选": 4,
    "Physical AI Wire": 4,
    "Physical AI 前沿雷达": 3,
    "Humanoids Daily": 2,
    "IEEE Spectrum·Robotics": 1,
    "Robohub": 1,
    "TechNode": 1,
    "TechCrunch·Robotics": 1,
}
# 中文标题常以公司名做主词（“优艾智合通过港交所聆讯”），
# 这些中文公司/品牌名本身就算核心信号，避免只靠“机器人”三个字命中；
# 英文公司名走 FOREIGN_ENTITY_ALIASES（带单词边界，避免 lg 命中 algorithm）。
FOREIGN_ENTITY_TERMS = [
    "宇树", "智元", "优必选", "逐际动力", "银河通用", "星海图", "自变量",
    "它石智航", "光象科技", "傅利叶", "云深处", "松延动力", "加速进化",
    "众擎", "开普勒", "灵初智能", "千寻智能", "跨维智能", "非夕", "越疆",
    "埃斯顿", "优艾智合", "斯坦德", "极智嘉", "梅卡曼德", "因时机器人",
    "强脑科技", "傲意", "他山科技", "帕西尼", "奥比中光", "灵巧智能",
]
# 同事件判断用的实体别名：先对齐中英文公司/产品名（宇树 = Unitree）。
FOREIGN_ENTITY_ALIASES = {
    "unitree": ("unitree", "宇树"),
    "agibot": ("agibot", "智元"),
    "ubtech": ("ubtech", "优必选"),
    "limx": ("limx", "逐际动力"),
    "galbot": ("galbot", "银河通用"),
    "xpeng": ("xpeng", "小鹏"),
    "figure": ("figure ai", "figure", "菲格"),
    "tesla": ("tesla", "optimus", "特斯拉"),
    "boston-dynamics": ("boston dynamics",),
    "1x": ("1x technologies", "1x"),
    "agility": ("agility robotics", "agility"),
    "apptronik": ("apptronik",),
    "samsung": ("samsung", "三星"),
    "lg": ("lg electronics", "lg"),
    "nvidia": ("nvidia", "英伟达"),
    "hyundai": ("hyundai", "现代"),
    "xiaomi": ("xiaomi", "小米"),
    "huawei": ("huawei", "华为"),
}
# 泛科技/消费电子公司：标题里出现它们本身不足以入选，仍需机器人核心词。
FOREIGN_WEAK_ENTITIES = {"samsung", "lg", "nvidia", "hyundai", "xiaomi", "huawei"}
# 事件动作概念：同一天、同一动作、都在讲机器人时，视为同一事件。
FOREIGN_EVENT_ACTIONS = {
    "export-control": (
        "export licen", "export control", "export curb", "export rule",
        "出口许可", "出口需许可", "出口许可证", "出口管制", "出口限制",
        "出口新规", "两用物项", "需许可",
    ),
    "funding": (
        "raises", "raise ", "funding", "seed round", "series a", "series b",
        "pre-a", "pre-seed", "融资", "领投", "轮融资",
    ),
    "ipo": (
        "ipo", "listing", "港交所", "上市", "聆讯",
    ),
    "mass-production": (
        "mass-produc", "mass produc", "量产", "交付", "deliver", "ships",
    ),
    "launch": (
        "unveil", "launch", "发布", "亮相", "introduc", "debut",
    ),
    "partnership": (
        "partner", "joint venture", "合作", "合资", "战略协议",
    ),
    "regulation": (
        "regulat", "guideline", "指引", "规范", "监管", "policy",
    ),
    "people": (
        "appoint", "names ", "hire", "ceo", "任命", "离职", "人事",
    ),
}
# 判断“是不是机器人/具身智能题材”，用于跨语言合并。
FOREIGN_TOPIC_TERMS = (
    "robot", "robotic", "humanoid", "embodied", "quadruped", "legged",
    "vla", "manipulat", "dexterous", "actuator",
    "机器人", "具身", "人形", "四足", "灵巧手", "机械臂", "本体",
)
FOREIGN_EVENT_THRESHOLD = 0.70
# 跨语言合并不靠通用动作词（发布/融资这种一天能有好几条），
# 只认“同日同主题、大概率只有一件”的政策类事件。
CROSS_LINGUAL_ACTIONS = {"export-control"}
_LATIN_STOPWORDS = {
    "the", "and", "for", "with", "from", "that", "this", "will", "into",
    "its", "has", "have", "after", "over", "more", "says", "said", "amid",
    "than", "what", "when", "where", "which", "their", "about", "under",
}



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


def doc_type_label(doc: dict) -> str:
    """日报展示用标签：按标题/摘要判断，不直接用索引里机械写入的 type。"""
    return classify_type(doc)


def display_label(doc: dict) -> str:
    """政策段用发文单位（工信部/科委/徐汇新工办…），行业/国外段用内容标签。"""
    if is_policy_doc(doc):
        return policy_unit_label(doc)
    return doc_type_label(doc)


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
    """发布日期早于统计日的条目（晚收录）。

    国内条目按 limit_days（7 天）；国外条目按 FOREIGN_LATE_DAYS（2 天），
    首批国外源一次补了一周的旧闻，不能全塞进当期“国外动态”。

    候选仍按 first_seen 选；这类条目保守起见不进主列表，单列“补录”。
    """
    publish_date = clean(doc.get("publish_date"))[:10]
    if not re.fullmatch(r"20\d{2}-\d{2}-\d{2}", publish_date):
        return False
    days = days_between(publish_date, report_date)
    if is_foreign(doc):
        return days >= FOREIGN_LATE_DAYS
    return days >= limit_days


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
    """按眸深选题标准判断是否进入日报；返回 (是否相关, 原因)。

    人工投喂/点名要跟的条目可以在索引里标 ``force_include: true``，
    直接算相关，不再跑关键词判定（用于关键词表还没覆盖到的政策/申报）。
    """
    if doc.get("force_include"):
        return True, "人工指定（force_include）"
    title = clean(doc.get("title"))
    summary = clean(doc.get("summary"))
    text = f"{title} {summary}"
    core_title = _hits(CORE_TERMS, title)
    core_summary = _hits(CORE_TERMS, summary)
    # 中文标题常以公司名做主词（“优艾智合通过港交所聆讯”），
    # 机器人专业公司的名字本身算核心信号；三星/LG/英伟达这类泛科技公司不算。
    # 国内条目同样适用：机器人公司名比“机器人”三个字更具体。
    entity_title = foreign_entity_hits(title)
    adjacent = _hits(ADJACENT_TERMS, text)
    negative = _hits(NEGATIVE_TERMS, text)
    policy = _hits(POLICY_TERMS, text)
    if core_title or entity_title or core_summary:
        words = core_title or entity_title or core_summary
        return True, f"核心词：{'、'.join(words[:2])}"
    if negative:
        return False, f"排除词：{'、'.join(negative[:2])}"
    is_news = doc_type_label(doc) == "新闻" or doc.get("source_name") in NEWS_SOURCES
    if not is_news and adjacent and (policy or doc_type_label(doc) == "申报"):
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
    if doc_type_label(doc) == "申报":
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
        doc_type_label(doc) == "申报"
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
    """政策看点 vs 行业热点：申报/政府原文归政策，媒体新闻归行业。

    外媒/Robrief 转述的中国政策（公告/指引/管制…）也归政策看点；
    主体在国外的新闻（含公司清算、融资、产品）一律不进政策段。
    """
    if is_foreign(doc):
        return False
    label = doc_type_label(doc)
    if label in {"申报", "公示", "征求意见", "政策", "通知"}:
        return True
    if label == "新闻" or doc.get("source_name") in NEWS_SOURCES:
        return is_domestic_policy_report(doc)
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


# 合集型标题（速递/周报/盘点…）不参与去重：它一天装很多事，拿它当
# “同事件”会把其中一条独立事件并掉（例如第一财经 AI 速递里提到智元融资）。
ROUNDUP_TITLE_WORDS = (
    "速递", "周报", "日报", "盘点", "合集", "早报", "晚报", "简报",
    "一览", "要闻", "汇总", "weekly", "roundup", "digest", "newsletter",
)
# 英文专名判断里的通用词：这些不算“实体”，避免把“AI”“Robot”当公司名。
_PROPER_NOUN_STOPWORDS = {
    "the", "a", "an", "and", "for", "with", "from", "into", "its", "new",
    "ai", "robot", "robots", "robotics", "humanoid", "humanoids", "china",
    "chinese", "home", "first", "top", "how", "why", "what", "when",
    "can", "will", "is", "are", "be", "on", "in", "of", "to", "at", "by",
    "gpu", "vla", "ces",
}


def is_roundup(doc: dict) -> bool:
    """标题是不是合集/速递型（一条装多件事）。"""
    title = clean(doc.get("title")).lower()
    return any(word in title for word in ROUNDUP_TITLE_WORDS)


def _proper_nouns(doc: dict) -> set[str]:
    """标题里的英文专名（首字母大写、非通用词）。"""
    words = re.findall(r"[A-Za-z][A-Za-z0-9\-]*", clean(doc.get("title")))
    return {
        word.lower() for word in words
        if word[0].isupper() and word.lower() not in _PROPER_NOUN_STOPWORDS
    }


def _title_numbers(doc: dict) -> set[str]:
    return set(re.findall(r"\d+", clean(doc.get("title"))))


def different_entities(a: dict, b: dict) -> bool:
    """标题各指向不同英文专名，或各自带了不同编号 → 不是同一事件。

    用于挡住“Black AI / Sunrising AI”这类只有句式相同、公司不同的误合并，
    以及“Robot Talk 第 170/171/172 期”这类编号不同的同栏目条目。
    """
    nouns_a, nouns_b = _proper_nouns(a), _proper_nouns(b)
    if nouns_a and nouns_b and not (nouns_a & nouns_b):
        return True
    numbers_a, numbers_b = _title_numbers(a), _title_numbers(b)
    if numbers_a and numbers_b and not (numbers_a & numbers_b):
        return True
    return False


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
        for known_doc, known in zip(kept, keys):
            # 合集/速递型标题不参与合并；不同实体、不同编号也不算重复。
            if is_roundup(doc) or is_roundup(known_doc):
                continue
            # 明确是不同公司（三星 vs LG）时不算重复：同一天的发布会标题很像，
            # 但它们是两条新闻。
            entities = foreign_entities(doc)
            known_entities = foreign_entities(known_doc)
            if entities and known_entities and not (entities & known_entities):
                continue
            if different_entities(doc, known_doc):
                continue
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


# 跨天去重：同一条新闻第二天被另一个源再抓一遍，first_seen 变成新日期，
# 只在当天去重是挡不住的（DeepSeek 入股温宇瓦力、Weifan 天使轮都重复出现过）。
CROSS_DAY_LOOKBACK_DAYS = 7
_CROSS_DAY_ACTIONS = (
    "入股", "融资", "上市", "聆讯", "收购", "并购", "合并", "签约", "中标",
    "发布", "开源", "量产", "交付", "下线", "清算", "裁员", "起诉", "合作",
    "落地", "部署", "获批", "备案", "投产", "扩产", "涨停", "跌停",
    "acquire", "acquisition", "funding", "raises", "raise", "ipo", "launch",
    "unveils", "unveil", "partnership", "merger", "layoffs",
)


def _cross_titles(doc: dict) -> list:
    """标题的几种写法：原标题 + 日报里写的中文译名。"""
    note = doc.get("_note") or {}
    titles = [
        clean(doc.get("title")),
        clean(note.get("title_zh")),
        clean(note.get("wx_title")),
    ]
    return [title for title in titles if title]


def _cross_text(doc: dict) -> str:
    parts = _cross_titles(doc) + [clean(doc.get("summary"))[:160]]
    return " ".join(part for part in parts if part)


def _cross_view(doc: dict) -> dict:
    return {"title": _cross_text(doc), "summary": "", "doc_id": doc.get("doc_id")}


def _cross_entities(doc: dict) -> set[str]:
    text = _cross_text(doc).lower()
    entities = set(_proper_nouns({"title": _cross_text(doc)}))
    entities |= {name.lower() for name in DOMESTIC_COMPANIES if name.lower() in text}
    entities |= {hit.lower() for hit in foreign_entity_hits(text)}
    return entities


def _cross_actions(doc: dict) -> set[str]:
    text = _cross_text(doc).lower()
    return {word.lower() for word in _CROSS_DAY_ACTIONS if word.lower() in text}


def _cross_numbers(doc: dict) -> set[str]:
    return set(re.findall(r"\d+", _cross_text(doc)))


def same_news_event(a: dict, b: dict) -> bool:
    """两条不同日期的条目是不是同一件事（不同源、标题改写、中英译名都算）。"""
    if is_roundup(a) or is_roundup(b):
        return False
    if different_entities(_cross_view(a), _cross_view(b)):
        return False
    keys_a = [norm_title(title) for title in _cross_titles(a)]
    keys_b = [norm_title(title) for title in _cross_titles(b)]
    best = 0
    for key_a in keys_a:
        for key_b in keys_b:
            if not key_a or not key_b:
                continue
            if key_a in key_b or key_b in key_a:
                return True
            size = difflib.SequenceMatcher(None, key_a, key_b).find_longest_match(
                0, len(key_a), 0, len(key_b)).size
            best = max(best, size)
    # 标题改写幅度大时，靠“同一主体 + 同一动作 + 关键数字一致”兜底。
    # 数字是关键：挡住“优艾智合上市跟进稿”“Motional 相隔多日的两个节点”这类
    # 同一家公司、同一动作，但确实是新事件的条目；两边都没写数字时只靠主体+动作。
    numbers_a, numbers_b = _cross_numbers(a), _cross_numbers(b)
    numbers_ok = (not numbers_a and not numbers_b) or bool(numbers_a & numbers_b)
    if (best >= 6 and numbers_ok
            and (_cross_entities(a) & _cross_entities(b))
            and (_cross_actions(a) & _cross_actions(b))):
        return True
    return False


def recently_reported(documents: list, report_date: str,
                      lookback: int = CROSS_DAY_LOOKBACK_DAYS) -> list:
    """近 N 天日报里写过判断、且没被 drop 的条目（带上当天的判断，供译名比对）。"""
    by_id = {str(doc.get("doc_id")): doc for doc in documents}
    try:
        cutoff = datetime.strptime(report_date, "%Y-%m-%d").date()
    except ValueError:
        return []
    reported = []
    for path in sorted(NOTES_DIR.glob("*.json")):
        try:
            day = datetime.strptime(path.stem, "%Y-%m-%d").date()
        except ValueError:
            continue
        if day >= cutoff or (cutoff - day).days > lookback:
            continue
        notes = load_json(path, {})
        if not isinstance(notes, dict):
            continue
        for doc_id, note in notes.items():
            if isinstance(note, dict) and note.get("drop"):
                continue
            doc = by_id.get(str(doc_id))
            if doc:
                view = dict(doc)
                view["_note"] = note if isinstance(note, dict) else {}
                reported.append(view)
    return reported


def filter_repeated(docs: list, reported: list) -> tuple[list, list]:
    """把与近 N 天已报事件重复的条目挑出来。"""
    kept, repeated = [], []
    for doc in docs:
        if any(same_news_event(doc, prior) for prior in reported):
            repeated.append(doc)
        else:
            kept.append(doc)
    return kept, repeated


def is_foreign(doc: dict) -> bool:
    """是不是国外动态：看事件主体，不只看信源。

    `origin` 由 collect.py 写入（信源默认 + 机构/公司关键词覆盖）；
    老条目没有 origin，就按标题/摘要重新判一次，最后才用信源默认。
    """
    return doc_origin(doc) == FOREIGN_REGION


def doc_origin(doc: dict) -> str:
    """事件主体归属：每次按标题/摘要重判，不信任索引里已存的 origin。

    索引里的 origin 是采集当时写下的，关键词表更新后不会自动回填；日报按
    当前规则重算，避免中国公司被外媒报道后一直留在“国外动态”。
    """
    default = FOREIGN_REGION if (
        clean(doc.get("region")) == FOREIGN_REGION
        or clean(doc.get("source_name")) in FOREIGN_SOURCE_RANK
    ) else ORIGIN_DOMESTIC
    return classify_origin(doc.get("title"), doc.get("summary"), default)


def foreign_source_rank(doc: dict) -> int:
    return FOREIGN_SOURCE_RANK.get(clean(doc.get("source_name")), 1)


def _event_text(doc: dict) -> str:
    """同事件判断用的文本：标题 + 摘要开头（实体可能只出现在摘要里）。"""
    return f"{clean(doc.get('title'))} {clean(doc.get('summary'))[:160]}".lower()


def _alias_hit(text: str, alias: str) -> bool:
    """别名命中：中文按包含，英文按单词边界（避免 figure 命中 figures）。"""
    alias = alias.lower()
    if re.search(r"[\u4e00-\u9fff]", alias):
        return alias in text
    return re.search(rf"(?<![a-z0-9]){re.escape(alias)}(?![a-z0-9])", text) is not None


def foreign_entities(doc: dict) -> set[str]:
    text = _event_text(doc)
    return {
        name for name, aliases in FOREIGN_ENTITY_ALIASES.items()
        if any(_alias_hit(text, alias) for alias in aliases)
    }


def foreign_entity_hits(text: str) -> list[str]:
    """标题里的公司/产品名：机器人专业公司算核心信号，泛科技公司不算。

    只做单词边界匹配（lg 不会命中 algorithm），中文按包含。
    """
    text = clean(text).lower()
    hits = [
        name for name, aliases in FOREIGN_ENTITY_ALIASES.items()
        if name not in FOREIGN_WEAK_ENTITIES
        and any(_alias_hit(text, alias) for alias in aliases)
    ]
    for term in FOREIGN_ENTITY_TERMS:
        if re.search(r"[\u4e00-\u9fff]", term) and term in text:
            hits.append(term)
    return list(dict.fromkeys(hits))


def foreign_actions(doc: dict) -> set[str]:
    text = _event_text(doc)
    return {
        name for name, words in FOREIGN_EVENT_ACTIONS.items()
        if any(word in text for word in words)
    }


def _latin_tokens(title: str) -> set[str]:
    tokens = re.findall(r"[a-z][a-z0-9\-]{3,}", clean(title).lower())
    return {token for token in tokens if token not in _LATIN_STOPWORDS}


def foreign_event_similarity(a: dict, b: dict) -> float:
    """两条国外条目的同事件相似度（0-1），不引入 embedding。

    轻量三层：
      1. 规范化标题完全相同 -> 1.0；
      2. 标题字符相似度 / 英文词集合 Jaccard 取大（同语言改写/转载）；
      3. 跨语言靠“实体 + 动作概念”对齐（宇树 = Unitree；出口许可 = export license）。
    两家明确是不同公司（三星 vs LG）时不下调，避免把同一天的发布会合成一条。
    """
    norm_a = re.sub(r"[\s\W_]+", "", clean(a.get("title")).lower())
    norm_b = re.sub(r"[\s\W_]+", "", clean(b.get("title")).lower())
    if not norm_a or not norm_b:
        return 0.0
    if norm_a == norm_b:
        return 1.0
    ratio = difflib.SequenceMatcher(None, norm_a, norm_b).ratio()
    tokens_a, tokens_b = _latin_tokens(a.get("title")), _latin_tokens(b.get("title"))
    if tokens_a and tokens_b:
        jaccard = len(tokens_a & tokens_b) / len(tokens_a | tokens_b)
        ratio = max(ratio, jaccard)

    entities_a, entities_b = foreign_entities(a), foreign_entities(b)
    text_a, text_b = _event_text(a), _event_text(b)
    if entities_a and entities_b and not (entities_a & entities_b):
        return ratio  # 不同公司/产品，不下调

    if entities_a & entities_b:
        if foreign_actions(a) & foreign_actions(b):
            return max(ratio, 0.85)
        # 同一家公司、同一天：只有两侧提到的公司完全一致才轻量合并。
        # 否则“A 公司向三星重工供货”会和“LG 与三星在 CES 的供应链”并成一条，
        # 两家公司只共享一个 Samsung 就丢了另一件事。
        if entities_a != entities_b:
            return ratio
        same_day = clean(a.get("publish_date")) == clean(b.get("publish_date"))
        return max(ratio, 0.72 if same_day else 0.55)

    both_topic = (
        any(word in text_a for word in FOREIGN_TOPIC_TERMS)
        and any(word in text_b for word in FOREIGN_TOPIC_TERMS)
    )
    if both_topic and (foreign_actions(a) & foreign_actions(b) & CROSS_LINGUAL_ACTIONS):
        ratio = max(ratio, 0.78)
    return ratio


def same_foreign_event(a: dict, b: dict) -> bool:
    return foreign_event_similarity(a, b) >= FOREIGN_EVENT_THRESHOLD


# 国内段里合并“外媒转述的中国事件”用更严的阈值：
# 0.78 是“同动作 + 同题材”的跨语言合并，0.72 是“同公司同一天”，
# 取 0.75 只合并前者，避免把同一家公司的两条不同新闻并掉。
DOMESTIC_DUPLICATE_THRESHOLD = 0.75

# 外媒转述的中国政策：这些标题词说明是政策/监管事项，放政策看点。
DOMESTIC_POLICY_WORDS = (
    "公告", "通知", "指引", "办法", "规定", "条例", "规划", "意见",
    "细则", "标准", "管制", "许可", "试点", "清单", "备案",
)


def is_foreign_source(doc: dict) -> bool:
    return clean(doc.get("source_name")) in FOREIGN_SOURCE_RANK


def is_domestic_policy_report(doc: dict) -> bool:
    """外媒/Robrief 转述的中国政策：回政策看点，而不是行业热点。

    标题里是某家公司在发产品/发商城（有公司名、没有政府机构），即使正文
    碰巧出现“规划”“标准”这类词，也按行业新闻处理。
    """
    if not is_foreign_source(doc) or doc_origin(doc) != ORIGIN_DOMESTIC:
        return False
    title = clean(doc.get("title"))
    # 公司回应/声明（“小鹏称…”）是新闻，不是政策，即使摘要提到公告。
    if any(word in title.lower() for word in ("公司称", "小鹏称", "表示", "回应", "says", "said")):
        return False
    text = f"{title} {clean(doc.get('summary'))[:100]}"
    if not any(word in text for word in DOMESTIC_POLICY_WORDS):
        return False
    has_company = any(name in text for name in DOMESTIC_COMPANIES)
    has_institution = any(name in text for name in DOMESTIC_INSTITUTIONS)
    if has_company and not has_institution:
        return False
    return True


def resolve_domestic_reporting(rows: list) -> tuple[list, int]:
    """国内段里由国外源转述的中国事件：同事件只留一条，已有国内源就丢。

    合集/速递型条目（第一财经 AI 速递之类）不作为“已报道”的凭证：它只是
    顺带提了一句，不能把一条独立事件当成被覆盖。

    返回 (保留下来的 rows, 丢掉条数)。入参顺序保持不变（分数序）。
    """
    domestic_docs = [
        row[2] for row in rows
        if not is_foreign_source(row[2]) and not is_roundup(row[2])
    ]
    foreign_rows = [row for row in rows if is_foreign_source(row[2])]
    dropped = set()
    kept_foreign = []
    for row in sorted(foreign_rows, key=lambda item: -foreign_source_rank(item[2])):
        doc = row[2]
        if is_roundup(doc):
            kept_foreign.append(row)
            continue
        if any(
            foreign_event_similarity(doc, other) >= DOMESTIC_DUPLICATE_THRESHOLD
            for other in domestic_docs
        ):
            dropped.add(doc.get("doc_id"))
            continue
        if any(
            not is_roundup(other[2])
            and foreign_event_similarity(doc, other[2]) >= DOMESTIC_DUPLICATE_THRESHOLD
            for other in kept_foreign
        ):
            dropped.add(doc.get("doc_id"))
            continue
        kept_foreign.append(row)
    kept = [row for row in rows if row[2].get("doc_id") not in dropped]
    return kept, len(dropped)


def merge_foreign_events(rows: list) -> list:
    """同类事件合并：保留最早/最权威一条作主条，其余进“另见”。

    rows 是 [(score, grade, doc)]。返回
    [{"value", "grade", "doc", "others": [doc, ...]}]。
    只做标题相似度 + 实体/动作对齐，不引入向量与 LLM；阈值见
    FOREIGN_EVENT_THRESHOLD（0.70，参考 NewsGator 的灰区下限）。
    """
    clusters = []
    for row in rows:
        for cluster in clusters:
            if any(same_foreign_event(row[2], member[2]) for member in cluster["members"]):
                cluster["members"].append(row)
                break
        else:
            clusters.append({"members": [row]})

    groups = []
    for cluster in clusters:
        members = sorted(
            cluster["members"],
            key=lambda row: (
                -foreign_source_rank(row[2]),
                str(row[2].get("publish_date") or ""),
                -row[0],
            ),
        )
        main = members[0]
        # “另见”同一来源只列一次：RoboHot 自己会为同一事件发多条，全部列出来太吵。
        others, seen_sources = [], {clean(main[2].get("source_name"))}
        for row in members[1:]:
            source = clean(row[2].get("source_name"))
            if source in seen_sources:
                continue
            seen_sources.add(source)
            others.append(row[2])
        groups.append({
            "value": main[0],
            "grade": main[1],
            "doc": main[2],
            "others": others,
        })
    groups.sort(key=lambda group: (-group["value"], -foreign_source_rank(group["doc"])))
    return groups


def foreign_summary(doc: dict, note: dict | None = None, limit: int = 220) -> str:
    """国外条目的摘要：notes 的 wx_summary 优先，否则回退原文摘要。"""
    note = note or {}
    summary = clean(note.get("wx_summary"))
    if summary:
        return summary
    return excerpt(clean(doc.get("summary")), limit)


def render_foreign_item(group: dict, note: dict, index: int, full: bool = True) -> list[str]:
    """一条国外动态：中文标题 + 来源/日期 + 2 句摘要 + 原文链接（+ 另见）。"""
    doc = group["doc"]
    note = note or {}
    title = display_title(doc, note)
    source = clean(doc.get("source_name")) or clean(doc.get("issuer"))
    date = clean(doc.get("publish_date"))
    summary = foreign_summary(doc, note)
    lines = [f"{index}. **【{FOREIGN_REGION} · {doc_type_label(doc)}】{title}**"]
    meta = " · ".join(part for part in (source, date) if part)
    if meta:
        lines.append(f"   - 来源：{meta}")
    original = clean(doc.get("title"))
    if full and original and title != original:
        lines.append(f"   - 原标题：{original}")
    if summary:
        lines.append(f"   - 摘要：{summary}")
    if group.get("others"):
        refs = []
        for other in group["others"]:
            label = f"{clean(other.get('source_name')) or '其他来源'}（{clean(other.get('publish_date'))}）"
            if full and other.get("source_url"):
                label += f" {other['source_url']}"
            refs.append(label)
        lines.append(f"   - 另见：{'；'.join(refs)}")
    if doc.get("source_url"):
        lines.append(f"   - 原文：{doc['source_url']}")
    if full:
        lines.append(f"   - doc_id：`{doc.get('doc_id','')}`")
    return lines


def render_foreign_section(
    groups: list,
    notes: dict,
    report_date: str,
    label: str = "",
    full: bool = True,
) -> list[str]:
    """“每日国外动态”小节；没有条目时写一句占位，与另外两节保持一致。"""
    lines = [f"# {heading('每日国外动态', report_date, label)}", ""]
    if not groups:
        lines += ["今日无新增国外动态。", ""]
        return lines
    for index, group in enumerate(groups, 1):
        lines += render_foreign_item(
            group, notes.get(group["doc"].get("doc_id")), index, full=full
        )
        lines.append("")
    return lines


def public_foreign_groups(groups: list) -> list:
    """微信/长图等对外版本：只用允许再分发的源。

    RoboHot 的使用规则是“组织内部使用免费，对外商业/公开再分发需书面授权”，
    所以它的条目只进完整版/飞书/笔记，不进微信文本与长图（redistribute: internal）。
    """
    return [
        group for group in groups
        if clean(group["doc"].get("redistribute")) != "internal"
    ]


# 微信/长图：政策必写；国内行业 + 国外动态合计最多 10 条。
# 国内默认不少于国外；国外当天明显更重要（分数高出一截）时才允许反超。
WECHAT_INDUSTRY_LIMIT = 10
WECHAT_DOMESTIC_BIAS = 2
WECHAT_MIN_FOREIGN = 2
WECHAT_MIN_DOMESTIC = 2


def select_wechat_industry(domestic_rows: list, foreign_groups: list,
                           limit: int = WECHAT_INDUSTRY_LIMIT) -> tuple[list, list]:
    """微信版行业段：国内 + 国外合计 limit 条，国内默认多于国外。

    domestic_rows: [(value, grade, doc), ...]
    foreign_groups: [{"value": int, "grade": str, "doc": dict, ...}, ...]
    返回 (domestic_rows, foreign_groups)，都按分数从高到低。
    """
    items = [
        {"kind": "domestic", "value": int(row[0] or 0), "obj": row}
        for row in domestic_rows
    ]
    items += [
        {"kind": "foreign", "value": int(group.get("value") or 0), "obj": group}
        for group in foreign_groups
    ]
    if not items:
        return [], []
    items.sort(key=lambda item: -item["value"])
    selected = items[:limit]

    def count(kind: str) -> int:
        return sum(1 for item in selected if item["kind"] == kind)

    def ensure_min(kind: str, minimum: int) -> None:
        """保证某一类至少 minimum 条；不足时用另一类最低分条目换。"""
        while count(kind) < minimum:
            selected_ids = {id(item) for item in selected}
            rest = [
                item for item in items
                if id(item) not in selected_ids and item["kind"] == kind
            ]
            other_kind = "domestic" if kind == "foreign" else "foreign"
            low_other = min(
                (item for item in selected if item["kind"] == other_kind),
                key=lambda item: item["value"],
                default=None,
            )
            if not rest or low_other is None:
                break
            selected.remove(low_other)
            selected.append(max(rest, key=lambda item: item["value"]))

    # 国外/国内都要有；默认国内 4 + 国外 2。
    ensure_min("foreign", WECHAT_MIN_FOREIGN)
    ensure_min("domestic", WECHAT_MIN_DOMESTIC)

    # 默认国内 >= 国外；只有当国外条目分数明显更高时才允许国外更多。
    while count("foreign") > count("domestic"):
        selected_ids = {id(item) for item in selected}
        low_foreign = min(
            (item for item in selected if item["kind"] == "foreign"),
            key=lambda item: item["value"],
            default=None,
        )
        rest_domestic = [
            item for item in items
            if id(item) not in selected_ids and item["kind"] == "domestic"
        ]
        if low_foreign is None or not rest_domestic:
            break
        best_domestic = max(rest_domestic, key=lambda item: item["value"])
        if best_domestic["value"] >= low_foreign["value"] - WECHAT_DOMESTIC_BIAS:
            selected.remove(low_foreign)
            selected.append(best_domestic)
        else:
            break

    selected.sort(key=lambda item: -item["value"])
    domestic = [item["obj"] for item in selected if item["kind"] == "domestic"]
    foreign = [item["obj"] for item in selected if item["kind"] == "foreign"]
    return domestic, foreign


def render_item(doc: dict, grade: str, note: dict, index: int) -> list[str]:
    why = clean(note.get("why")) or "（待补充判断：为什么跟眸深有关）"
    next_step = clean(note.get("next")) or "（待补充判断：下一步动作）"
    title = display_title(doc, note)
    original_title = clean(doc.get("title"))
    meta = " · ".join(
        part for part in [
            doc.get("level", ""),
            doc_type_label(doc),
            doc.get("issuer") or doc.get("source_name", ""),
            doc.get("publish_date", ""),
        ] if part
    )
    deadline = doc.get("deadline") or ""
    lines = [
        f"{index}. **[{grade} · {display_label(doc)}] {title}**",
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
        f"> 国内条目：发布日期早于统计日 {LATE_ENTRY_DAYS} 天以上、今天才入库；"
        f"国外条目：发布日期早于统计日 {FOREIGN_LATE_DAYS} 天以上。"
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
    # 跨天去重：近 7 天日报里已经报过的同一事件，换个源再抓进来也不再计入。
    reported_before = recently_reported(documents, report_date)
    deduped = [dict(doc, _note=notes.get(doc.get("doc_id"), {})) for doc in deduped]
    deduped, repeated_docs = filter_repeated(deduped, reported_before)
    # 候选仍按 first_seen 选；发布日期早于统计日 7 天以上的单列“补录”，不进主列表。
    deduped_main, deduped_late = split_late_entries(deduped, report_date)

    relevance_reasons = {}
    relevant_docs = []
    excluded_docs = []
    for doc in deduped_main:
        ok, reason = relevance(doc)
        relevance_reasons[doc.get("doc_id")] = reason
        (relevant_docs if ok else excluded_docs).append(doc)
    # 补录只列还保留的条目：notes 置 drop 的（重复转述）不再出现在附录。
    late_relevant = [
        doc for doc in deduped_late
        if relevance(doc)[0] and not notes.get(doc.get("doc_id"), {}).get("drop")
    ]

    scored = []
    for doc in relevant_docs:
        note = notes.get(doc.get("doc_id"), {})
        if note.get("drop"):
            continue
        value = score_doc(doc, report_date) + int(note.get("promote") or 0)
        scored.append((value, grade_doc(doc, value, report_date), doc))
    scored.sort(key=lambda row: (-row[0], -int(row[2].get("priority") or 0)))

    highlights = select_highlights(scored)
    # 国外条目按“事件主体”分节：主体在国外才进“每日国外动态”；
    # 中国政策/公司被外媒转述的，回国内段，并以国内源为准。
    foreign_highlights = [row for row in highlights if is_foreign(row[2])]
    domestic_highlights = [row for row in highlights if not is_foreign(row[2])]
    domestic_highlights, replaced_domestic = resolve_domestic_reporting(domestic_highlights)
    foreign_groups = merge_foreign_events(foreign_highlights)
    foreign_merged = len(foreign_highlights) - len(foreign_groups)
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
    repeated_note = (
        f"，与近 {CROSS_DAY_LOOKBACK_DAYS} 天已报重复剔除 {len(repeated_docs)} 条"
        if repeated_docs else ""
    )
    foreign_note = (
        f"，国外动态 {len(foreign_groups)} 条（同事件合并 {foreign_merged} 条）"
        if foreign_groups else ""
    )
    policy_highlights = [row for row in domestic_highlights if is_policy_doc(row[2])]
    industry_highlights = [row for row in domestic_highlights if not is_policy_doc(row[2])]
    kept_total = len(policy_highlights) + len(industry_highlights) + len(foreign_highlights)
    top_rows = sorted(domestic_highlights + foreign_highlights, key=lambda row: -row[0])
    if a_count:
        conclusion = (
            f"今天新增 {len(raw)} 条，去重后 {len(deduped)} 条{late_note}{repeated_note}；"
            f"与眸深相关 {len(relevant_docs)} 条（过滤 {len(excluded_docs)} 条），"
            f"进入重点 {kept_total} 条，其中 {a_count} 条必看、{b_count} 条可关注，"
            f"{len(deadlines)} 条带未来截止{foreign_note}。"
            f"重点：{display_title(top_rows[0][2], notes.get(top_rows[0][2].get('doc_id')), 36)}。"
        )
    else:
        conclusion = (
            f"今天新增 {len(raw)} 条，去重后 {len(deduped)} 条{late_note}{repeated_note}；"
            f"与眸深相关 {len(relevant_docs)} 条（过滤 {len(excluded_docs)} 条），"
            f"进入重点 {kept_total} 条{foreign_note}，"
            "没有达到 A 级的必看项，建议只做常规浏览。"
        )

    policy_highlights = [row for row in domestic_highlights if is_policy_doc(row[2])]
    industry_highlights = [row for row in domestic_highlights if not is_policy_doc(row[2])]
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

    lines += render_foreign_section(foreign_groups, notes, report_date, label)

    if late_relevant:
        # 被 notes 置 drop 的条目不进补录列表（例如同事件的重复转述）。
        lines += render_late_section(late_relevant, report_date, notes)

    lines += [
        f"## 本期数据（数据日期 {report_date}）",
        "",
        f"- 新增：{len(raw)} 条",
        f"- 去重后：{len(deduped)} 条（同日合并 {duplicate_count} 条，近 {CROSS_DAY_LOOKBACK_DAYS} 天已报剔除 {len(repeated_docs)} 条）",
        f"- 与眸深相关：{len(relevant_docs)} 条（过滤掉 {len(excluded_docs)} 条非相关）",
        f"- 进入重点：{kept_total} 条（政策 {len(policy_highlights)} / 行业 {len(industry_highlights)} / 国外 {len(foreign_highlights)}）",
        f"- 国外动态：{len(foreign_groups)} 条（原始 {len(foreign_highlights)} 条，同事件合并 {foreign_merged} 条）",
        f"- 国内事件的外媒转述：{replaced_domestic} 条（同事件已有国内源或重复转述，只保留一条）",
        f"- 补录（晚收录）：{len(late_relevant)} 条（国内早于统计日 {LATE_ENTRY_DAYS} 天、国外早于统计日 {FOREIGN_LATE_DAYS} 天，单列不占重点位）",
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
        f"- 收录口径：候选只按 `first_seen = {report_date}`；`publish_date` 早于统计日 {LATE_ENTRY_DAYS} 天以上（国外条目 {FOREIGN_LATE_DAYS} 天以上）的归入“补录（晚收录）”，不进主列表、不占重点位，但仍计入截止雷达。",
        "- 排序：核心词（标题优先）、申报/截止、层级、征求意见加权；泛行业排除词过滤；废止/未来日期/空摘要降权。",
        "- 国外动态：`region: 国外` 的源单独成节；同事件按标题相似度 + 中英文实体/动作对齐合并，保留最权威/最早一条，其余作“另见”；条数不设上限。",
        "- 再分发：`redistribute: internal` 的源（RoboHot）只进完整版/飞书/笔记，不进微信文本与长图。",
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
        # 对外版本（微信文本/长图）不放只允许内部再分发的源；国内段口径也一样。
        rows = [row for row in rows if clean(row[2].get("redistribute")) != "internal"]
        out = []
        for position, (value, grade, doc) in enumerate(rows, 1):
            note = notes.get(doc.get("doc_id"), {})
            label = f"[{display_label(doc)}]"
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
    # 微信版只保留：政策全部 + 国内行业/国外动态合计 10 条（国内默认多于国外）。
    wx_foreign_all = public_foreign_groups(foreign_groups)
    wx_industry, wx_foreign = select_wechat_industry(industry_highlights, wx_foreign_all)
    wx += [f"【{heading('每日行业热点', report_date, label, short=True)}】", ""]
    if wx_industry:
        wx += wx_section(wx_industry)
    else:
        wx += ["今日无新增行业热点。", ""]
    # 微信版（对外）：国外动态只放允许再分发的源；不加统计头、不加文末说明。
    wx += [f"【{heading('每日国外动态', report_date, label, short=True)}】", ""]
    if wx_foreign:
        wx += wx_section([(group["value"], group["grade"], group["doc"]) for group in wx_foreign])
    else:
        wx += ["今日无新增国外动态。", ""]
    wx_path = OUT_DIR / f"{report_date}_微信.txt"
    wx_path.write_text("\n".join(wx).rstrip() + "\n", encoding="utf-8")

    # 微信笔记转发版：微信“笔记转发”会压缩连续空行，空行用全角空格占位，
    # 视觉上仍是空行，但不会被当成空行删掉。海报仍读 _微信.txt。
    wx_forward_path = OUT_DIR / f"{report_date}_微信_转发.txt"
    wx_forward_path.write_text(
        "\n".join(line if line.strip() else "\u3000" for line in wx).rstrip() + "\n",
        encoding="utf-8",
    )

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
            out.append(f"### {position}. [{display_label(doc)}] {title}")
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
    note_lines += [f"# {heading('每日国外动态', report_date, label, short=True)}", ""]
    if foreign_groups:
        note_lines += note_section([(group["value"], group["grade"], group["doc"]) for group in foreign_groups])
    else:
        note_lines += ["今日无新增国外动态。", ""]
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
    for group in foreign_groups:
        doc = group["doc"]
        note = notes.get(doc.get("doc_id"), {})
        title = display_title(doc, note, 34)
        source = clean(doc.get("source_name")) or "国外"
        print(f"· [国外·{group['grade']}] {title}｜{source}｜{doc.get('source_url') or ''}")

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

