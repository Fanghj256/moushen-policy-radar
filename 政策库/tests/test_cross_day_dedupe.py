# -*- coding: utf-8 -*-
"""跨天重复新闻的回归测试。

2026-12-09：12-08 日报又出现「DeepSeek 入股温宇瓦力」「Weifan 天使轮」两条，
它们 12-07 已经报过；原因是同一事件被另一个源再抓一次，first_seen 变成新日期，
只按当天的 first_seen 去重挡不住。
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "00_工具"))

import daily_brief as brief


def doc(title, doc_id="X-1", summary=""):
    return {"doc_id": doc_id, "title": title, "summary": summary,
            "source_name": "Robrief·中文", "type": "新闻", "level": "研究"}


class SameNewsEventTest(unittest.TestCase):
    def test_deepseek_wenyu_repeat(self):
        old = doc("DeepSeek 入股机器人公司温宇瓦力 1.25%，只有另两家新股东的三分之一", "A")
        new = doc("DeepSeek 以约 1.25% 入股上海温宇瓦力，赶在天使轮进场", "B")
        self.assertTrue(brief.same_news_event(new, old))

    def test_weifan_angel_round_repeat(self):
        old = doc("北京机器人芯片公司 Weifan 完成数亿元天使轮融资", "A")
        new = doc("北大孵化的机器人芯片公司 Weifan 完成数亿元天使轮，年内第三笔融资", "B")
        self.assertTrue(brief.same_news_event(new, old))

    def test_same_company_different_product_not_repeat(self):
        old = doc("宇树发布 H1 人形机器人，主打轻量化", "A")
        new = doc("宇树发布 G1 人形机器人，主打低价", "B")
        self.assertFalse(brief.same_news_event(new, old))

    def test_different_companies_not_repeat(self):
        old = doc("优艾智合通过港交所聆讯，移动机器人进入半导体工厂", "A")
        new = doc("海柔创新爬架机器人签约量翻倍到 2 万台", "B")
        self.assertFalse(brief.same_news_event(new, old))

    def test_roundup_never_repeats(self):
        old = doc("科技周报｜字节跳动回应国产芯片；特斯拉八成收入来自机器人", "A")
        new = doc("科技周报｜字节跳动回应国产芯片；特斯拉八成收入来自机器人", "B")
        self.assertFalse(brief.same_news_event(new, old))

    def test_translated_titles_repeat(self):
        old = doc("Robrief: DeepSeek takes 1.25% stake in Wenyu Waley", "A")
        old["_note"] = {"title_zh": "DeepSeek 入股上海温宇瓦力 1.25%，为三家新股东中持股最少者"}
        new = doc("DeepSeek buys into Wenyu Waley ahead of angel round", "B")
        new["_note"] = {"title_zh": "DeepSeek 以约 1.25% 入股上海温宇瓦力，赶在天使轮进场"}
        self.assertTrue(brief.same_news_event(new, old))

    def test_listing_followup_not_repeat(self):
        old = doc("Youibot Passes Hong Kong Listing Hearing, Aiming to Be the First", "A")
        new = doc("Youibot’s Hong Kong IPO: How Its Robots Entered Semiconductor Factories", "B")
        self.assertFalse(brief.same_news_event(new, old))

    def test_motional_new_milestone_not_repeat(self):
        old = doc("Motional 在拉斯维加斯撤下 Uber Robotaxi 的安全员，距带安全员重新上线 264 天", "A")
        new = doc("Motional 在拉斯维加斯通过 Uber 上线全无人 robotaxi 服务", "B")
        self.assertFalse(brief.same_news_event(new, old))

    def test_filter_repeated_splits(self):
        old = doc("DeepSeek 入股机器人公司温宇瓦力 1.25%", "A")
        repeat = doc("DeepSeek 以约 1.25% 入股上海温宇瓦力", "B")
        fresh = doc("海柔创新爬架机器人签约量翻倍到 2 万台", "C")
        kept, repeated = brief.filter_repeated([repeat, fresh], [old])
        self.assertEqual([d["doc_id"] for d in kept], ["C"])
        self.assertEqual([d["doc_id"] for d in repeated], ["B"])


if __name__ == "__main__":
    unittest.main()