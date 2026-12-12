#!/usr/bin/env python3
"""投喂单篇文章进政策库（公众号 / 普通网页）。

用法：
  python feed.py "https://mp.weixin.qq.com/s/xxxx" --level 区级 --name "公众号·上海徐汇"
  python feed.py "https://..." --dry-run

复用 collect.py 的归档、去重、索引与变更记录逻辑；只处理一条链接。
"""
import argparse
import json
import re
import sys
from datetime import datetime
from types import SimpleNamespace

import requests
import urllib3
from bs4 import BeautifulSoup

import collect

urllib3.disable_warnings()

UA = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/124.0 Safari/537.36"
    ),
    "Accept-Language": "zh-CN,zh;q=0.9",
}

NOISE = (
    "预览时标签不可点",
    "微信扫一扫",
    "继续滑动看下一个",
    "轻点两下取消",
    "Scan with Weixin",
    "Got It",
    "Cancel",
    "Allow",
    "在小说阅读器读本章",
    "去阅读",
    "在公众号小说中沉浸阅读",
    "分析",
)


def clean(value):
    text = re.sub(r"[\u00a0\u200b\ufeff]", " ", str(value or ""))
    return re.sub(r"\s+", " ", text).strip()


def norm_date(text):
    text = str(text or "")
    match = re.search(r"(20\d{2})[-年/.](\d{1,2})[-月/.](\d{1,2})", text)
    if not match:
        return ""
    year, month, day = (int(part) for part in match.groups())
    return f"{year:04d}-{month:02d}-{day:02d}"


def text_block(node):
    """正文转纯文本。

    微信公众号常把数字、标点包在 <span> 里（“2026年12月18日”会被拆成
    2026 / 12 / 18），按元素换行会把日期拆散。这里优先按 <p> 段落取文本、
    段内不插换行，段落数够多就用它；否则退回按元素换行。
    """
    if not node:
        return ""
    paragraphs = []
    for para in node.find_all("p"):
        text = clean(para.get_text(""))
        if len(text) < 2:
            continue
        if any(noise in text for noise in NOISE):
            continue
        paragraphs.append(text)
    if len(paragraphs) >= 3:
        lines = paragraphs
    else:
        lines = []
        for line in node.get_text("\n").splitlines():
            line = clean(line)
            if len(line) < 2:
                continue
            if any(noise in line for noise in NOISE):
                continue
            lines.append(line)
    # 去掉连续重复行
    deduped = []
    for line in lines:
        if not deduped or deduped[-1] != line:
            deduped.append(line)
    return "\n".join(deduped)


def parse_wechat(html):
    soup = BeautifulSoup(html, "html.parser")

    title_node = soup.select_one("#activity-name") or soup.select_one("h1.rich_media_title")
    title = clean(title_node.get_text()) if title_node else ""
    if not title:
        meta = soup.select_one('meta[property="og:title"]')
        title = clean(meta.get("content")) if meta else ""

    account_node = soup.select_one("#js_name") or soup.select_one(".rich_media_meta_nickname")
    account = clean(account_node.get_text()) if account_node else ""
    if not account:
        meta = soup.select_one('meta[name="author"]')
        account = clean(meta.get("content")) if meta else ""

    published = ""
    time_node = soup.select_one("#publish_time")
    if time_node:
        published = norm_date(time_node.get_text())
    if not published:
        match = re.search(r'var\s+ct\s*=\s*"(\d{10})"', html)
        if match:
            published = datetime.fromtimestamp(int(match.group(1))).strftime("%Y-%m-%d")
    if not published:
        match = re.search(r'var\s+create_time\s*=\s*"([^"]+)"', html)
        if match and match.group(1).isdigit():
            published = datetime.fromtimestamp(int(match.group(1))).strftime("%Y-%m-%d")

    body = soup.select_one("#js_content")
    content = text_block(body)

    return {
        "kind": "wechat",
        "title": title,
        "account": account,
        "publish_date": published,
        "content": content,
    }


def parse_generic(html):
    soup = BeautifulSoup(html, "html.parser")
    title = ""
    meta = soup.select_one('meta[property="og:title"]')
    if meta and meta.get("content"):
        title = clean(meta.get("content"))
    if not title:
        node = soup.select_one("h1") or soup.select_one("title")
        title = clean(node.get_text()) if node else ""

    published = ""
    meta_date = soup.select_one('meta[property="article:published_time"]')
    if meta_date and meta_date.get("content"):
        published = norm_date(meta_date.get("content"))

    body = soup.select_one("article") or soup.select_one("main") or soup.body
    content = text_block(body)

    return {
        "kind": "web",
        "title": title,
        "account": "",
        "publish_date": published,
        "content": content,
    }


def main():
    parser = argparse.ArgumentParser(description="投喂单篇文章进政策库")
    parser.add_argument("url")
    parser.add_argument("--level", default="区级", help="区级 / 上海市 / 国家 / 部委 / 研究 / 国际")
    parser.add_argument("--name", default="", help="来源名，默认按公众号名生成")
    parser.add_argument("--signal", default="政策", help="政策 / 媒体 / 同行")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    response = requests.get(args.url, headers=UA, timeout=40, verify=False)
    response.raise_for_status()
    response.encoding = response.apparent_encoding or response.encoding
    html = response.text

    if "mp.weixin.qq.com" in args.url:
        parsed = parse_wechat(html)
    else:
        parsed = parse_generic(html)

    if not parsed["title"] or len(parsed["content"]) < 80:
        print(json.dumps({
            "ok": False,
            "error": "标题或正文为空，可能被反爬拦截",
            "title": parsed["title"],
            "content_length": len(parsed["content"]),
        }, ensure_ascii=False, indent=2))
        return 1

    source_name = args.name or (
        f"公众号·{parsed['account']}" if parsed["account"] else "网页投喂"
    )
    publish_date = parsed["publish_date"] or datetime.now().strftime("%Y-%m-%d")

    item = {
        "title": parsed["title"],
        "content": parsed["content"],
        "summary": collect.make_summary(parsed["content"], parsed["title"]),
        "publish_date": publish_date,
        "source_url": args.url,
        "source_name": source_name,
        "html": html,
        "policy_type": "",
    }

    if args.dry_run:
        print(json.dumps({
            "ok": True,
            "dry_run": True,
            "kind": parsed["kind"],
            "title": item["title"],
            "source_name": source_name,
            "publish_date": publish_date,
            "content_length": len(item["content"]),
            "head": item["content"][:160],
        }, ensure_ascii=False, indent=2))
        return 0

    src = {
        "name": source_name,
        "level": args.level,
        "signal": args.signal,
        "source_tier": "L1",
        "adapter": "manual",
        "_manual_items": [item],
    }
    result = collect.run_source(src, SimpleNamespace(limit=None), {})

    index = collect.load_json(collect.INDEX_PATH, {"documents": []})
    saved = next(
        (doc for doc in index.get("documents", []) if doc.get("source_url") == args.url),
        None,
    )
    print(json.dumps({
        "ok": True,
        "title": item["title"],
        "source_name": source_name,
        "publish_date": publish_date,
        "result": result,
        "doc_id": saved.get("doc_id") if saved else "",
        "folder": saved.get("folder") if saved else "",
    }, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())

