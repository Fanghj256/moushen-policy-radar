# -*- coding: utf-8 -*-
"""按标题/摘要判断日报条目标签，避免按信源机械映射。

标签：申报 / 公示 / 征求意见 / 政策 / 通知 / 新闻 / 解读 / 数据 / 竞品 / 原文
"""
from __future__ import annotations

import re

NEWS_HINTS = (
    "概念股", "股价", "走弱", "涨停", "跌停", "报道", "记者", "消息",
    "速递", "周报", "盘点", "榜单", "观察", "专访",
    "清算", "接盘", "收购", "破产", "裁员", "融资", "并购", "停业", "倒闭",
)
EN_NEWS_HINTS = (" says ", " said ", " ceo ", " reports ")
PUBLIC_NOTICE = (
    "公示", "名单", "拟认定", "拟入选", "入围", "拟支持", "拟立项",
    "拟奖励", "拟资助", "拟更名",
)
APPLICATION = (
    "申报", "征集", "遴选", "申报指南", "开始申报", "申报通知",
    "项目申报", "申报工作", "报名",
)
CONSULT = ("征求意见", "征求意见稿", "公开征求意见")
POLICY = (
    "国标", "国家标准", "强制性", "办法", "规定", "条例", "规划",
    "方案", "指引", "细则", "标准", "政策", "措施", "意见",
)
NOTICE = ("通知", "印发", "发布", "公告", "下达", "计划")
EN_POLICY = (
    "export control", "export license", "export licence", "regulation",
    "standard", "policy", "guideline", "ban", "license", "act",
)


def classify_type(doc: dict) -> str:
    """返回内容标签；优先看标题，其次摘要，最后才回退原 type。"""
    title = str(doc.get("title") or "")
    summary = str(doc.get("summary") or "")
    text = f"{title} {summary[:200]}"
    lower = text.lower()

    if any(word in lower for word in EN_NEWS_HINTS):
        return "新闻"
    if any(word in title for word in NEWS_HINTS):
        return "新闻"
    if any(word in title for word in PUBLIC_NOTICE):
        return "公示"
    if any(word in title for word in CONSULT):
        return "征求意见"
    if any(word in title for word in APPLICATION):
        return "申报"
    if any(word in title for word in POLICY) or any(
        re.search(rf"\b{re.escape(word)}s?\b", lower) for word in EN_POLICY
    ):
        return "政策"
    # 媒体源的新闻稿里，公司“发布新品”不是政府发文，别标成通知。
    notice_words = NOTICE
    if (str(doc.get("type") or "") == "新闻"
            and str(doc.get("source_name") or "") in MEDIA_SOURCES):
        notice_words = tuple(word for word in NOTICE if word != "发布")
    if any(word in title for word in notice_words):
        return "通知"

    original = str(doc.get("type") or "")
    if original in ("解读", "数据", "竞品"):
        return original
    # 媒体新闻优先于“摘要里提到通知”的判断：新闻稿常引用通知，但本身不是通知。
    if original == "新闻":
        return "新闻"
    if any(word in summary for word in NOTICE):
        return "通知"
    return original or "原文"

MEDIA_SOURCES = {
    "Robrief·中文", "The Robot Daily", "RoboHot·精选", "Physical AI Wire",
    "Physical AI 前沿雷达", "TechNode", "Robohub", "IEEE Spectrum·Robotics",
    "TechCrunch·Robotics", "第一财经·科技", "量子位",
}

UNIT_ALIASES = [
    ("徐汇新工办", ("徐汇区新型工业化推进办公室", "徐汇新工办", "徐汇区新工办", "新工办", "新型工业化办")),
    ("徐汇科委", ("徐汇区科委", "徐汇科委")),
    ("科委", ("上海市科学技术委员会", "上海市科委", "市科委", "科委")),
    ("经信委", ("上海市经济和信息化委员会", "上海市经信委", "市经信委", "经信委")),
    ("数据局", ("上海市数据局", "市数据局", "国家数据局")),
    ("人社局", ("上海市人力资源和社会保障局", "上海市人社局", "人社局")),
    ("市监局", ("上海市市场监督管理局", "上海市市监局", "市监局")),
    ("发改委", ("国家发展和改革委员会", "国家发展改革委", "国家发改委", "发改委")),
    ("网信办", ("中央网络安全和信息化委员会办公室", "中央网信办", "国家网信办", "网信办")),
    ("市场监管总局", ("国家市场监督管理总局", "市场监管总局")),
    ("国家标准委", ("国家标准化管理委员会", "国家标准委")),
    ("知识产权局", ("国家知识产权局", "知识产权局")),
    ("科技部", ("科学技术部", "科技部")),
    ("工信部", ("工业和信息化部", "工信部", "工信厅")),
    ("商务部", ("商务部",)),
    ("商务委", ("上海市商务委员会", "市商务委", "商务委")),
    ("海关总署", ("海关总署",)),
    ("国务院", ("国务院",)),
]


def policy_unit_label(doc: dict) -> str:
    """政策看点的分组标签：用发文单位，不用“新闻/申报/通知”。

    先认标题/摘要/issuer/source 里的机构名；认不到再用 issuer 去掉后缀。
    """
    title = str(doc.get("title") or "")
    summary = str(doc.get("summary") or "")
    issuer = str(doc.get("issuer") or "")
    source = str(doc.get("source_name") or "")
    # 先看标题、发文单位、信源；摘要里常引“党中央、国务院关于……”的套话，
    # 直接混在一起匹配会把市商务委的目录标成国务院。
    text = f"{title} {issuer} {source}"
    for label, aliases in UNIT_ALIASES:
        if any(alias in text for alias in aliases):
            return label
    summary_text = summary[:200]
    for label, aliases in UNIT_ALIASES:
        if any(alias in summary_text for alias in aliases):
            return label
    if source in MEDIA_SOURCES or issuer in MEDIA_SOURCES:
        return "政策"
    if issuer:
        short = issuer.split("·")[0].strip()
        short = short.replace("上海市", "").replace("上海", "")
        if short:
            return short
    return "政策"
