# -*- coding: utf-8 -*-
"""投喂/采集入库时补算截止日。

上海经信委那篇「工信部 9 个重点专项」正文只有一句申报窗口：
「受理时间为：2026年12月18日8:00至2027年1月5日16:00」，
feed.py 的 item 里没有 deadline，旧逻辑入库后截止日为空。
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "00_采集"))

import collect


class BuildDocDeadlineTest(unittest.TestCase):
    def test_deadline_from_content_window(self):
        item = {
            "title": "关于做好工信部主责国家重点研发计划重点专项2026年度项目申报工作的通知",
            "content": "各有关单位：项目申报单位网上填报申报书的受理时间为："
                       "2026年12月18日8:00至2027年1月5日16:00。请按要求申报。",
            "publish_date": "2026-12-08",
            "source_url": "https://mp.weixin.qq.com/s/demo",
            "source_name": "公众号·上海经信委",
        }
        src = {"name": "公众号·上海经信委", "level": "上海市", "signal": "政策",
               "source_tier": "L1", "adapter": "manual"}
        doc = collect.build_doc(item, src)
        self.assertEqual(doc["deadline"], "2027-01-05")

    def test_no_window_keeps_empty(self):
        item = {
            "title": "关于公布某名单的通知",
            "content": "现将名单予以公布，请各单位知悉。",
            "publish_date": "2026-12-08",
            "source_url": "https://example.com/a",
            "source_name": "网页投喂",
        }
        src = {"name": "网页投喂", "level": "上海市", "signal": "政策",
               "source_tier": "L1", "adapter": "manual"}
        self.assertEqual(collect.build_doc(item, src)["deadline"], "")


if __name__ == "__main__":
    unittest.main()