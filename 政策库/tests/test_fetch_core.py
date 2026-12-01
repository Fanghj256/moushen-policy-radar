# -*- coding: utf-8 -*-
"""截止日提取的回归测试。

背景：旧实现按“申报时间”取第一个日期，把
“网上申报时间2026年12月1日9:00-2026年12月21日24:00”的起始日当成截止日；
现在优先识别申报窗口并取结束日，没有明确窗口时返回空串。
"""
import unittest
from pathlib import Path
from unittest import mock

import support  # noqa: F401  （把 00_工具 放进 sys.path）

import fetch_core

FIXTURES = Path(__file__).resolve().parent / "fixtures"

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


class RssFeedTest(unittest.TestCase):
    """RSS/Atom 解析：标题、日期、链接、摘要都要拿到。

    国外信源走 fetch_rss；日期是 RFC 822（Mon, 30 Nov 2026 ...），
    旧 parse_date 不认识，会把发布日期丢成入库日。
    """

    def _fetch(self, fixture, **overrides):
        body = (FIXTURES / fixture).read_bytes()
        response = mock.Mock(
            status_code=200, content=body, text=body.decode("utf-8"), url=""
        )
        src = {
            "name": "TechCrunch·Robotics",
            "list_url": "https://techcrunch.com/tag/robotics/feed/",
            "signal": "舆情",
            "level": "研究",
            "source_tier": "L3",
            "max_items": 10,
        }
        src.update(overrides)
        with mock.patch.object(fetch_core, "http_get", return_value=response):
            return fetch_core.fetch_rss(src)

    def test_rss_item_has_title_date_link_summary(self):
        items = self._fetch("rss_feed.xml")
        self.assertEqual(len(items), 2)
        first = items[0]
        self.assertEqual(
            first["title"], "Humanoid startup ships dexterous hands to factories"
        )
        self.assertEqual(first["publish_date"], "2026-11-30")
        self.assertEqual(
            first["source_url"],
            "https://techcrunch.com/2026/11/30/humanoid-dexterous-hands/",
        )
        self.assertIn("sim-to-real", first["summary"])

    def test_rss_respects_max_items(self):
        self.assertEqual(len(self._fetch("rss_feed.xml", max_items=1)), 1)

    def test_rss_item_keeps_source_metadata(self):
        first = self._fetch("rss_feed.xml")[0]
        self.assertEqual(first["source_name"], "TechCrunch·Robotics")
        self.assertEqual(first["signal"], "舆情")
        self.assertEqual(first["level"], "研究")

    def test_atom_link_href_and_iso_date(self):
        items = self._fetch("rss_atom_feed.xml", name="IEEE Spectrum·Robotics")
        self.assertEqual(len(items), 2)
        self.assertEqual(
            items[0]["source_url"], "https://spectrum.ieee.org/agentic-robotics-data"
        )
        self.assertEqual(items[0]["publish_date"], "2026-11-25")

    def test_robohot_chinese_feed(self):
        # RoboHot 中文 RSS：中文标题 + 中文摘要 + RFC822 日期
        items = self._fetch("robohot_feed.xml", name="RoboHot·精选")
        self.assertEqual(len(items), 3)
        first = items[0]
        self.assertEqual(first["title"], "中国出台机器人出口新规，或限制美国获取机器人硬件")
        self.assertEqual(first["publish_date"], "2026-11-30")
        self.assertEqual(first["source_url"], "https://robohot.news/items/gg55ti59cdl42zhjmicgtmixv")
        self.assertIn("出口管制", first["summary"])
        self.assertEqual(first["source_name"], "RoboHot·精选")


class RssDateTest(unittest.TestCase):
    """RSS 的 RFC 822 日期要能落到 YYYY-MM-DD。"""

    def test_rfc822_pubdate(self):
        self.assertEqual(
            fetch_core.parse_date("Mon, 30 Nov 2026 07:11:47 +0000"), "2026-11-30"
        )

    def test_rfc822_with_named_timezone(self):
        self.assertEqual(
            fetch_core.parse_date("Tue, 01 Dec 2026 09:00:00 GMT"), "2026-12-01"
        )

    def test_chinese_date_still_works(self):
        self.assertEqual(fetch_core.parse_date("2026年11月30日"), "2026-11-30")

    def test_bad_date_returns_empty(self):
        self.assertEqual(fetch_core.parse_date("not a date"), "")

    def test_english_month_name(self):
        # 国外站点常见写法：The Robot Daily 的 .d-meta 就是 “Nov 30, 2026”
        self.assertEqual(fetch_core.parse_date("Nov 30, 2026"), "2026-11-30")
        self.assertEqual(fetch_core.parse_date("Nov. 30 2026"), "2026-11-30")
        self.assertEqual(fetch_core.parse_date("Published Nov 29, 2026"), "2026-11-29")

    def test_full_month_name(self):
        # 完整月份名也认：March 5, 2027
        self.assertEqual(fetch_core.parse_date("March 5, 2027"), "2027-03-05")

    def test_english_month_name_not_matched_without_year(self):
        self.assertEqual(fetch_core.parse_date("Nov 30"), "")


if __name__ == "__main__":
    unittest.main()