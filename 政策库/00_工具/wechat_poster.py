"""微信长图：读 _微信.txt 生成 1080 宽的长图（可带原文二维码）。

标题里的日期优先从 _微信.txt 首行解析。日报的可见日期是数据日期 + 1 天
（数据日 11-30、标题 12-01），标题只有月日，所以按 --date 就近取年份，
跨年（12-31 → 01-01）不会写成上一年。条目标注的发布日保持事实日期。
"""
from __future__ import annotations

from datetime import date
from pathlib import Path
from urllib.parse import urlparse
import argparse
import re
import sys

import qrcode
from PIL import Image, ImageDraw, ImageFont

LIB = Path(__file__).resolve().parents[1]
OUT_DIR = LIB / "06_报告输出" / "日报"

W, M = 1080, 88
BG = (250, 249, 245)
INK = (26, 26, 26)
BODY = (45, 45, 45)
MUTED = (128, 124, 116)
ACCENT = (22, 78, 54)
RULE = (228, 223, 212)

FONT_DIR = "C:/Windows/Fonts"
# 画图用到的字号：(字体文件, 字号)。标题类按需 fit_font 缩字号，不在这里固定。
FONTS = {
    "sub": ("msyh.ttc", 30),
    "label": ("msyhbd.ttc", 26),
    "item": ("msyhbd.ttc", 44),
    "notice": ("msyhbd.ttc", 30),
    "meta": ("msyh.ttc", 24),
    "body": ("msyh.ttc", 32),
    "small": ("msyh.ttc", 22),
}

NO_START = set("\u3001\u3002\uff0c\uff1b\uff1a\uff09\u300b\u201d\u2019\uff01\uff1f")

# 微信文本的大标题：政策看点 / 行业热点 / 国外动态（2026-12-01 起第三段）。
SECTION_PREFIXES = ("【每日政策看点", "【每日行业热点", "【每日国外动态")

# 标题里的合并区间：“（11.27-28）”“（11.27）”；排除完整年份的“（2026-11-30）”。
RANGE_RE = re.compile(
    r"[（(](?!\d{4}[.\-/])(\d{1,2})[.\-/](\d{1,2})"
    r"(?:\s*[-—–~至]\s*(?:(\d{1,2})[.\-/])?(\d{1,2}))?[）)]"
)


def load_fonts() -> dict:
    return {name: ImageFont.truetype(f"{FONT_DIR}/{file}", size) for name, (file, size) in FONTS.items()}


def wrap(draw, s, font, maxw):
    out_lines, cur = [], ""
    for ch in s:
        if ch == "\n":
            out_lines.append(cur)
            cur = ""
            continue
        if draw.textlength(cur + ch, font=font) <= maxw:
            cur += ch
        else:
            if ch in NO_START and cur:
                out_lines.append(cur + ch)
                cur = ""
            else:
                out_lines.append(cur)
                cur = ch
    if cur:
        out_lines.append(cur)
    return out_lines


def fit_font(draw, s, path, size, maxw, min_size=36):
    """长标题自动缩字号，保证整行画得下；缩到 min_size 仍超宽再交给 wrap 折行。"""
    while size > min_size:
        font = ImageFont.truetype(path, size)
        if draw.textlength(s, font=font) <= maxw:
            return font
        size -= 2
    return ImageFont.truetype(path, min_size)


def parse_wechat_text(text: str) -> tuple[str, list]:
    """把 _微信.txt 拆成 (header, sections)，sections 里每段是 {title, notice, items}。

    header 是首行去掉【】后的标题，画日期用；item 的 meta 保留条目自己的发布日。
    """
    blocks = [b.strip() for b in text.strip().split("\n\n") if b.strip()]
    if not blocks:
        return "", []
    first_lines = [l.strip() for l in blocks[0].splitlines() if l.strip()]
    header = first_lines[0].strip("【】") if first_lines else ""
    sections = [{"title": "", "notice": "", "items": []}]
    default_title = header.split(" · ")[0].strip() if " · " in header else header
    sections[0]["title"] = default_title
    if len(first_lines) > 1:
        for line in first_lines[1:]:
            if line.startswith("今日无新增"):
                sections[0]["notice"] = line
    current = sections[0]
    for b in blocks[1:]:
        if b.startswith(SECTION_PREFIXES):
            title = b.strip("【】").split(" · ")[0]
            current = {"title": title, "notice": "", "items": []}
            sections.append(current)
            continue
        lines = [l.strip() for l in b.splitlines() if l.strip()]
        if len(lines) == 1 and lines[0].startswith("今日无新增"):
            current["notice"] = lines[0]
            continue
        if len(lines) < 3:
            continue
        num, rest = lines[0].split(". ", 1)
        label, title = rest[1:].split("] ", 1)
        current["items"].append({
            "num": num,
            "label": label,
            "title": title,
            "meta": lines[1],
            "body": lines[2],
            "url": lines[3] if len(lines) > 3 and lines[3].startswith("http") else "",
        })
    return header, [s for s in sections if s["title"] or s["notice"] or s["items"]]


def nearest_year(month: int, day: int, ref: date) -> int:
    """只有月日时选离参照日最近的那一年，跨年标题不会写成上一年。"""
    best = None
    for year in (ref.year - 1, ref.year, ref.year + 1):
        try:
            candidate = date(year, month, day)
        except ValueError:
            continue
        distance = abs((candidate - ref).days)
        if best is None or distance < best[0]:
            best = (distance, year)
    return best[1] if best else ref.year


def header_dates(header: str, date_arg: str) -> tuple:
    """从标题里的“（11.27-28）”读合并区间，读不到就退回 --date。

    日报标题写可见日期（数据日期 + 1 天），只有月日；年份按 --date 就近取，
    所以 12-31 的日报标题“01-01”会画成下一年 1 月 1 日。
    """
    try:
        ref = date.fromisoformat(date_arg)
    except ValueError:
        ref = date.today()
    match = RANGE_RE.search(header)
    if match:
        month, first = int(match.group(1)), int(match.group(2))
        last_month = int(match.group(3)) if match.group(3) else None
        last = int(match.group(4)) if match.group(4) else None
        return nearest_year(month, first, ref), month, first, last_month, last
    if "·" in header:
        tail = header.split("·")[-1].strip()
        single = re.match(r"(\d{1,2})-(\d{1,2})$", tail)
        if single:
            month, day = int(single.group(1)), int(single.group(2))
            return nearest_year(month, day, ref), month, day, None, None
    return ref.year, ref.month, ref.day, None, None


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="把 _微信.txt 画成微信长图")
    parser.add_argument("--date", required=True)
    parser.add_argument("--no-qr", action="store_true")
    args = parser.parse_args(argv)
    src = OUT_DIR / f"{args.date}_微信.txt"
    out = OUT_DIR / f"{args.date}_微信长图{'' if args.no_qr else '_扫码'}.png"

    header, sections = parse_wechat_text(src.read_text(encoding="utf-8"))
    items = [it for s in sections for it in s["items"]]
    fonts = load_fonts()

    probe = Image.new("RGB", (W, 10))
    d = ImageDraw.Draw(probe)

    # 先算高度：必须和下面的绘制步骤逐项对齐，否则会算出比实际内容矮的画布，
    # 最后 crop 时把后半段（板块标题之后的内容）直接切掉。
    y = M
    for section in sections:
        if section["title"]:
            y += 30 + 82 + 54          # 色块 + 标题 + 副标题
        if section["notice"]:
            y += len(wrap(d, section["notice"], fonts["notice"], W - 2 * M)) * 44 + 14
        for idx, it in enumerate(section["items"]):
            y += 34                     # 序号/类型
            y += len(wrap(d, it["title"], fonts["item"], W - 2 * M)) * 60 + 10
            y += 38 + 14                # 来源/日期 + 间距
            y += len(wrap(d, it["body"], fonts["body"], W - 2 * M)) * 48
            if it["url"]:
                y += 12
                y += 60 if args.no_qr else 230
            y += 34
            if idx < len(section["items"]) - 1:
                y += 40                 # 分隔线
        y += 26
    y += 20 + 50                        # 页脚

    # 画布高度按上面估算的 y 定；以前固定 6000，国外动态一多就会在 6000 处被裁掉。
    H = max(4000, int(y) + M)
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)

    y = M
    year, month, first_day, last_month, last_day = header_dates(header, args.date)
    if last_day:
        end_month = last_month or month
        if end_month == month:
            date_cn = f"{year}年{month}月{first_day}日-{last_day}日"
        else:
            date_cn = f"{year}年{month}月{first_day}日-{end_month}月{last_day}日"
    else:
        date_cn = f"{year}年{month}月{first_day}日"

    for section in sections:
        if section["title"]:
            draw.rectangle([M, y, M + 72, y + 8], fill=ACCENT)
            y += 30
            title_font = fit_font(draw, section["title"], f"{FONT_DIR}/msyhbd.ttc", 60, W - 2 * M)
            draw.text((M, y), section["title"], font=title_font, fill=INK)
            y += 82
            count = len(section["items"])
            sub = f"{date_cn} · {count} 条" if count else date_cn
            draw.text((M, y), sub, font=fonts["sub"], fill=MUTED)
            y += 54
        if section["notice"]:
            for line in wrap(d, section["notice"], fonts["notice"], W - 2 * M):
                draw.text((M, y), line, font=fonts["notice"], fill=ACCENT)
                y += 44
            y += 14
        for idx, it in enumerate(section["items"]):
            draw.text((M, y), f"{it['num']}  /  {it['label']}", font=fonts["label"], fill=ACCENT)
            y += 34
            for line in wrap(d, it["title"], fonts["item"], W - 2 * M):
                draw.text((M, y), line, font=fonts["item"], fill=INK)
                y += 60
            y += 10
            draw.text((M, y), it["meta"], font=fonts["meta"], fill=MUTED)
            y += 38
            y += 14
            for line in wrap(d, it["body"], fonts["body"], W - 2 * M):
                draw.text((M, y), line, font=fonts["body"], fill=BODY)
                y += 48
            if it["url"]:
                y += 12
                if args.no_qr:
                    draw.text((M, y + 20), "\u539f\u6587\uff1a" + urlparse(it["url"]).netloc, font=fonts["small"], fill=MUTED)
                    y += 60
                else:
                    qr = qrcode.make(it["url"]).convert("RGB").resize((200, 200), Image.NEAREST)
                    qx = W - M - 200
                    draw.rectangle([qx - 10, y - 10, qx + 210, y + 210], fill=(255, 255, 255))
                    img.paste(qr, (qx, y))
                    draw.text((M, y + 60), "\u539f\u6587\uff1a" + urlparse(it["url"]).netloc, font=fonts["small"], fill=MUTED)
                    draw.text((M, y + 96), "\u957f\u6309\u4e8c\u7ef4\u7801\u8bc6\u522b\u539f\u6587", font=fonts["small"], fill=MUTED)
                    y += 230
            y += 34
            if idx < len(section["items"]) - 1:
                draw.line([M, y, W - M, y], fill=RULE, width=1)
                y += 40
        y += 26

    y += 20
    draw.text((M, y), "\u539f\u6587\u94fe\u63a5\u89c1\u540c\u65e5\u6587\u5b57\u7248", font=fonts["small"], fill=MUTED)
    y += 50
    img = img.crop((0, 0, W, min(H, y + M)))
    img.save(out, "PNG", optimize=True)
    print(out, img.size)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
