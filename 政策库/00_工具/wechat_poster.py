from pathlib import Path
from urllib.parse import urlparse
import argparse
import re
import sys
import qrcode
from PIL import Image, ImageDraw, ImageFont

LIB = Path(__file__).resolve().parents[1]
OUT_DIR = LIB / "06_报告输出" / "日报"
parser = argparse.ArgumentParser()
parser.add_argument("--date", required=True)
parser.add_argument("--no-qr", action="store_true")
args = parser.parse_args()
src = OUT_DIR / f"{args.date}_微信.txt"
out = OUT_DIR / f"{args.date}_微信长图{'' if args.no_qr else '_扫码'}.png"

W, M = 1080, 88
BG = (250, 249, 245)
INK = (26, 26, 26)
BODY = (45, 45, 45)
MUTED = (128, 124, 116)
ACCENT = (22, 78, 54)
RULE = (228, 223, 212)

F_TITLE = ImageFont.truetype("C:/Windows/Fonts/msyhbd.ttc", 68)
F_SUB = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 30)
F_LABEL = ImageFont.truetype("C:/Windows/Fonts/msyhbd.ttc", 26)
F_ITEM = ImageFont.truetype("C:/Windows/Fonts/msyhbd.ttc", 44)
F_SECTION_TITLE = ImageFont.truetype("C:/Windows/Fonts/msyhbd.ttc", 60)
F_SECTION = ImageFont.truetype("C:/Windows/Fonts/msyhbd.ttc", 36)
F_NOTICE = ImageFont.truetype("C:/Windows/Fonts/msyhbd.ttc", 30)
F_META = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 24)
F_BODY = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 32)
F_SMALL = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 22)

text = src.read_text(encoding="utf-8")
blocks = [b.strip() for b in text.strip().split("\n\n") if b.strip()]
first_lines = [l.strip() for l in blocks[0].splitlines() if l.strip()]
header = first_lines[0].strip("【】")
sections = [{"title": "", "notice": "", "items": []}]
default_title = header.split(" · ")[0].strip() if " · " in header else header
sections[0]["title"] = default_title
if len(first_lines) > 1:
    for line in first_lines[1:]:
        if line.startswith("今日无新增"):
            sections[0]["notice"] = line
current = sections[0]
for b in blocks[1:]:
    if b.startswith("【每日政策看点") or b.startswith("【每日行业热点"):
        raw = b.strip("【】").split(" · ")[0]
        title = raw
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
sections = [s for s in sections if s["title"] or s["notice"] or s["items"]]
items = [it for s in sections for it in s["items"]]

NO_START = set("\u3001\u3002\uff0c\uff1b\uff1a\uff09\u300b\u201d\u2019\uff01\uff1f")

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


def header_dates(header, date_arg):
    """从标题里的“（11.27-28）”读合并区间，读不到就退回 --date。"""
    year = int(date_arg[:4])
    match = re.search(
        r"[（(](?!\d{4}[.\-/])(\d{1,2})[.\-/](\d{1,2})"
        r"(?:\s*[-—–~至]\s*(?:(\d{1,2})[.\-/])?(\d{1,2}))?[）)]",
        header,
    )
    if match:
        month, first = int(match.group(1)), int(match.group(2))
        last_month = int(match.group(3)) if match.group(3) else None
        last = int(match.group(4)) if match.group(4) else None
        return year, month, first, last_month, last
    if "·" in header:
        tail = header.split("·")[-1].strip()
        single = re.match(r"(\d{1,2})-(\d{1,2})$", tail)
        if single:
            return year, int(single.group(1)), int(single.group(2)), None, None
    _, month, day = (int(part) for part in date_arg.split("-"))
    return year, month, day, None, None


probe = Image.new("RGB", (W, 10))
d = ImageDraw.Draw(probe)

# 先算高度
y = M
y += 18 + 78 + 20 + 44 + 26
for it in items:
    y += 34
    tl = wrap(d, it["title"], F_ITEM, W - 2 * M)
    bl = wrap(d, it["body"], F_BODY, W - 2 * M)
    y += len(tl) * 60 + 10 + 38 + 14 + len(bl) * 48
    if it["url"]:
        y += 36
    y += 54
y += 60

H = 6000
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
        title_font = fit_font(draw, section["title"], "C:/Windows/Fonts/msyhbd.ttc", 60, W - 2 * M)
        draw.text((M, y), section["title"], font=title_font, fill=INK)
        y += 82
        count = len(section["items"])
        sub = f"{date_cn} \u00b7 {count} \u6761" if count else date_cn
        draw.text((M, y), sub, font=F_SUB, fill=MUTED)
        y += 54
    if section["notice"]:
        for line in wrap(d, section["notice"], F_NOTICE, W - 2 * M):
            draw.text((M, y), line, font=F_NOTICE, fill=ACCENT)
            y += 44
        y += 14
    for idx, it in enumerate(section["items"]):
        draw.text((M, y), f"{it['num']}  /  {it['label']}", font=F_LABEL, fill=ACCENT)
        y += 34
        for line in wrap(d, it["title"], F_ITEM, W - 2 * M):
            draw.text((M, y), line, font=F_ITEM, fill=INK)
            y += 60
        y += 10
        draw.text((M, y), it["meta"], font=F_META, fill=MUTED)
        y += 38
        y += 14
        for line in wrap(d, it["body"], F_BODY, W - 2 * M):
            draw.text((M, y), line, font=F_BODY, fill=BODY)
            y += 48
        if it["url"]:
            y += 12
            if args.no_qr:
                draw.text((M, y + 20), "\u539f\u6587\uff1a" + urlparse(it["url"]).netloc, font=F_SMALL, fill=MUTED)
                y += 60
            else:
                qr = qrcode.make(it["url"]).convert("RGB").resize((200, 200), Image.NEAREST)
                qx = W - M - 200
                draw.rectangle([qx - 10, y - 10, qx + 210, y + 210], fill=(255, 255, 255))
                img.paste(qr, (qx, y))
                draw.text((M, y + 60), "\u539f\u6587\uff1a" + urlparse(it["url"]).netloc, font=F_SMALL, fill=MUTED)
                draw.text((M, y + 96), "\u957f\u6309\u4e8c\u7ef4\u7801\u8bc6\u522b\u539f\u6587", font=F_SMALL, fill=MUTED)
                y += 230
        y += 34
        if idx < len(section["items"]) - 1:
            draw.line([M, y, W - M, y], fill=RULE, width=1)
            y += 40
    y += 26

y += 20
draw.text((M, y), "\u539f\u6587\u94fe\u63a5\u89c1\u540c\u65e5\u6587\u5b57\u7248", font=F_SMALL, fill=MUTED)
y += 50
img = img.crop((0, 0, W, min(H, y + M)))
img.save(out, "PNG", optimize=True)
print(out, img.size)
