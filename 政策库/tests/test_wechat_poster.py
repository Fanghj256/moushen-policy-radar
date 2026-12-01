# -*- coding: utf-8 -*-
"""微信长图日期解析测试。

背景：日报的可见日期改为“阅读/发布日”= 数据日期 + 1 天（2026-12-01 起），
_微信.txt 首行从“· 11-30”变成“· 12-01”。长图标题读首行、只有月日，
年份按 --date 就近取，跨年不能写成上一年；条目里的发布日仍是事实日期。
"""
import contextlib
import io
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import support  # noqa: F401  （把 00_工具 放进 sys.path）

import wechat_poster

WECHAT_TEXT = """【每日政策看点 · 12-01】

1. [申报] 上海市具身智能机器人创新产品推荐目录申报
上海市经信委 · 2026-11-30
面向具身智能与机器人产品的申报通知。
https://example.gov.cn/notice/1

【每日行业热点 · 12-01】

今日无新增行业热点。
"""

FONT = Path("C:/Windows/Fonts/msyhbd.ttc")


class HeaderDateTest(unittest.TestCase):
    """首行日期 -> 长图标题日期。"""

    def test_display_date_next_day(self):
        # 数据日 11-30 的日报，首行是可见日期 12-01
        self.assertEqual(
            wechat_poster.header_dates("每日政策看点 · 12-01", "2026-11-30"),
            (2026, 12, 1, None, None),
        )

    def test_legacy_title_same_day(self):
        self.assertEqual(
            wechat_poster.header_dates("每日政策看点 · 11-30", "2026-11-30"),
            (2026, 11, 30, None, None),
        )

    def test_display_date_crosses_year(self):
        # 12-31 的日报标题是 01-01，年份要跟到下一年
        self.assertEqual(
            wechat_poster.header_dates("每日政策看点 · 01-01", "2026-12-31"),
            (2027, 1, 1, None, None),
        )

    def test_title_year_before_new_year(self):
        self.assertEqual(
            wechat_poster.header_dates("每日政策看点 · 12-31", "2027-01-01"),
            (2026, 12, 31, None, None),
        )

    def test_weekend_merge_range(self):
        self.assertEqual(
            wechat_poster.header_dates("每日政策看点（11.27-28）", "2026-11-28"),
            (2026, 11, 27, None, 28),
        )

    def test_weekend_merge_range_cross_month(self):
        self.assertEqual(
            wechat_poster.header_dates("每日政策看点（11.30-12.1）", "2026-11-30"),
            (2026, 11, 30, 12, 1),
        )


class ParseTextTest(unittest.TestCase):
    """首行用可见日期，条目 meta 保留事实日期。"""

    def test_header_and_item_dates(self):
        header, sections = wechat_poster.parse_wechat_text(WECHAT_TEXT)
        self.assertEqual(header, "每日政策看点 · 12-01")
        self.assertEqual([s["title"] for s in sections], ["每日政策看点", "每日行业热点"])
        item = sections[0]["items"][0]
        self.assertEqual(item["label"], "申报")
        self.assertEqual(item["meta"], "上海市经信委 · 2026-11-30")
        self.assertEqual(sections[1]["notice"], "今日无新增行业热点。")


class RenderTest(unittest.TestCase):
    @unittest.skipUnless(FONT.exists(), "缺少微软雅黑字体，跳过长图渲染")
    def test_renders_with_display_date_title(self):
        with tempfile.TemporaryDirectory() as tmp:
            out_dir = Path(tmp) / "日报"
            out_dir.mkdir()
            (out_dir / "2026-11-30_微信.txt").write_text(WECHAT_TEXT, encoding="utf-8")
            with mock.patch.object(wechat_poster, "OUT_DIR", out_dir), contextlib.redirect_stdout(io.StringIO()):
                code = wechat_poster.main(["--date", "2026-11-30", "--no-qr"])
            self.assertEqual(code, 0)
            png = out_dir / "2026-11-30_微信长图.png"
            self.assertTrue(png.exists())
            with wechat_poster.Image.open(png) as img:
                self.assertEqual(img.width, 1080)
                self.assertGreater(img.height, 600)


if __name__ == "__main__":
    unittest.main()