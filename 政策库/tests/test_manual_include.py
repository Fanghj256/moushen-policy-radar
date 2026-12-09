# -*- coding: utf-8 -*-
"""人工投喂条目的两处小修。

1. 截止日窗口写成「受理时间为：2026年12月18日8:00 至 2027年1月5日16:00」，
   「为」和冒号连在一起，旧正则只吞一个字符，抽不到截止日。
2. 关键词表没覆盖到的政策/申报（如工信部 9 个重点专项），可以在索引里标
   force_include: true，直接算相关，进日报和台账。
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "00_工具"))

import daily_brief as brief
import fetch_core


class DeadlineWindowTest(unittest.TestCase):
    def test_colon_after_wei(self):
        text = ("项目申报单位网上填报申报书的受理时间为："
                "2026年12月18日8:00至2027年1月5日16:00。")
        self.assertEqual(fetch_core.extract_deadline(text, "2026-12-08"), "2027-01-05")

    def test_plain_window_still_works(self):
        text = "网上申报时间：2026年12月1日9:00-2026年12月21日24:00"
        self.assertEqual(fetch_core.extract_deadline(text), "2026-12-21")


class ForceIncludeTest(unittest.TestCase):
    def test_force_include_marks_relevant(self):
        doc = {"doc_id": "X-1", "title": "关于做好工信部主责国家重点研发计划重点专项申报工作的通知",
               "summary": "各有关单位：现将有关事项通知如下。", "force_include": True}
        ok, reason = brief.relevance(doc)
        self.assertTrue(ok)
        self.assertIn("force_include", reason)

    def test_without_flag_still_filtered(self):
        doc = {"doc_id": "X-2", "title": "关于做好工信部主责国家重点研发计划重点专项申报工作的通知",
               "summary": "各有关单位：现将有关事项通知如下。"}
        self.assertFalse(brief.relevance(doc)[0])


if __name__ == "__main__":
    unittest.main()