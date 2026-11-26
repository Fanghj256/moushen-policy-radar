#!/usr/bin/env python3
"""用 wechat-mp-download-mcp 拉公众号历史文章，逐篇交给 feed.py 入库。

只调用开源工具的 Python API，不复制其源码。

前置：
  pip install git+https://github.com/Facetomyself/wechat-mp-download-mcp.git
  在微信内置浏览器打开一次该号作者页（确认页），保持微信运行；
  会话密钥过期时需以管理员身份重跑本脚本。

用法：
  python wx_history_backfill.py --link <该号任意文章链接> --level 区级 --max-pages 5 --dry-run
"""
import argparse
import csv
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
FEED_PATH = HERE / "feed.py"


def find_url(row):
    for value in row.values():
        if value and ("mp.weixin.qq.com" in str(value)) and str(value).startswith("http"):
            return str(value)
    return ""


def main():
    parser = argparse.ArgumentParser(description="公众号历史文章补录")
    parser.add_argument("--link", required=True, help="该公众号任意一篇文章链接，用于定位 __biz")
    parser.add_argument("--level", default="上海市", help="入库层级：区级 / 上海市 / 国家 / 部委")
    parser.add_argument("--max-pages", type=int, default=5, help="最多翻几页，每页约 10 篇")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    try:
        from wechatdownload.app import App
    except ImportError:
        print(json.dumps({
            "ok": False,
            "error": "未安装 wechat-mp-download-mcp：pip install git+https://github.com/Facetomyself/wechat-mp-download-mcp.git",
        }, ensure_ascii=False, indent=2))
        return 1

    app = App()
    prepared = app.prepare_account(args.link)
    if not prepared.get("ok"):
        print(json.dumps(prepared, ensure_ascii=False, indent=2))
        return 1

    status = app.session_status()
    if not status.get("ready"):
        captured = app.capture_session()
        if not captured.get("verified"):
            print(json.dumps(captured, ensure_ascii=False, indent=2))
            return 1

    listed = app.list_history(max_pages=args.max_pages)
    if not listed.get("ok"):
        print(json.dumps(listed, ensure_ascii=False, indent=2))
        return 1

    manifest = Path(listed["manifest_path"])
    with manifest.open("r", encoding="utf-8") as handle:
        rows = list(csv.DictReader(handle))

    items = []
    for row in rows:
        url = find_url(row)
        if url:
            items.append({"url": url, "title": row.get("title") or ""})

    if args.dry_run:
        print(json.dumps({
            "ok": True,
            "dry_run": True,
            "biz": prepared.get("biz"),
            "count": len(items),
            "items": items[:20],
        }, ensure_ascii=False, indent=2))
        return 0

    ingested = 0
    for item in items:
        proc = subprocess.run(
            [sys.executable, str(FEED_PATH), item["url"], "--level", args.level],
            cwd=str(HERE),
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        if proc.returncode == 0:
            ingested += 1
    print(json.dumps({
        "ok": True,
        "biz": prepared.get("biz"),
        "found": len(items),
        "ingested": ingested,
    }, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())

