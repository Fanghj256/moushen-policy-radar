# -*- coding: utf-8 -*-
"""截止日提取的回归测试。

背景：旧实现按“申报时间”取第一个日期，把
“网上申报时间2026年12月1日9:00-2026年12月21日24:00”的起始日当成截止日；
现在优先识别申报窗口并取结束日，没有明确窗口时返回空串。
"""
import unittest

import support  # noqa: F401  （把 00_工具 放进 sys.path）

import fetch_core

# 上海第16批《上海市创新产品推荐目录》申报通知里的两段原文
PATENT_WINDOW = "（三）产品在三年内（2023年11月30日至2026年11月30日）取得发明专利权或集成电路布图设计专有权。"
APPLY_WINDOW = "（二）网上申报时间2026年12月1日9:00-2026年12月21日24:00，过时不予受理。（以系统显示时间为准。临近截止时间系统拥堵，建议尽早提交）。"


class WindowTest(unittest.TestCase):
    """有明确申报窗口：取结束日，不取起始日。"""

    def test_real_notice_window_cross_month(self):
        self.assertEqual(fetch_core.extract_deadline(PATENT_WINDOW + APPLY_WINDOW), "2026-12-21")

    def test_window_with_zhi(self):
        text = "申报时间：2026年11月28日至2026年12月5日，逾期不再受理。"
        self.assertEqual(fetch_core.extract_deadline(text), "2026-12-05")

    def test_window_numeric_dates(self):
        text = "受理时间 2026-11-28 至 2026-12-05"
        self.assertEqual(fetch_core.extract_deadline(text), "2026-12-05")

    def test_window_end_without_year(self):
        text = "网上申报：2026年12月1日至12月21日"
        self.assertEqual(fetch_core.extract_deadline(text), "2026-12-21")

    def test_window_with_dash_variants(self):
        for sep in ["—", "－", "~", "至", "到"]:
            with self.subTest(sep=sep):
                text = f"填报时间：2026年11月30日{sep}2026年12月15日"
                self.assertEqual(fetch_core.extract_deadline(text), "2026-12-15")

    def test_reversed_window_returns_empty(self):
        # 起止写反的数据不猜，宁可空
        self.assertEqual(fetch_core.extract_deadline("申报时间：2026年12月21日至2026年12月1日"), "")


class SingleDayDeadlineTest(unittest.TestCase):
    """没有窗口、但有显式截止表述：取该日期。"""

    def test_deadline_time(self):
        self.assertEqual(fetch_core.extract_deadline("截止时间为2026年12月5日。"), "2026-12-05")

    def test_deadline_date_with_colon(self):
        self.assertEqual(fetch_core.extract_deadline("截止日期：2026-12-05"), "2026-12-05")

    def test_apply_deadline(self):
        self.assertEqual(fetch_core.extract_deadline("申报截止日期：2026年12月5日"), "2026-12-05")

    def test_please_before(self):
        self.assertEqual(fetch_core.extract_deadline("请于2026年12月5日前将材料报送至我委。"), "2026-12-05")

    def test_please_before_with_time(self):
        self.assertEqual(fetch_core.extract_deadline("请于2026年12月5日17:00前提交。"), "2026-12-05")

    def test_deadline_dao(self):
        self.assertEqual(fetch_core.extract_deadline("申报截止到2026年12月21日24:00。"), "2026-12-21")

    def test_date_before_verb(self):
        self.assertEqual(fetch_core.extract_deadline("各企业须在2026年12月5日之前提交申报材料。"), "2026-12-05")

    def test_date_then_deadline_word(self):
        self.assertEqual(fetch_core.extract_deadline("本次征集2026年12月5日截止。"), "2026-12-05")


class MultipleDatesTest(unittest.TestCase):
    """正文里有一堆日期时，不能拿第一个日期充数。"""

    def test_ignores_earlier_dates(self):
        text = (
            "本通知自2026年11月30日起施行。"
            "（一）申请单位应于2020年1月1日之后在沪注册。"
            + PATENT_WINDOW
            + APPLY_WINDOW
        )
        self.assertEqual(fetch_core.extract_deadline(text), "2026-12-21")

    def test_multiple_single_deadline_words(self):
        text = "初审截止时间为2026年12月5日；终审截止时间为2026年12月20日。"
        # 取第一个显式截止表述，保持与旧行为一致
        self.assertEqual(fetch_core.extract_deadline(text), "2026-12-05")


class NoWindowTest(unittest.TestCase):
    """没有窗口、也没有显式截止表述：返回空串。"""

    def test_effective_date_only(self):
        self.assertEqual(fetch_core.extract_deadline("本通知自2026年11月30日起施行，有效期至2031年11月29日。"), "")

    def test_product_patent_range_only(self):
        self.assertEqual(fetch_core.extract_deadline(PATENT_WINDOW), "")

    def test_publish_date_only(self):
        self.assertEqual(fetch_core.extract_deadline("发布日期：2026年11月30日 各有关单位：现将有关事项通知如下。"), "")

    def test_as_of_date_is_not_deadline(self):
        # “截至某日”是统计口径，不是截止日（新闻稿里很常见）
        text = "英伟达最新披露，截至2026年10月25日，其财务担保的最大总敞口为1180亿美元。"
        self.assertEqual(fetch_core.extract_deadline(text), "")

    def test_bare_dates(self):
        self.assertEqual(fetch_core.extract_deadline("时间：2026年11月30日 地点：上海市徐汇区"), "")

    def test_empty_input(self):
        self.assertEqual(fetch_core.extract_deadline(""), "")
        self.assertEqual(fetch_core.extract_deadline(None), "")


if __name__ == "__main__":
    unittest.main()