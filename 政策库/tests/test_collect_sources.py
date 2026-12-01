# -*- coding: utf-8 -*-
"""国外信源配置与关键词过滤测试。

2026-12-01 第一批接了 4 个英文 RSS（TechCrunch·Robotics / IEEE Spectrum·Robotics /
TechNode / Robohub）。这里守住三件事：
1. sources.yaml 里 4 个源是 enabled 的 rss，字段符合约定；
2. schedule.yaml 的 priority 里有它们，采集才会排到；
3. 英文关键词大小写不敏感，标题以 Humanoid 开头也能命中。
"""
import unittest
from pathlib import Path

import support  # noqa: F401  （把 00_工具 / 00_采集 放进 sys.path）

import yaml

import collect

LIB = Path(__file__).resolve().parents[1]

FOREIGN_SOURCES = {
    "TechCrunch·Robotics": "https://techcrunch.com/tag/robotics/feed/",
    "IEEE Spectrum·Robotics": "https://spectrum.ieee.org/feeds/topic/robotics.rss",
    "TechNode": "https://technode.com/feed/",
    "Robohub": "https://robohub.org/feed/",
}


class ForeignSourcesConfigTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        conf = yaml.safe_load((LIB / "00_索引" / "sources.yaml").read_text(encoding="utf-8"))
        cls.sources = {src["name"]: src for src in conf["sources"]}

    def test_four_sources_enabled_as_rss(self):
        for name, url in FOREIGN_SOURCES.items():
            with self.subTest(source=name):
                src = self.sources[name]
                self.assertTrue(src["enabled"])
                self.assertEqual(src["adapter"], "rss")
                self.assertEqual(src["list_url"], url)
                self.assertEqual(src["signal"], "舆情")
                self.assertEqual(src["level"], "研究")
                self.assertEqual(src["source_tier"], "L3")
                self.assertEqual(src["max_items"], 10)

    def test_english_keywords_in_all_three_fields(self):
        for name in FOREIGN_SOURCES:
            src = self.sources[name]
            for field in ("keywords", "run_keywords", "body_keywords"):
                with self.subTest(source=name, field=field):
                    self.assertIn("humanoid", src[field])
                    self.assertIn("robot learning", src[field])
                    self.assertIn("sim-to-real", src[field])

    def test_schedule_priority_lists_them(self):
        schedule = yaml.safe_load(
            (LIB / "00_采集" / "schedule.yaml").read_text(encoding="utf-8")
        )
        for name in FOREIGN_SOURCES:
            with self.subTest(source=name):
                self.assertIn(name, schedule["priority"])

    def test_collect_loads_them_as_enabled(self):
        names = {src["name"] for src in collect.load_sources()}
        for name in FOREIGN_SOURCES:
            with self.subTest(source=name):
                self.assertIn(name, names)


class KeywordFilterTest(unittest.TestCase):
    """collect.py 的 run_keywords 过滤：英文大小写不敏感。"""

    def test_english_title_keyword_is_case_insensitive(self):
        item = {"title": "Humanoid startup ships dexterous hands"}
        self.assertTrue(collect.keeps_by_keywords(item, ["humanoid"], []))

    def test_english_body_keyword(self):
        item = {"title": "Company update", "summary": "The robot learns in simulation."}
        self.assertTrue(collect.keeps_by_keywords(item, [], ["robot"]))

    def test_unrelated_english_item_is_dropped(self):
        item = {"title": "Xpeng plans megawatt charging rollout", "summary": "EV charging."}
        self.assertFalse(collect.keeps_by_keywords(item, ["humanoid", "robot"], ["robot"]))


if __name__ == "__main__":
    unittest.main()