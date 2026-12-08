# -*- coding: utf-8 -*-
"""政策监测工作台 · v0.1 采集脚本

只做四件事：
  1. 按 01_信源配置/sources.yaml 采集列表
  2. 抓详情正文/日期/文号（HTML 源）
  3. 去重后写入 03_数据/policy_ledger.csv
  4. 生成 04_产出/政策台账.md 和 04_产出/日报/YYYY-MM-DD.md

用法：
    python 02_脚本/fetch.py
    python 02_脚本/fetch.py --source 上海市经信委
    python 02_脚本/fetch.py --no-detail      # 只抓列表，不抓详情（快）
"""
import argparse
import csv
import datetime as dt
import hashlib
import html
import json
import os
import re
import sys
import time
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from urllib.parse import urljoin

import requests
import urllib3
import yaml
from bs4 import BeautifulSoup

urllib3.disable_warnings()

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONF = os.path.join(BASE, "01_信源配置", "sources.yaml")
DATA = os.path.join(BASE, "03_数据")
OUT = os.path.join(BASE, "04_产出")
LEDGER = os.path.join(DATA, "policy_ledger.csv")
HEALTH = os.path.join(DATA, "source_health.csv")
CACHE = os.path.join(DATA, "items_cache.json")

UA = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                  "(KHTML, like Gecko) Chrome/124.0 Safari/537.36",
    "Accept-Language": "zh-CN,zh;q=0.9",
}

# 国内政策源均直连可达；显式忽略系统/环境代理（含 Windows 注册表代理），
# 避免本地代理未启动时全量采集失败（2026-11-20~22 连续 3 天 0 条事故根因）。
SESSION = requests.Session()
SESSION.trust_env = False

FIELDS = [
    "policy_id", "signal", "title", "level", "department", "doc_no",
    "publish_date", "deadline", "policy_type", "business_lines", "match",
    "action", "status", "owner", "confidence", "source_url", "source_name",
    "source_tier", "summary", "notes", "first_seen", "last_updated",
]

LEVEL_ORDER = ["国家", "上海市", "徐汇区", "杨浦区", "园区", "协会", "媒体", "同行"]

HEALTH_FIELDS = [
    "source_name", "level", "url", "type", "last_success", "last_error",
    "success_count", "fail_count", "status",
]

BIZ_RULES = [
    (["数据", "算力", "语料", "公共数据", "智算"], "04"),
    (["网信", "备案", "算法", "出境", "数据安全", "个人信息", "生成式"], "05"),
    (["标准", "专利", "知识产权", "认证", "商标"], "06"),
    (["人才", "职称", "落户", "补贴", "专项资金", "资金", "基金"], "07"),
    (["科技计划", "重点研发", "高新技术企业", "高企", "成果转化", "创新平台", "揭榜挂帅"], "02"),
    (["规划", "投资", "重大项目", "载体", "行动方案"], "03"),
    (["人工智能", "机器人", "具身智能", "智能制造", "技术改造", "技改", "产业"], "01"),
]

TOPIC_WORDS = [
    "人工智能", "机器人", "具身智能", "人形机器人", "智能制造", "智能体",
    "智能计算", "算力", "数据要素", "公共数据", "数据", "高企",
    "高新技术企业", "科技型中小企业", "创新型中小企业", "专精特新",
    "标准", "专利", "知识产权", "人才", "专项资金", "揭榜挂帅",
    "实验室", "场景", "试点", "芯片", "软件", "备案", "算法",
]

LOW_RELEVANCE = [
    "消费名品", "卫星互联网", "能源装备", "创意设计", "设计创新", "U35",
    "游戏电竞", "文化旅游", "农业", "金融", "生物医药", "大赛", "获奖",
    "入围", "总决赛", "答辩", "评审会", "枪支", "爆炸", "危险物品",
    "水运", "三峡", "数学理论", "放射性同位素", "城镇可持续", "消防车",
    "镍铁", "工矿靴", "铜合金", "低压电触头", "美发美容", "食品", "计量",
]


def today():
    return dt.date.today().isoformat()


def norm_space(s):
    return re.sub(r"\s+", " ", (s or "")).strip()


def clean_title(s):
    """去掉列表页标题尾部粘连的日期、路径或摘要。"""
    t = norm_space(s)
    t = re.sub(r"C:\\.*$", "", t)
    t = re.sub(r"https?://\S+$", "", t)
    t = re.sub(r"\s*20\d{2}[-/.年]\d{1,2}[-/.月]\d{1,2}日?\s*$", "", t)
    return norm_space(t)


def extract_title(a):
    """优先用 title 属性或标题子元素，避免把摘要/日期一起抓进来。"""
    title = a.get("title") or ""
    if not title:
        for sel in ["h1", "h2", "h3", "h4", ".title", ".news-title", "p.title", "div.title"]:
            node = a.select_one(sel)
            if node and node.get_text(" ", strip=True):
                title = node.get_text(" ", strip=True)
                break
    if not title:
        title = a.get_text(" ", strip=True)
    return clean_title(title)


def level_from_area(area):
    """按记录里的地区字段推断层级：区/县 -> 区级，上海市 -> 上海市，国家部委 -> 国家。"""
    text = str(area or "")
    if not text:
        return ""
    if any(key in text for key in ("区", "县")):
        return "区级"
    if "上海" in text:
        return "上海市"
    if any(key in text for key in ("国家", "部委", "全国")):
        return "国家"
    return ""


def passes_filter(title, src):
    kws = src.get("filter_keywords") or []
    if not kws:
        return True
    # 英文关键词按大小写不敏感匹配（标题常以大写字母开头）；中文不受影响。
    text = str(title or "").lower()
    return any(str(k).lower() in text for k in kws)


def clean_html_text(s):
    if not s:
        return ""
    s = re.sub(r"<script[\s\S]*?</script>", " ", s, flags=re.I)
    s = re.sub(r"<style[\s\S]*?</style>", " ", s, flags=re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    return norm_space(html.unescape(s))


# 英文月份缩写：Nov 30, 2026 / 30 Nov 2026 / Mon, 30 Nov 2026 ...
_MONTHS = {
    name: index
    for index, name in enumerate(
        ("jan", "feb", "mar", "apr", "may", "jun",
         "jul", "aug", "sep", "oct", "nov", "dec"),
        1,
    )
}


def parse_date(value):
    """把 2026-11-10 / 2026.11.02 / 2026年11月10日 / epoch / 英文日期
    （“Mon, 30 Nov 2026 07:11:47 +0000”“Nov 30, 2026”）转成 YYYY-MM-DD。"""
    if value is None:
        return ""
    if isinstance(value, (int, float)):
        v = float(value)
        if v > 1e12:  # 毫秒
            v /= 1000
        try:
            return dt.datetime.fromtimestamp(v).date().isoformat()
        except Exception:
            return ""
    s = str(value).strip()
    if not s:
        return ""
    m = re.search(r"(20\d{2})[-/.年](\d{1,2})[-/.月](\d{1,2})", s)
    if m:
        return f"{m.group(1)}-{int(m.group(2)):02d}-{int(m.group(3)):02d}"
    m = re.search(r"(20\d{2})(\d{2})(\d{2})", s)
    if m:
        return f"{m.group(1)}-{m.group(2)}-{m.group(3)}"
    # RSS/Atom 常见的 RFC 822 日期：Mon, 30 Nov 2026 07:11:47 +0000
    # 不认月份缩写，RSS 条目的日期会全空，落库时只能退化成入库日。
    if re.search(r"\d{1,2}\s+[A-Za-z]{3,9}\s+20\d{2}", s):
        try:
            return parsedate_to_datetime(s).date().isoformat()
        except (TypeError, ValueError):
            return ""
    # 国外站点的另一种写法：Nov 30, 2026 / Nov. 30 2026 / Nov 30 2026
    m = re.search(r"\b([A-Za-z]{3})[A-Za-z]*\.?\s+(\d{1,2}),?\s+(20\d{2})", s)
    if m and m.group(1).lower() in _MONTHS:
        return f"{m.group(3)}-{_MONTHS[m.group(1).lower()]:02d}-{int(m.group(2)):02d}"
    return ""


def get_path(obj, path):
    if not path:
        return obj
    cur = obj
    for key in str(path).split("."):
        if isinstance(cur, dict):
            cur = cur.get(key)
        elif isinstance(cur, list) and key.isdigit():
            cur = cur[int(key)]
        else:
            return None
    return cur


def http_get(url, referer=None):
    headers = dict(UA)
    if referer:
        headers["Referer"] = referer
    r = SESSION.get(url, headers=headers, timeout=30, verify=False)
    r.encoding = r.apparent_encoding or "utf-8"
    return r


def fetch_detail(url, src):
    """抓详情正文、日期、文号；失败返回空。"""
    try:
        r = http_get(url, referer=src.get("url") or src.get("list_url"))
        if r.status_code != 200:
            return {}
        soup = BeautifulSoup(r.text, "lxml")
        text = ""
        for sel in [src.get("detail_selector"), ".TRS_Editor", ".Article_content",
                    ".article-content", "#ivs_content", ".text-main", ".content", "article"]:
            if not sel:
                continue
            node = soup.select_one(sel)
            if node:
                t = norm_space(node.get_text("\n", strip=True))
                if len(t) > len(text):
                    text = t
            if len(text) > 80:
                break
        date = ""
        if src.get("date_meta"):
            meta = soup.find("meta", attrs={"name": re.compile(src["date_meta"], re.I)})
            if meta:
                date = parse_date(meta.get("content"))
        if not date and src.get("date_selector"):
            node = soup.select_one(src["date_selector"])
            if node:
                date = parse_date(node.get_text(" ", strip=True))
        if not date:
            # 常见“发布时间：2026-11-10”
            m = re.search(r"(?:发布时间|发布日期|时间|日期)[：:]\s*(20\d{2}[-/.年]\d{1,2}[-/.月]\d{1,2})", text[:500])
            if m:
                date = parse_date(m.group(1))
        doc_no = ""
        if src.get("doc_no_selector"):
            node = soup.select_one(src["doc_no_selector"])
            if node:
                doc_no = norm_space(node.get_text(" ", strip=True))
                doc_no = re.sub(r"^(文号|发文字号)[：:]\s*", "", doc_no)
        if not doc_no and not src.get("skip_doc_no_regex"):
            compact = re.sub(r"\s+", "", text[:1500])
            m = re.search(r"[\u4e00-\u9fa5]{1,12}〔20\d{2}〕\d+号", compact)
            if m:
                doc_no = m.group(0)
        return {"text": text[:200000], "date": date, "doc_no": doc_no, "url": r.url, "html": r.text}
    except Exception as exc:
        return {"error": str(exc)[:120]}


# 日期片段：2026-12-21 / 2026.12.21 / 2026年12月21日
_DATE_RE = r"20\d{2}\s*[-/.年]\s*\d{1,2}\s*[-/.月]\s*\d{1,2}\s*日?"
# 日期后面可能跟的时刻：9:00 / 24:00
_TIME_RE = r"(?:\s*\d{1,2}\s*[:：]\s*\d{2})?"
# 起止连接符：至 / 到 / 各类横线 / 波浪号
_RANGE_RE = r"(?:至|到|—|–|－|-|~|～)"
# 只有这些“申报窗口”词后面跟着起止两段日期，才认定是申报时间窗口。
_WINDOW_WORDS = (
    "网上申报", "在线申报", "网上填报", "在线填报",
    "申报时间", "申报日期", "申报期限", "申报期",
    "受理时间", "受理日期", "受理期限", "受理期",
    "填报时间", "报送时间", "提交时间", "申请时间", "报名时间",
    "征集时间", "截止时间", "截止日期",
)
_WINDOW_PREFIX = "(?:" + "|".join(_WINDOW_WORDS) + r")(?:时间|日期|期限|期|起止)?\s*[：:为]?\s*"
# 只写月日、不写年份：12月31日 / 10月20日
_MD_RE = r"\d{1,2}\s*月\s*\d{1,2}\s*日"
_DATE_ANY = rf"(?:{_DATE_RE}|{_MD_RE})"


def _date_fragment_to_iso(fragment, reference=""):
    """把“2026年12月5日”或“12月5日”统一成 YYYY-MM-DD。

    只写月日时按 reference（通常是发布日期）推年份；推算结果比参考日早
    30 天以上，视为跨年（12 月发文写“1 月 29 日”）。
    """
    if not fragment:
        return ""
    full = re.search(_DATE_RE, fragment)
    if full:
        return parse_date(full.group(0))
    month_day = re.search(r"(\d{1,2})\s*月\s*(\d{1,2})\s*日", fragment)
    if not month_day:
        return ""
    month, day = int(month_day.group(1)), int(month_day.group(2))
    ref = None
    if reference:
        try:
            ref = dt.date.fromisoformat(str(reference)[:10])
        except ValueError:
            ref = None
    year = ref.year if ref else dt.date.today().year
    try:
        candidate = dt.date(year, month, day)
    except ValueError:
        return ""
    if ref and candidate < ref - dt.timedelta(days=30):
        # 比发布日期还早一个多月，说明是别的年份的窗口（或是回看的旧通知），
        # 不猜年份，直接放弃，交给人工。
        return ""
    return candidate.isoformat()


def extract_deadline(text, reference=""):
    """从正文里提取申报截止日；拿不准就返回空串。

    规则（保守，宁可空也不猜）：
      1. 有明确申报窗口（“网上申报时间 2026年12月1日9:00-2026年12月21日24:00”）
         时取窗口结束日，不取起始日；
      2. 没有窗口、但有“截止时间 / 申报截止 / 请于……前”这类显式说法时，取该日期；
      3. 都没有就返回空串——不把正文第一个日期当截止日。
    """
    if not text:
        return ""
    body = re.sub(r"\s+", " ", str(text))

    # 1) 申报窗口：起 - 止，取结束日；结束日省略年份（“12月21日”）时沿用起始年份。
    window = re.search(
        rf"{_WINDOW_PREFIX}({_DATE_RE}){_TIME_RE}\s*{_RANGE_RE}\s*({_DATE_RE}){_TIME_RE}",
        body,
    )
    if window:
        start, end = parse_date(window.group(1)), parse_date(window.group(2))
        if end and (not start or end >= start):
            return end
    window_md = re.search(
        rf"{_WINDOW_PREFIX}({_DATE_RE}){_TIME_RE}\s*{_RANGE_RE}\s*(\d{{1,2}})\s*月\s*(\d{{1,2}})\s*日",
        body,
    )
    if window_md:
        start = parse_date(window_md.group(1))
        if start:
            end = f"{start[:4]}-{int(window_md.group(2)):02d}-{int(window_md.group(3)):02d}"
            if end >= start:
                return end

    # 2) 显式截止日：截止时间 / 截止到 / 申报截止……
    explicit = re.search(
        rf"(?:截止(?:时间|日期|日|期限)?|申报截止|报名截止|受理截止|提交截止|报送截止|填报截止|发送截止)"
        rf"\s*(?:[：:]|为|是|至|到|于)?\s*({_DATE_ANY})",
        body,
    )
    if explicit:
        return _date_fragment_to_iso(explicit.group(1), reference)

    # 3) “请于 X 前” / “请申请企业于 X 前完成线上填报” / “X 前提交”
    before = re.search(
        rf"请[^。；\n]{{0,15}}?(?:于|在)\s*({_DATE_ANY}){_TIME_RE}\s*之?前",
        body,
    )
    if before:
        return _date_fragment_to_iso(before.group(1), reference)
    before_action = re.search(
        rf"({_DATE_ANY}){_TIME_RE}\s*之?前\s*(?:完成)?(?:线上)?(?:提交|报送|上报|申报|反馈|填报|发送|上传)",
        body,
    )
    if before_action:
        return _date_fragment_to_iso(before_action.group(1), reference)

    # 4) “X 截止 / X 为止”
    tail = re.search(rf"({_DATE_ANY}){_TIME_RE}\s*(?:截止|为止)", body)
    if tail:
        return _date_fragment_to_iso(tail.group(1), reference)
    return ""


def classify(title, summary, src):
    text = f"{title} {summary}"
    lines = []
    for words, code in BIZ_RULES:
        if any(w in text for w in words):
            lines.append(code)
    if not lines:
        lines = ["01"]
    # 去重保序
    lines = list(dict.fromkeys(lines))

    match = "核心" if any(w in title for w in TOPIC_WORDS) else "参考"
    if any(w in title for w in LOW_RELEVANCE):
        match = "参考"
    if src.get("signal") in ("舆情", "同行"):
        match = "参考"

    if any(w in title for w in ["申报", "指南", "征集", "遴选", "截止", "认定"]):
        policy_type, action = "申报", "申报"
    elif any(w in title for w in ["备案", "安全", "出境", "算法", "监管"]):
        policy_type, action = "监管", "合规"
    elif any(w in title for w in ["标准", "认证", "专利", "知识产权"]):
        policy_type, action = "标准", "观察"
    elif any(w in title for w in ["人才", "职称", "落户"]):
        policy_type, action = "人才", "观察"
    elif any(w in title for w in ["规划", "方案", "行动", "计划"]):
        policy_type, action = "规划", "观察"
    else:
        policy_type, action = "其他", "观察"

    return {
        "business_lines": ";".join(lines),
        "match": match,
        "policy_type": policy_type,
        "action": action,
    }


def item_from(title, url, date, src, summary="", detail=None):
    detail = detail or {}
    publish_date = parse_date(date) or detail.get("date") or ""
    text = detail.get("text") or summary or ""
    cls = classify(title, text[:500], src)
    return {
        "policy_id": "p-" + hashlib.sha1(url.encode("utf-8")).hexdigest()[:10],
        "signal": src.get("signal", "政策"),
        "title": clean_title(title),
        "level": src.get("level", ""),
        "department": src.get("department", "") or src.get("name", ""),
        "doc_no": detail.get("doc_no", "") or src.get("doc_no", ""),
        "publish_date": publish_date,
        "deadline": extract_deadline(text, publish_date),
        "policy_type": cls["policy_type"],
        "business_lines": cls["business_lines"],
        "match": cls["match"],
        "action": cls["action"],
        "status": "待研判",
        "owner": "",
        "confidence": "中" if publish_date else "低",
        "source_url": url,
        "source_name": src.get("name", ""),
        "source_tier": src.get("source_tier", "L1"),
        "content": detail.get("text") or text,
        "html": detail.get("html") or "",
        "summary": norm_space((summary or text)[:300]),
        "notes": "自动采集；待人工研判",
        "first_seen": today(),
        "last_updated": today(),
    }


def fetch_html(src, no_detail=False):
    list_url = src["list_url"]
    r = http_get(list_url)
    if r.status_code != 200:
        raise RuntimeError(f"HTTP {r.status_code}")
    soup = BeautifulSoup(r.text, "lxml")
    pattern = re.compile(src["link_pattern"])
    date_re = re.compile(src["date_from_url"]) if src.get("date_from_url") else None
    items, seen = [], set()

    def add_item(href, title, date=""):
        if not href or not pattern.search(href):
            return
        url = urljoin(list_url, href)
        if url in seen:
            return
        title = clean_title(title)
        if len(title) < 6 or not passes_filter(title, src):
            return
        seen.add(url)
        items.append({"title": title, "url": url, "date": date})

    if src.get("link_source") == "onclick":
        # 有些政府站不用 <a>，而是 div[onclick="openW('/...')"]
        for el in soup.select("[onclick]"):
            onclick = el.get("onclick", "")
            m = re.search(r"['\"]([^'\"]+)['\"]", onclick)
            if not m:
                continue
            href = m.group(1)
            title = el.get("title") or el.get_text(" ", strip=True)
            date = ""
            if src.get("date_row_selector"):
                row = el.find_parent("tr") or el.parent
                if row:
                    dnode = row.select_one(src["date_row_selector"])
                    if dnode:
                        date = parse_date(dnode.get_text(" ", strip=True))
            add_item(href, title, date)
            if len(items) >= int(src.get("max_items", 10)):
                break
    else:
        for a in soup.find_all("a", href=True):
            href = a["href"].strip()
            if not pattern.search(href):
                continue
            date = ""
            if date_re:
                m = date_re.search(href)
                if m:
                    g = m.groups()
                    if len(g) >= 3:
                        date = f"{g[0]}-{int(g[1]):02d}-{int(g[2]):02d}"
                    else:
                        date = parse_date(g[0])
            if not date and src.get("list_date_selector"):
                node = a.select_one(src["list_date_selector"])
                if not node:
                    parent = a.find_parent(["li", "div", "tr"])
                    if parent:
                        node = parent.select_one(src["list_date_selector"])
                if node:
                    date = parse_date(node.get_text(" ", strip=True))
            if not date and src.get("date_from_title"):
                m = re.search(src["date_from_title"], a.get_text(" ", strip=True))
                if m:
                    date = parse_date(m.group(1))
            add_item(href, extract_title(a), date)
            if len(items) >= int(src.get("max_items", 10)):
                break

    out = []
    for i, it in enumerate(items, 1):
        detail = {}
        if not no_detail and src.get("fetch_detail", True):
            detail = fetch_detail(it["url"], src)
            time.sleep(float(src.get("detail_delay", 0.5)))
        out.append(item_from(it["title"], it["url"], it["date"], src, detail=detail))
        print(f"  [{i}/{len(items)}] {it['title'][:40]} | {it['date'] or detail.get('date') or '无日期'}")
    return out


def fetch_json(src):
    method = src.get("api_method", "GET").upper()
    headers = dict(UA)
    headers.update(src.get("api_headers") or {})
    url = src["api_url"]
    ctype = src.get("api_content_type", "json")
    queries = src.get("queries") or [None]
    all_rows = []

    for q in queries:
        body = src.get("api_body") or "{}"
        if isinstance(body, str) and q is not None:
            body = body.replace("{q}", str(q))
        if method == "POST":
            if ctype == "text":
                r = SESSION.post(url, headers={**headers, "Content-Type": "text/plain"},
                                  data=body.encode("utf-8") if isinstance(body, str) else body,
                                  timeout=30, verify=False)
            elif ctype == "form":
                if isinstance(body, str):
                    try:
                        body = json.loads(body)
                    except Exception:
                        pass
                r = SESSION.post(url, headers={**headers, "Content-Type": "application/x-www-form-urlencoded"},
                                  data=body, timeout=30, verify=False)
            else:
                if isinstance(body, str):
                    body = json.loads(body)
                r = SESSION.post(url, headers={**headers, "Content-Type": "application/json"},
                                  json=body, timeout=30, verify=False)
        else:
            params = None
            if isinstance(body, str) and body.strip().startswith("{"):
                params = json.loads(body)
            r = SESSION.get(url, headers=headers, params=params, timeout=30, verify=False)
        if r.status_code != 200:
            raise RuntimeError(f"HTTP {r.status_code} (q={q})")
        data = r.json()
        rows = get_path(data, src.get("items_path", ""))
        if not isinstance(rows, list):
            raise RuntimeError(f"items_path={src.get('items_path')} 不是列表 (q={q})")
        all_rows.extend(rows)
        if q is not None:
            time.sleep(0.4)

    # 多 query 去重
    seen, rows = set(), []
    for row in all_rows:
        key = str(get_path(row, src.get("url_field", "")) or get_path(row, src.get("title_field", "")) or "")
        if key and key in seen:
            continue
        if key:
            seen.add(key)
        rows.append(row)

    out = []
    for i, row in enumerate(rows[: int(src.get("max_items", 20))], 1):
        title = get_path(row, src.get("title_field", "title"))
        link = get_path(row, src.get("url_field", "url")) if src.get("url_field") else None
        if not link and src.get("url_template"):
            try:
                link = src["url_template"].format(**row)
            except Exception:
                link = None
        if not title or not link:
            continue
        title = clean_html_text(str(title))
        if len(title) < 6 or not passes_filter(title, src):
            continue
        link = str(link)
        if link.startswith("//"):
            link = "https:" + link
        elif link.startswith("/"):
            link = urljoin(src.get("url", ""), link)
        raw_date = get_path(row, src.get("date_field", "date"))
        fmt = src.get("date_format", "auto")
        if fmt == "epoch_ms" and isinstance(raw_date, (int, float)):
            date = parse_date(float(raw_date) / 1000)
        elif fmt == "epoch_s" and isinstance(raw_date, (int, float)):
            date = parse_date(raw_date)
        else:
            date = parse_date(raw_date)
        doc_no = ""
        if src.get("doc_no_fields"):
            parts = [str(get_path(row, f) or "") for f in src["doc_no_fields"]]
            doc_no = "".join(parts)
        dept = str(get_path(row, src.get("department_field", "")) or "") if src.get("department_field") else ""
        summary = get_path(row, src.get("summary_field", "")) if src.get("summary_field") else ""
        summary = clean_html_text(str(summary or ""))
        detail = {}
        if src.get("fetch_detail") and src.get("detail_selector") and link.startswith("http"):
            detail = fetch_detail(link, src)
            time.sleep(float(src.get("detail_delay", 0.4)))
        item = item_from(title, link, date, {**src, "department": dept or src.get("department", "")},
                         summary=summary, detail=detail)
        if doc_no:
            item["doc_no"] = doc_no
        if src.get("level_field"):
            hint = level_from_area(get_path(row, src.get("level_field", "")))
            if hint:
                item["level_hint"] = hint
        out.append(item)
        print(f"  [{i}/{len(rows)}] {title[:40]} | {date or '无日期'}")
    return out


def fetch_json_html(src):
    """适配 jpaas 一类接口：返回 JSON，真正的列表 HTML 在 data.html 里。"""
    params = dict(src.get("api_params") or {})
    if src.get("param_json"):
        params["paramJson"] = src["param_json"]
    headers = dict(UA)
    headers.update(src.get("api_headers") or {})
    r = SESSION.get(src["api_url"], headers=headers, params=params, timeout=30, verify=False)
    if r.status_code != 200:
        raise RuntimeError(f"HTTP {r.status_code}")
    data = r.json()
    html = get_path(data, src.get("html_path", "data.html")) or ""
    if not html:
        raise RuntimeError("JSON 里没有 data.html")
    soup = BeautifulSoup(html, "lxml")
    pattern = re.compile(src["link_pattern"])
    items, seen = [], set()
    for a in soup.find_all("a", href=True):
        href = a["href"].strip()
        if not pattern.search(href):
            continue
        url = urljoin(src.get("url") or src["api_url"], href)
        if url in seen:
            continue
        title = extract_title(a)
        if len(title) < 6 or not passes_filter(title, src):
            continue
        date = ""
        if src.get("list_date_selector"):
            li = a.find_parent("li") or a.parent
            if li:
                node = li.select_one(src["list_date_selector"])
                if node:
                    date = parse_date(node.get_text(" ", strip=True))
        seen.add(url)
        items.append({"title": title, "url": url, "date": date})
        if len(items) >= int(src.get("max_items", 10)):
            break

    out = []
    for i, it in enumerate(items, 1):
        detail = {}
        if src.get("fetch_detail", True):
            detail = fetch_detail(it["url"], src)
            time.sleep(float(src.get("detail_delay", 0.5)))
        out.append(item_from(it["title"], it["url"], it["date"], src, detail=detail))
        print(f"  [{i}/{len(items)}] {it['title'][:40]} | {it['date'] or detail.get('date') or '无日期'}")
    return out


def fetch_rss(src):
    r = http_get(src["list_url"])
    if r.status_code != 200:
        raise RuntimeError(f"HTTP {r.status_code}")
    root = ET.fromstring(r.content)
    rows = []
    for el in root.iter():
        tag = el.tag.split("}")[-1]
        if tag in ("item", "entry"):
            rows.append(el)
    out = []
    for i, row in enumerate(rows[: int(src.get("max_items", 20))], 1):
        vals = {}
        for child in row:
            tag = child.tag.split("}")[-1]
            vals.setdefault(tag, child.text or "")
        link = vals.get("link", "")
        if not link:
            for child in row:
                if child.tag.split("}")[-1] == "link" and child.get("href"):
                    link = child.get("href")
                    break
        title = clean_html_text(vals.get("title", ""))
        date = parse_date(vals.get("pubDate") or vals.get("published") or vals.get("updated"))
        summary = clean_html_text(vals.get("description") or vals.get("summary") or vals.get("content"))
        if not title or not link:
            continue
        out.append(item_from(title, link, date, src, summary=summary[:300]))
        print(f"  [{i}/{len(rows)}] {title[:40]} | {date or '无日期'}")
    return out


def load_ledger():
    if not os.path.exists(LEDGER):
        return {}
    with open(LEDGER, encoding="utf-8-sig", newline="") as f:
        return {row["source_url"]: row for row in csv.DictReader(f)}


def load_health():
    if not os.path.exists(HEALTH):
        return {}
    with open(HEALTH, encoding="utf-8-sig", newline="") as f:
        return {row["source_name"]: row for row in csv.DictReader(f)}


def save_health(health):
    os.makedirs(DATA, exist_ok=True)
    with open(HEALTH, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=HEALTH_FIELDS)
        w.writeheader()
        for row in health.values():
            w.writerow({k: row.get(k, "") for k in HEALTH_FIELDS})


def save_ledger(rows):
    os.makedirs(DATA, exist_ok=True)
    with open(LEDGER, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS)
        w.writeheader()
        for row in rows:
            w.writerow({k: row.get(k, "") for k in FIELDS})


def merge(existing, new_items):
    added = 0
    for item in new_items:
        url = item["source_url"]
        if url in existing:
            old = existing[url]
            old["last_updated"] = today()
            # 保留人工字段
            for k in ("status", "owner", "notes", "match", "action", "business_lines"):
                if old.get(k):
                    item[k] = old[k]
            existing[url] = {**old, **{k: v for k, v in item.items() if v}, }
        else:
            existing[url] = item
            added += 1
    return added


def md_escape(s):
    return str(s or "").replace("|", "\\|").replace("\n", " ")


def write_reports(rows):
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(os.path.join(OUT, "日报"), exist_ok=True)
    rows = sorted(rows, key=lambda r: (LEVEL_ORDER.index(r["level"]) if r["level"] in LEVEL_ORDER else 99,
                                       r.get("publish_date", "")), reverse=False)
    # 政策台账
    lines = ["# 政策台账", "",
             f"> 生成时间：{dt.datetime.now():%Y-%m-%d %H:%M} · 共 {len(rows)} 条",
             "> 数据主副本：`03_数据/policy_ledger.csv`；本文件由脚本生成，不手改。", ""]
    for level in LEVEL_ORDER:
        group = [r for r in rows if r["level"] == level]
        if not group:
            continue
        lines += [f"## {level}（{len(group)}）", "",
                  "| 日期 | 标题 | 类型 | 业务线 | 匹配 | 动作 | 来源 |",
                  "|---|---|---|---|---|---|---|"]
        for r in sorted(group, key=lambda x: x.get("publish_date", ""), reverse=True):
            title = f"[{md_escape(r['title'])}]({r['source_url']})"
            lines.append(f"| {r.get('publish_date','') or '—'} | {title} | {r.get('policy_type','')} | "
                         f"{r.get('business_lines','')} | {r.get('match','')} | {r.get('action','')} | "
                         f"{md_escape(r.get('source_name',''))} |")
        lines.append("")
    with open(os.path.join(OUT, "政策台账.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

    # 日报：今天首次入库的“核心”条目，按发布日期取前 10 条
    day = today()
    new_rows = [r for r in rows if r.get("first_seen") == day and r.get("match") == "核心"]
    new_rows.sort(key=lambda x: x.get("publish_date", ""), reverse=True)
    new_rows = new_rows[:10]
    dlines = [f"# 政策日报 · {day}", "",
              f"> 今日核心 {len(new_rows)} 条（按发布日期排序，最多 10 条）；自动采集，待人工研判。", ""]
    if not new_rows:
        dlines.append("今日没有新增核心条目。")
    for r in new_rows:
        dlines.append(f"- **[{r.get('level','')} · {r.get('policy_type','')}] [{md_escape(r['title'])}]({r['source_url']})**")
        dlines.append(f"  - {r.get('publish_date','') or '日期待确认'} · {r.get('source_name','')} · 业务线 {r.get('business_lines','')}")
        if r.get("summary"):
            dlines.append(f"  - {md_escape(r['summary'][:180])}")
    with open(os.path.join(OUT, "日报", f"{day}.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(dlines))

    # 舆情简报（媒体/同行）
    media = [r for r in rows if r["level"] in ("媒体", "同行")]
    mlines = ["# 舆情简报", "", f"> 共 {len(media)} 条；媒体/同行只做参考，不直接行动。", ""]
    for r in sorted(media, key=lambda x: x.get("publish_date", ""), reverse=True)[:30]:
        mlines.append(f"- [{md_escape(r['title'])}]({r['source_url']}) · {r.get('source_name','')} · {r.get('publish_date','') or '日期待确认'}")
    with open(os.path.join(OUT, "舆情简报.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(mlines))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--source", default=None, help="只跑指定信源名称（模糊匹配）")
    ap.add_argument("--no-detail", action="store_true", help="只抓列表，不抓详情")
    ap.add_argument("--reclassify", action="store_true", help="只重算标签，不重新采集")
    args = ap.parse_args()

    if args.reclassify:
        rows = list(load_ledger().values())
        for r in rows:
            r.update(classify(r.get("title", ""), r.get("summary", ""), r))
        save_ledger(rows)
        write_reports(rows)
        print(f"已重算 {len(rows)} 条标签，未重新采集。")
        return

    with open(CONF, encoding="utf-8") as f:
        conf = yaml.safe_load(f)
    defaults = conf.get("defaults") or {}
    sources = []
    for s in conf.get("sources", []):
        merged = {**defaults, **s}
        if args.source and args.source not in merged.get("name", ""):
            continue
        if not merged.get("enabled"):
            continue
        sources.append(merged)

    if not sources:
        print("没有启用的信源。检查 sources.yaml 的 enabled 或 --source。")
        return

    existing = load_ledger()
    health = load_health()
    now = dt.datetime.now().strftime("%Y-%m-%d %H:%M")
    all_new = []
    print(f"启用信源 {len(sources)} 个；已有台账 {len(existing)} 条")
    for src in sources:
        print(f"\n===== {src['name']} ({src.get('adapter')}) =====")
        h = health.get(src["name"]) or {
            "source_name": src["name"], "level": src.get("level", ""),
            "url": src.get("list_url") or src.get("api_url", ""),
            "type": src.get("adapter", ""), "success_count": "0",
            "fail_count": "0", "status": "待运行",
        }
        try:
            adapter = src.get("adapter", "html")
            if adapter == "html":
                items = fetch_html(src, no_detail=args.no_detail)
            elif adapter == "json":
                items = fetch_json(src)
            elif adapter == "json_html":
                items = fetch_json_html(src)
            elif adapter == "rss":
                items = fetch_rss(src)
            else:
                print(f"  跳过 adapter={adapter}")
                continue
            added = merge(existing, items)
            all_new.extend(items)
            h["last_success"] = now
            h["success_count"] = str(int(h.get("success_count") or 0) + 1)
            h["status"] = "正常" if items else "无新增"
            print(f"  新增 {added} 条，采集 {len(items)} 条")
        except Exception as exc:
            h["last_error"] = now
            h["fail_count"] = str(int(h.get("fail_count") or 0) + 1)
            h["status"] = "降级"
            print(f"  [失败] {type(exc).__name__}: {str(exc)[:160]}")
        health[src["name"]] = h

    rows = list(existing.values())
    save_ledger(rows)
    save_health(health)
    write_reports(rows)
    print(f"\n完成：台账 {len(rows)} 条；本次采集 {len(all_new)} 条；")
    print(f"  {LEDGER}")
    print(f"  {os.path.join(OUT, '政策台账.md')}")
    print(f"  {os.path.join(OUT, '日报', today() + '.md')}")


if __name__ == "__main__":
    main()
