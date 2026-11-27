#!/usr/bin/env python3
"""从本机微信读取公众号文章，交给 feed.py 入库。

依赖 wx-cli（wx.exe）读取微信 4.x 的 biz_message 分片：
  wx biz-articles --account "徐汇" --json

用法：
  python wechat_mp.py --account 徐汇 --level 区级 --limit 30
  python wechat_mp.py --account 徐汇 --dry-run
"""
import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
LIB = HERE.parent
INDEX_PATH = LIB / "00_索引" / "index.json"
FEED_PATH = HERE / "feed.py"
ACCOUNTS_PATH = HERE / "wechat_accounts.json"


def wx_bin():
    env = os.environ.get("WX_BIN")
    if env:
        return env
    return str(Path(os.environ.get("USERPROFILE", "")) / ".local" / "bin" / "wx.exe")


def run_wx(args):
    binary = wx_bin()
    if not Path(binary).exists():
        raise RuntimeError(f"找不到 wx.exe：{binary}（先安装 wx-cli，或用 WX_BIN 指定）")
    proc = subprocess.run(
        [binary, *args],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if proc.returncode != 0:
        message = (proc.stderr or proc.stdout or "").strip()
        raise RuntimeError(message[:600] or f"wx 退出码 {proc.returncode}")
    return proc.stdout


def extract_list(output):
    text = output.strip()
    if not text:
        return []
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        start = min((i for i in (text.find("["), text.find("{")) if i >= 0), default=-1)
        if start < 0:
            raise RuntimeError(f"无法解析 wx 输出：{text[:200]}")
        data = json.loads(text[start:])
    if isinstance(data, list):
        return data
    if isinstance(data, dict):
        for key in ("items", "data", "results", "articles", "list"):
            value = data.get(key)
            if isinstance(value, list):
                return value
        for value in data.values():
            if isinstance(value, list):
                return value
    return []


def load_accounts():
    """只收白名单里的公众号；名称模糊匹配，level 用于入库层级。"""
    try:
        data = json.loads(ACCOUNTS_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return []
    return data.get("accounts", []) if isinstance(data, dict) else []


def load_indexed_urls():
    try:
        payload = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return set()
    return {
        doc.get("source_url")
        for doc in payload.get("documents", [])
        if doc.get("source_url")
    }


def main():
    parser = argparse.ArgumentParser(description="把本机微信里的公众号文章投喂进政策库")
    parser.add_argument("--account", default="", help="公众号名称，模糊匹配；不填则取全部")
    parser.add_argument("--level", default="", help="入库层级；不填时用公众号白名单里的 level")
    parser.add_argument("--limit", type=int, default=50, help="最多检查多少篇")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    wx_args = ["biz-articles", "--json", "-n", str(args.limit)]
    if args.account:
        wx_args += ["--account", args.account]

    try:
        articles = extract_list(run_wx(wx_args))
    except RuntimeError as error:
        print(json.dumps({"ok": False, "error": str(error)}, ensure_ascii=False, indent=2))
        return 1

    accounts = load_accounts()
    if not args.account:
        # 默认只处理白名单里的号，其余公众号一律忽略
        articles = [
            item for item in articles
            if any(account.get("name", "") in str(item.get("account") or "") for account in accounts)
        ]

    def level_for(item):
        if args.level:
            return args.level
        for account in accounts:
            if account.get("name", "") in str(item.get("account") or ""):
                return account.get("level", "上海市")
        return "上海市"

    indexed = load_indexed_urls()
    fresh = []
    seen = set()
    for item in articles:
        url = str(item.get("url") or "").strip()
        if not url.startswith("http") or url in seen:
            continue
        seen.add(url)
        if url in indexed:
            continue
        fresh.append(item)

    if args.dry_run:
        print(json.dumps({
            "ok": True,
            "dry_run": True,
            "total": len(articles),
            "new": len(fresh),
            "items": [
                {
                    "account": item.get("account"),
                    "title": item.get("title"),
                    "time": item.get("time") or item.get("timestamp"),
                    "url": item.get("url"),
                }
                for item in fresh
            ],
        }, ensure_ascii=False, indent=2))
        return 0

    results = []
    for item in fresh:
        url = item["url"]
        proc = subprocess.run(
            [sys.executable, str(FEED_PATH), url, "--level", level_for(item)],
            cwd=str(HERE),
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        ok = proc.returncode == 0
        results.append({
            "title": item.get("title"),
            "url": url,
            "ok": ok,
            "detail": (proc.stdout or proc.stderr or "").strip()[-400:] if not ok else "",
        })

    print(json.dumps({
        "ok": True,
        "total": len(articles),
        "new": len(fresh),
        "ingested": sum(1 for row in results if row["ok"]),
        "failed": sum(1 for row in results if not row["ok"]),
        "items": results,
    }, ensure_ascii=False, indent=2))
    return 0 if all(row["ok"] for row in results) else 1


if __name__ == "__main__":
    sys.exit(main())

