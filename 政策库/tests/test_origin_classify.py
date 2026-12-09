# -*- coding: utf-8 -*-
"""事件主体归属（国内/国外）测试。

2026-12-08 的回归：Robrief 中文写“上海温宇瓦力”“零差云控”时标题里没有“市”、
也没有“中国”，旧逻辑只认“上海市”，两条中国公司新闻被放进「每日国外动态」。
新逻辑补了中国城市词（不带“市”）和几家公司名，同时把城市判定放在国外实体之后，
避免“特斯拉上海工厂”“英伟达上海实验室”被当成国内主体。
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "00_工具"))

from origin_classify import DOMESTIC, FOREIGN, classify_origin


class ClassifyOriginTest(unittest.TestCase):
    def check(self, title, summary, expected, source_region=FOREIGN):
        self.assertEqual(classify_origin(title, summary, source_region), expected, title)

    def test_chinese_company_with_city_name(self):
        self.check("DeepSeek 入股上海温宇瓦力 1.25%，为三家新股东中持股最少者", "", DOMESTIC)

    def test_chinese_company_without_city(self):
        self.check("零差云控完成数亿元 C++++ 轮融资，订单仍以测试验证为主", "", DOMESTIC)

    def test_chinese_company_english_alias(self):
        self.check("Weifan raises hundreds of millions of yuan in an angel round", "", DOMESTIC)
        self.check("Geek+ unveils Gino 1 humanoid for warehouse picking", "", DOMESTIC)

    def test_chinese_warehouse_robot_company(self):
        # 海柔创新（Hai Robotics，深圳）：标题只写公司名，缺关键词会按信源默认判成国外
        self.check("海柔创新 HaiPick Climb 签约机器人 8 月以来翻倍到 2 万台", "", DOMESTIC)
        self.check("Hai Robotics signs 20,000-unit HaiPick Climb order", "", DOMESTIC)

    def test_foreign_story_with_china_comparison(self):
        # 摘要里一句“对中国的追赶”不能把国外主体新闻拉回国内段
        self.check(
            "LG and Samsung take a Korean humanoid supply chain to CES 2027",
            "Korea's answer to China's humanoid lead.",
            FOREIGN,
        )

    def test_foreign_company_in_chinese_city_stays_foreign(self):
        self.check("特斯拉上海工厂下线第 100 万台 Optimus", "", FOREIGN)
        self.check("英伟达在上海设立机器人实验室", "", FOREIGN)

    def test_foreign_company_story(self):
        self.check("Amazon introduces 62-billion-parameter FAR-1 robotics foundation model", "", FOREIGN)
        self.check("LG 将在 CES 2027 首次展示双足 CLOiD", "", FOREIGN)

    def test_domestic_city_policy(self):
        self.check("上海发布具身智能产业行动方案", "", DOMESTIC, source_region=DOMESTIC)
        self.check("深圳机器人公司完成新一轮融资", "", DOMESTIC, source_region=DOMESTIC)

    def test_unknown_falls_back_to_source(self):
        self.check("Korea opens first robot dog tender for the military", "", FOREIGN)
        self.check("工业和信息化部发布机器人产业发展指引", "", DOMESTIC, source_region=DOMESTIC)


if __name__ == "__main__":
    unittest.main()