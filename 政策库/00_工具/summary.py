# -*- coding: utf-8 -*-
"""摘要生成：按完整句子收尾，不做半句硬截断。

采集（00_采集/collect.py、feed.py）、一次性导入（import_existing.py）和
回填（backfill_summaries.py）共用这一套规则。

规则：
1. 先去掉重复的标题、主送机关（“各有关单位：”）；
2. 按句号/问号/叹号/分号断句，累积到 240 字以内；
3. 遇到落款、日期、“（此件公开）”就收尾；
4. 只在单句本身超长时才退到逗号处截断，并明确加省略号。
"""
from __future__ import annotations

import re

DEFAULT_LIMIT = 240
HARD_LIMIT = 360
MIN_CHARS = 60

_HEADING = re.compile(
    r"^(?:[一二三四五六七八九十]+、|（[一二三四五六七八九十]+）|\([一二三四五六七八九十]+\)"
    r"|\d+[.、．]|（\d+）|\(\d+\))"
)
_META_PREFIXES = (
    "来源：", "来源:", "原文：", "原文:", "发布日期", "发布时间",
    "文号：", "文号:", "编辑：", "责任编辑", "审核：", "排版：",
    "附件：", "附件:", "点击上方", "点击蓝字", "关注我们",
)
_SIGNATURE = re.compile(
    r"^(?:"
    r"20\d{2}年\d{1,2}月\d{1,2}日"
    r"|（?此件(?:公开|主动公开|依申请公开)）?"
    r"|[\u4e00-\u9fa5]{2,30}(?:局|委|厅|部|办|政府|委员会|办公室|公司|协会|中心)"
    r"(?:[\s　]+[\u4e00-\u9fa5]{2,30}(?:局|委|厅|部|办|政府|委员会|办公室|公司|协会|中心))*"
    r"(?:[\s　]*20\d{2}年\d{1,2}月\d{1,2}日)?"
    r")[。！？!?]?$"
)
_SIGNATURE_PREFIX = re.compile(
    r"^(?:"
    r"20\d{2}年\d{1,2}月\d{1,2}日"
    r"|（?此件(?:公开|主动公开|依申请公开)）?"
    r"|[\u4e00-\u9fa5]{2,30}(?:局|委|厅|部|办|政府|委员会|办公室|公司|协会|中心)"
    r"(?=[\s　（]|20\d{2}年)"
    r")"
)
_SALUTATION_ANY = re.compile(
    r"(?:^|[\s　])((?:各[^：:]{0,120}|[^：:]{2,60}(?:单位|部门|政府|委员会|局|厅|办公室|同志们|各位)))[：:]\s*"
)


def clean_line(value: str) -> str:
    text = str(value or "")
    text = text.replace("\u3000", " ").replace("\xa0", " ").replace("\u200b", "")
    text = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", text)
    text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", text)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"[*_`~]+", "", text)
    text = re.sub(r"[ \t]+", " ", text)
    return text.strip()


def _strip_title_prefix(line: str, title: str) -> str:
    title_chars = [ch for ch in title if not ch.isspace()]
    if not title_chars:
        return line
    pattern = r"\s*".join(re.escape(ch) for ch in title_chars)
    match = re.match(pattern + r"\s*[：:]*\s*", line)
    if match:
        rest = line[match.end():]
        # 标题后面必须还有正文；否则整行就是标题，丢掉
        return rest
    return line


def _strip_leading_header(line: str) -> str:
    """去掉公众号页头（“XX 2026年… 点击蓝字关注我们”）和正文前的标题/文号/主送机关。"""
    line = re.sub(r"^.{0,40}?点击(?:蓝字)?\s*关注我们\s*", "", line)
    line = re.sub(r"^begin-->", "", line).strip()
    match = _SALUTATION_ANY.search(line[:260])
    if match and match.start() <= 200:
        rest = line[match.end():].strip()
        if len(rest) >= 20:
            return rest
    return line


def body_lines(content: str, title: str = "") -> list[str]:
    """去掉标题、来源行、图片、重复行，留下正文段落。"""
    text = re.sub(r"^---\s*\n.*?\n---\s*\n", "", str(content or ""), flags=re.S)
    title_clean = re.sub(r"\s+", "", clean_line(title))
    lines: list[str] = []
    for raw in text.splitlines():
        if raw.strip().startswith("#") or raw.strip().startswith(">"):
            continue
        line = clean_line(raw)
        if not line or line in ("---", "***"):
            continue
        if any(line.startswith(prefix) for prefix in _META_PREFIXES):
            continue
        compact = re.sub(r"\s+", "", line)
        if title_clean:
            if compact == title_clean:
                continue
            if compact.startswith(title_clean) and len(compact) - len(title_clean) <= 2:
                continue
            line = _strip_title_prefix(line, title_clean)
            line = line.strip()
            if not line:
                continue
        if len(line) < 2:
            continue
        lines.append(line)
    out: list[str] = []
    for line in lines:
        if not out or out[-1] != line:
            out.append(line)
    if out:
        out[0] = _strip_leading_header(out[0])
    return out


def _join(lines: list[str]) -> str:
    text = ""
    for line in lines:
        if text:
            if text[-1] in "：:" and _HEADING.match(line):
                text = text.rstrip("：:") + "。"
            elif text[-1] not in "。！？!?；;：:":
                text += "。"
        text += line
        if _HEADING.match(line) and text[-1] not in "。！？!?；;：:":
            text += "。"
    return text


def _squash(text: str) -> str:
    """压掉换行和多余空格，但保留英文单词之间的一个空格。"""
    text = re.sub(r"\s+", " ", str(text or "")).strip()
    text = re.sub(r"(?<=[\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])", "", text)
    text = re.sub(r"(?<=[\u4e00-\u9fff])\s+(?=[，。！？；：、“”‘’（）《》【】…—])", "", text)
    text = re.sub(r"(?<=[，。！？；：、“”‘’（）《》【】…—])\s+(?=[\u4e00-\u9fff])", "", text)
    return text


def _close(text: str) -> str:
    text = _squash(text)
    text = text.replace("：。", "。").replace(":.", ".")
    text = text.rstrip("，、,;；:： ")
    if not text:
        return ""
    if text[-1] in "：:":
        text = text[:-1].rstrip()
        if not text:
            return ""
    if text[-1] not in "。！？!?…":
        text += "。"
    return text


def _cut_at_clause(text: str, limit: int) -> str:
    window = _squash(text)[: max(limit - 1, 1)]
    for mark in ("，", "、", ",", "；", ";", "："):
        pos = window.rfind(mark)
        if pos >= MIN_CHARS // 2:
            return window[:pos].rstrip("，、,;；:： ") + "…"
    return window.rstrip("，、,;；:： ") + "…"


def _sentences(text: str) -> list[str]:
    parts = re.split(r"(?<=[。！？!?；;])(?=[^”’\"）」』】]|$)", text)
    return [part.strip() for part in parts if part.strip()]


def _is_signature_start(sentence: str) -> bool:
    if _SIGNATURE.match(sentence):
        return True
    if re.match(r"^附件(?:下载)?[:：]", sentence):
        return True
    match = _SIGNATURE_PREFIX.match(sentence)
    if not match:
        return False
    head = sentence[: match.end() + 50]
    return bool(re.search(r"20\d{2}年\d{1,2}月\d{1,2}日|此件|附件", head))


def _trim_tail(text: str) -> str:
    for pattern in (r"附件[:：]", r"（?此件(?:公开|主动公开|依申请公开)）?"):
        match = re.search(pattern, text)
        if match and match.start() >= MIN_CHARS and len(text) - match.start() <= 100:
            return text[: match.start()]
    return text


def make_summary(content: str, title: str = "", limit: int = DEFAULT_LIMIT) -> str:
    """从全文抽一段摘要；正常情况停在一个完整的句子上。"""
    lines = body_lines(content, title)
    if not lines:
        return _close(clean_line(title))

    text = _join(lines)

    out = ""
    for sentence in _sentences(text):
        heading = _HEADING.match(sentence)
        if heading:
            if len(sentence) <= 30:
                if out:
                    break
                continue
            rest = sentence[heading.end():].lstrip("：:，,。 ")
            # “一、申报条件 申报单位应…”：丢掉小标题，保留正文
            if " " in rest[:20]:
                tail = rest.split(" ", 1)[1].lstrip()
                if len(tail) >= 20:
                    rest = tail
            if len(rest) >= 20:
                sentence = rest
        if _is_signature_start(sentence):
            if out:
                break
            continue
        if len(out) + len(sentence) <= limit:
            out += sentence
            continue
        if not out:
            if len(sentence) <= HARD_LIMIT:
                out = sentence
                continue
            return _cut_at_clause(sentence, HARD_LIMIT)
        return _close(out)
    out = _trim_tail(out)
    return _close(out) or _close(clean_line(title))


def excerpt(text: str, limit: int) -> str:
    """给日报、微信等短版面使用：按完整句子收缩，必要时在逗号处断并加省略号。"""
    text = _squash(text)
    if len(text) <= limit:
        return text
    out = ""
    for sentence in _sentences(text):
        if len(out) + len(sentence) <= limit:
            out += sentence
            continue
        if out:
            return _close(out)
        return _cut_at_clause(sentence, limit)
    return _close(out)

