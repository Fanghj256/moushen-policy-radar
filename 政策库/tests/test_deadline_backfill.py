# -*- coding: utf-8 -*-
"""截止日补抽的回归测试。

2026-12-08：这批申报通知里，截止日写法多是“请申请企业于 X 日前完成线上填报”
“截止时间为 10 月 20 日 18：00”“征集材料请于 12 月 31 日前报送”这类，
只写月日、或在“请”和“于”之间夹主语，旧规则抽不到。
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "00_工具"))

import fetch_core
from backfill_deadlines import plausible


class ExtractDeadlineTest(unittest.TestCase):
    def test_subject_between_please_and_deadline(self):
        text = "请申请企业于2027年1月29日前完成线上填报，线下报送时间另行通知。"
        self.assertEqual(fetch_core.extract_deadline(text, "2026-11-30"), "2027-01-29")

    def test_month_day_only_uses_publish_year(self):
        text = "申报发送截止时间为10月20日18：00，逾期不予受理。"
        self.assertEqual(fetch_core.extract_deadline(text, "2026-10-12"), "2026-10-20")

    def test_month_day_before_action(self):
        text = "征集材料请于12月31日前报送联系人邮箱，感谢支持。"
        self.assertEqual(fetch_core.extract_deadline(text, "2026-11-13"), "2026-12-31")

    def test_month_day_far_in_the_past_is_ignored(self):
        text = "截止时间为10月20日18：00。"
        self.assertEqual(fetch_core.extract_deadline(text, "2026-12-03"), "")

    def test_full_date_still_works(self):
        text = "申报截止日期：2026年12月5日"
        self.assertEqual(fetch_core.extract_deadline(text), "2026-12-05")


class PlausibleTest(unittest.TestCase):
    def test_window(self):
        self.assertTrue(plausible("2026-12-21", "2026-11-30"))
        self.assertFalse(plausible("2026-01-01", "2026-11-30"))
        self.assertFalse(plausible("2030-01-01", "2026-11-30"))


if __name__ == "__main__":
    unittest.main()