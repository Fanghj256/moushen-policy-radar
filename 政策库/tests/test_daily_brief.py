# -*- coding: utf-8 -*-
"""日报收录口径测试：晚收录（补录）条目不进主列表。

背景：候选只按 first_seen == report_date 选，会出现 11-11 发布、11-30 才入库的条目
占掉 11-30 日报主列表。现在的规则：候选仍按 first_seen，但 publish_date 早于
统计日 7 天以上的单列“补录（晚收录）”，不进主列表、不占重点位。
"""
import unittest

import support  # noqa: F401  （把 00_工具 放进 sys.path）

import daily_brief

REPORT_DATE = "2026-11-30"


def make_doc(doc_id, publish_date, first_seen=REPORT_DATE, **extra):
    doc = {
        "doc_id": doc_id,
        "title": "上海市具身智能机器人创新产品推荐目录申报通知",
        "level": "上海",
        "type": "申报",
        "publish_date": publish_date,
        "first_seen": first_seen,
        "deadline": "",
        "summary": "面向具身智能与机器人产品的申报通知。",
        "source_url": "https://example.gov.cn/notice/1",
    }
    doc.update(extra)
    return doc


class LateEntryRuleTest(unittest.TestCase):
    def test_published_long_ago_is_late(self):
        # 11-11 发布、11-30 才入库 -> 补录
        self.assertTrue(daily_brief.is_late_entry(make_doc("SH-1", "2026-11-11"), REPORT_DATE))

    def test_recent_publish_stays_in_main_list(self):
        self.assertFalse(daily_brief.is_late_entry(make_doc("SH-2", "2026-11-28"), REPORT_DATE))

    def test_seven_day_boundary(self):
        # 正好早 7 天算补录；早 6 天算正常
        self.assertTrue(daily_brief.is_late_entry(make_doc("SH-3", "2026-11-23"), REPORT_DATE))
        self.assertFalse(daily_brief.is_late_entry(make_doc("SH-4", "2026-11-24"), REPORT_DATE))

    def test_same_day_publish_is_not_late(self):
        self.assertFalse(daily_brief.is_late_entry(make_doc("SH-5", REPORT_DATE), REPORT_DATE))

    def test_missing_or_bad_publish_date_is_not_late(self):
        # 日期缺失/不规范时不误判，仍按 first_seen 进主列表
        self.assertFalse(daily_brief.is_late_entry(make_doc("SH-6", ""), REPORT_DATE))
        self.assertFalse(daily_brief.is_late_entry(make_doc("SH-7", "未知"), REPORT_DATE))


class SplitTest(unittest.TestCase):
    def test_split_keeps_all_first_seen_candidates(self):
        docs = [
            make_doc("SH-1", "2026-11-11"),
            make_doc("SH-2", "2026-11-28"),
            make_doc("SH-3", "2026-11-30"),
        ]
        main, late = daily_brief.split_late_entries(docs, REPORT_DATE)
        self.assertEqual([doc["doc_id"] for doc in late], ["SH-1"])
        self.assertEqual([doc["doc_id"] for doc in main], ["SH-2", "SH-3"])

    def test_split_of_empty_list(self):
        self.assertEqual(daily_brief.split_late_entries([], REPORT_DATE), ([], []))


class LateSectionTest(unittest.TestCase):
    def test_section_shows_publish_and_first_seen(self):
        text = "\n".join(daily_brief.render_late_section([make_doc("SH-1", "2026-11-11")], REPORT_DATE))
        self.assertIn("补录（晚收录）", text)
        self.assertIn("2026-11-11 发布", text)
        self.assertIn("入库 2026-11-30", text)
        self.assertIn("SH-1", text)

    def test_section_is_empty_when_nothing_late(self):
        self.assertEqual(daily_brief.render_late_section([], REPORT_DATE), [])


if __name__ == "__main__":
    unittest.main()