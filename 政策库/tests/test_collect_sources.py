# -*- coding: utf-8 -*-
"""国外信源配置与关键词过滤测试。

2026-12-01 第二版：国外源统一打 `region: 国外`，日报据此单独出“每日国外动态”。
这里守住五件事：
1. 主源/补充源是 enabled 的 rss / html / json，字段符合约定；
2. schedule.yaml 的 priority 里有它们，采集才会排到；
3. TechCrunch·Robotics 已 disabled（标签页太旧），Humanoids Daily 解析不了先 disabled；
4. 中文源 filter_mode: none —— 标题带公司名、不带“机器人”也要留下；
5. region / redistribute 会写进 index 文档。
"""
import json
import unittest
from pathlib import Path
from unittest import mock

import support  # noqa: F401  （把 00_工具 / 00_采集 放进 sys.path）

import yaml

import collect
import fetch_core

LIB = Path(__file__).resolve().parents[1]
FIXTURES = Path(__file__).resolve().parent / "fixtures"

FOREIGN_SOURCES = {
    "RoboHot·精选": "https://robohot.news/feed.xml",
    "Robrief·中文": "https://robrief.com/zh/rss.xml",
    "Physical AI Wire": "https://physicalaiwire.com/feed.xml",
    "IEEE Spectrum·Robotics": "https://spectrum.ieee.org/feeds/topic/robotics.rss",
    "TechNode": "https://technode.com/feed/",
    "Robohub": "https://robohub.org/feed/",
}
HTML_SOURCE = "The Robot Daily"
JSON_SOURCE = "Physical AI 前沿雷达"
DISABLED_SOURCES = {"TechCrunch·Robotics", "Humanoids Daily"}


class ForeignSourcesConfigTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        conf = yaml.safe_load((LIB / "00_索引" / "sources.yaml").read_text(encoding="utf-8"))
        cls.sources = {src["name"]: src for src in conf["sources"]}

    def test_rss_sources_enabled_with_region(self):
        for name, url in FOREIGN_SOURCES.items():
            with self.subTest(source=name):
                src = self.sources[name]
                self.assertTrue(src["enabled"])
                self.assertEqual(src["adapter"], "rss")
                self.assertEqual(src["list_url"], url)
                self.assertEqual(src["region"], "国外")
                self.assertEqual(src["signal"], "舆情")
                self.assertEqual(src["level"], "研究")

    def test_robot_daily_html_selectors(self):
        src = self.sources[HTML_SOURCE]
        self.assertTrue(src["enabled"])
        self.assertEqual(src["adapter"], "html")
        self.assertEqual(src["region"], "国外")
        self.assertEqual(src["list_url"], "https://therobotdaily.com/")
        self.assertEqual(src["link_pattern"], r"^/[a-z0-9][a-z0-9-]+$")
        self.assertEqual(src["detail_selector"], ".d-body")
        self.assertEqual(src["date_selector"], ".d-meta > span:nth-of-type(3)")

    def test_radar_json_mapping(self):
        src = self.sources[JSON_SOURCE]
        self.assertTrue(src["enabled"])
        self.assertEqual(src["adapter"], "json")
        self.assertEqual(src["region"], "国外")
        self.assertEqual(src["items_path"], "picked")
        self.assertEqual(src["title_field"], "title")
        self.assertEqual(src["url_field"], "url")
        self.assertEqual(src["date_field"], "published")
        self.assertEqual(src["summary_field"], "summary")

    def test_chinese_sources_skip_title_filter(self):
        for name in ("RoboHot·精选", "Robrief·中文", JSON_SOURCE):
            with self.subTest(source=name):
                self.assertEqual(self.sources[name].get("filter_mode"), "none")

    def test_robohot_is_internal_only(self):
        self.assertEqual(self.sources["RoboHot·精选"].get("redistribute"), "internal")
        for name in ("Robrief·中文", HTML_SOURCE):
            with self.subTest(source=name):
                self.assertNotEqual(self.sources[name].get("redistribute"), "internal")

    def test_retired_sources_are_disabled(self):
        for name in DISABLED_SOURCES:
            with self.subTest(source=name):
                self.assertFalse(self.sources[name]["enabled"])

    def test_schedule_priority_lists_enabled_sources(self):
        schedule = yaml.safe_load(
            (LIB / "00_采集" / "schedule.yaml").read_text(encoding="utf-8")
        )
        for name in list(FOREIGN_SOURCES) + [HTML_SOURCE, JSON_SOURCE, "RoboHot·精选"]:
            with self.subTest(source=name):
                self.assertIn(name, schedule["priority"])

    def test_collect_loads_them_as_enabled(self):
        names = {src["name"] for src in collect.load_sources()}
        for name in list(FOREIGN_SOURCES) + [HTML_SOURCE, JSON_SOURCE, "RoboHot·精选"]:
            with self.subTest(source=name):
                self.assertIn(name, names)
        for name in DISABLED_SOURCES:
            with self.subTest(source=name):
                self.assertNotIn(name, names)


class KeywordFilterTest(unittest.TestCase):
    """collect.py 的关键词过滤：英文大小写不敏感；mode=none 不误杀中文标题。"""

    def test_english_title_keyword_is_case_insensitive(self):
        item = {"title": "Humanoid startup ships dexterous hands"}
        self.assertTrue(collect.keeps_by_keywords(item, ["humanoid"], []))

    def test_english_body_keyword(self):
        item = {"title": "Company update", "summary": "The robot learns in simulation."}
        self.assertTrue(collect.keeps_by_keywords(item, [], ["robot"]))

    def test_unrelated_english_item_is_dropped(self):
        item = {"title": "Xpeng plans megawatt charging rollout", "summary": "EV charging."}
        self.assertFalse(collect.keeps_by_keywords(item, ["humanoid", "robot"], ["robot"]))

    def test_none_mode_keeps_chinese_company_title(self):
        # 报告里的真实误杀案例：标题用公司名做主词，没有“机器人”三个字
        item = {"title": "优艾智合通过港交所聆讯", "summary": "半导体厂占了在手订单的一半。"}
        self.assertFalse(collect.keeps_by_keywords(item, ["机器人", "具身"], ["机器人"]))
        self.assertTrue(collect.keeps_by_keywords(item, ["机器人", "具身"], ["机器人"], "none"))

    def test_title_mode_ignores_body(self):
        item = {"title": "Company update", "summary": "The robot learns in simulation."}
        self.assertFalse(collect.keeps_by_keywords(item, ["robot"], ["robot"], "title"))


class RegionDocTest(unittest.TestCase):
    """region / redistribute 从 source 带到 index 文档。"""

    SRC = {
        "name": "RoboHot·精选",
        "region": "国外",
        "redistribute": "internal",
        "signal": "舆情",
        "level": "研究",
        "source_tier": "L2",
    }

    def test_region_and_redistribute_carried(self):
        doc = collect.build_doc(
            {
                "title": "中国出台机器人出口新规",
                "source_url": "https://robohot.news/items/1",
                "publish_date": "2026-11-30",
                "summary": "商务部扩大出口管制。",
            },
            self.SRC,
        )
        self.assertEqual(doc["region"], "国外")
        self.assertEqual(doc["redistribute"], "internal")

    def test_domestic_source_defaults(self):
        doc = collect.build_doc(
            {
                "title": "上海市具身智能机器人创新产品推荐目录申报通知",
                "source_url": "https://example.gov.cn/1",
                "publish_date": "2026-11-30",
            },
            {"name": "上海市经信委", "signal": "政策", "level": "上海市"},
        )
        self.assertEqual(doc["region"], "国内")
        self.assertEqual(doc["redistribute"], "public")

    def test_foreign_origin_becomes_international(self):
        doc = collect.build_doc(
            {
                "title": "Amazon introduces 62-billion-parameter FAR-1 robotics foundation model",
                "source_url": "https://physicalaiwire.com/amazon-far-1",
                "publish_date": "2026-12-06",
                "summary": "Amazon's FAR team released a technical report for a multimodal model.",
            },
            {**self.SRC, "name": "Physical AI Wire"},
        )
        self.assertEqual(doc["level"], "国际")
        self.assertEqual(doc["origin"], "国外")

    def test_foreign_source_about_chinese_company_stays_research(self):
        doc = collect.build_doc(
            {
                "title": "AGIBOT signs Macao and Hengqin agreements after expanding park deployment",
                "source_url": "https://physicalaiwire.com/agibot-macao",
                "publish_date": "2026-12-06",
                "summary": "AGIBOT signed cooperation agreements with Macao and Hengqin authorities.",
            },
            {**self.SRC, "name": "Physical AI Wire"},
        )
        self.assertEqual(doc["level"], "研究")
        self.assertEqual(doc["origin"], "国内")


class RadarJsonTest(unittest.TestCase):
    """雷达 JSON：items_path=picked，日期是 YYYY-MM-DD，region 带到条目上。"""

    def test_radar_items_parsed(self):
        body = (FIXTURES / "radar_latest.json").read_bytes()
        response = mock.Mock(status_code=200, content=body, text=body.decode("utf-8"))
        response.json.return_value = json.loads(body.decode("utf-8"))
        src = {
            "name": "Physical AI 前沿雷达",
            "region": "国外",
            "api_url": "https://noteflowai.github.io/physical-ai-radar/radar/latest.json",
            "items_path": "picked",
            "title_field": "title",
            "url_field": "url",
            "date_field": "published",
            "summary_field": "summary",
            "max_items": 5,
            "signal": "舆情",
            "level": "研究",
        }
        with mock.patch.object(fetch_core.SESSION, "get", return_value=response):
            items = fetch_core.fetch_json(src)
        self.assertEqual(len(items), 2)
        first = items[0]
        self.assertIn("MXI-ReTac", first["title"])
        self.assertEqual(first["publish_date"], "2026-11-27")
        self.assertEqual(first["source_url"], "https://arxiv.org/abs/2611.37034")
        self.assertIn("Tactile signals", first["summary"])

    def test_radar_region_carried_to_doc(self):
        doc = collect.build_doc(
            {
                "title": "COMPASS: Bridging Agentic Reasoning and Dexterous Policies",
                "source_url": "https://arxiv.org/abs/2611.37941",
                "publish_date": "2026-11-28",
                "summary": "A compiled task-field approach for dexterous manipulation.",
            },
            {"name": "Physical AI 前沿雷达", "region": "国外", "signal": "舆情", "level": "研究"},
        )
        self.assertEqual(doc["region"], "国外")
        self.assertEqual(doc["type"], "新闻")


if __name__ == "__main__":
    unittest.main()