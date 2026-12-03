# -*- coding: utf-8 -*-
"""按标题/摘要判断日报条目标签，避免按信源机械映射。

标签：申报 / 公示 / 征求意见 / 政策 / 通知 / 新闻 / 解读 / 数据 / 竞品 / 原文
"""
from __future__ import annotations

NEWS_HINTS = (
    "概念股", "股价", "走弱", "涨停", "跌停", "报道", "记者", "消息",
    "速递", "周报", "盘点", "榜单", "观察", "专访",
)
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
    "standard", "policy", "guideline", "ban ", "license", "act ",
)


def classify_type(doc: dict) -> str:
    """返回内容标签；优先看标题，其次摘要，最后才回退原 type。"""
    title = str(doc.get("title") or "")
    summary = str(doc.get("summary") or "")
    text = f"{title} {summary[:200]}"
    lower = text.lower()

    if any(word in title for word in NEWS_HINTS):
        return "新闻"
    if any(word in title for word in PUBLIC_NOTICE):
        return "公示"
    if any(word in title for word in CONSULT):
        return "征求意见"
    if any(word in title for word in APPLICATION):
        return "申报"
    if any(word in title for word in POLICY) or any(word in lower for word in EN_POLICY):
        return "政策"
    if any(word in title for word in NOTICE):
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
