# -*- coding: utf-8 -*-
"""飞书台账同步的口径测试（不连飞书）。

覆盖三件事：
1. 选条：只收政策层级、first_seen 起点之后、判定相关的条目；申报走申报台账。
2. 写入：人工列永不覆盖，相关判断/下一步动作只在空值时补。
3. 比较：飞书返回的日期是 +08:00 时间戳、链接是 Markdown 形式，不能造成每天假变更。
"""
import sys
import unittest
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "00_工具"))

import sync_bitable as sb

TODAY = date(2026, 12, 8)


def doc(**kwargs):
    base = {
        "doc_id": "MIN-2026-aaaa1111",
        "title": "关于推进具身智能产业发展的通知",
        "issuer": "工信部·政策文件通知",
        "doc_number": "工信厅科〔2026〕1号",
        "level": "部委",
        "type": "原文",
        "subtype": "其他",
        "theme": ["人工智能"],
        "business_line": ["本体"],
        "publish_date": "2026-12-07",
        "effective_date": "",
        "deadline": "",
        "priority": 4,
        "source_url": "https://example.com/a",
        "first_seen": "2026-12-07",
    }
    base.update(kwargs)
    return base


class BuildRowsTest(unittest.TestCase):
    def build(self, docs, judgments=None):
        return sb.build_rows_from(docs, judgments or {}, TODAY, "2026-11-18", lambda d: True)

    def test_filters_level_and_start(self):
        docs = [
            doc(),
            doc(doc_id="RES-1", level="研究"),
            doc(doc_id="OLD-1", first_seen="2026-11-16"),
            doc(doc_id="RPT-2026-12-07", level="报告", type="原文"),
        ]
        policy, proj = self.build(docs)
        self.assertEqual([row["doc_id"] for row in policy], ["MIN-2026-aaaa1111"])
        self.assertEqual(proj, [])

    def test_split_proj_and_deadline_days(self):
        docs = [
            doc(),
            doc(doc_id="SH-2026-bbbb2222", type="申报", level="上海", deadline="2026-12-21"),
        ]
        policy, proj = self.build(docs)
        self.assertEqual(len(policy), 1)
        self.assertEqual(len(proj), 1)
        self.assertEqual(proj[0]["剩余天数"], 13)
        self.assertEqual(policy[0]["截止日"], "")

    def test_judgment_from_notes(self):
        docs = [doc()]
        judgments = {"MIN-2026-aaaa1111": {"why": "本体线要看", "next": "1）跟进"}}
        policy, _ = self.build(docs, judgments)
        self.assertEqual(policy[0]["相关判断"], "本体线要看")
        self.assertEqual(policy[0]["下一步动作"], "1）跟进")


class PlanChangesTest(unittest.TestCase):
    def row(self, **kwargs):
        policy, _ = sb.build_rows_from(
            [doc(**kwargs)], {}, TODAY, "2026-11-18", lambda d: True
        )
        return policy[0]

    def test_create_never_writes_human_fields(self):
        payload = sb.plan_changes(self.row(), None)
        for name in sb.HUMAN_FIELDS | sb.META_FIELDS:
            self.assertNotIn(name, payload)
        self.assertEqual(payload["政策名称"], "关于推进具身智能产业发展的通知")

    def test_unchanged_record_returns_none(self):
        row = self.row(deadline="2026-12-21")
        existing = {
            "record_id": "rec1",
            "cells": {
                "政策名称": row["政策名称"],
                "doc_id": row["doc_id"],
                "发文单位": row["发文单位"],
                "文号": row["文号"],
                "层级": ["部委"],
                "类型": ["原文"],
                "主题": ["人工智能"],
                "业务线": ["本体"],
                "发布日": "2026-12-07T00:00:00.000+08:00",
                "生效日": None,
                "截止日": "2026-12-21T00:00:00.000+08:00",
                "剩余天数": 13,
                "原文链接": "[https://example.com/a](https://example.com/a)",
                "优先级": 4,
                "相关判断": "已有判断",
                "下一步动作": "已有动作",
                "首次入库日": "2026-12-07T00:00:00.000+08:00",
            },
        }
        self.assertIsNone(sb.plan_changes(row, existing))

    def test_fills_empty_agent_field_only(self):
        row = self.row()
        existing = {"record_id": "rec1", "cells": {
            "doc_id": row["doc_id"], "政策名称": row["政策名称"], "发文单位": row["发文单位"],
            "文号": row["文号"], "层级": ["部委"], "类型": ["原文"], "主题": ["人工智能"],
            "业务线": ["本体"], "发布日": "2026-12-07T00:00:00.000+08:00", "生效日": None,
            "截止日": None, "剩余天数": None,
            "原文链接": "[https://example.com/a](https://example.com/a)", "优先级": 4,
            "首次入库日": "2026-12-07T00:00:00.000+08:00",
        }}
        self.assertIsNone(sb.plan_changes(row, existing))
        row["相关判断"] = "新判断"
        payload = sb.plan_changes(row, existing)
        self.assertEqual(payload.get("相关判断"), "新判断")
        self.assertNotIn("下一步动作", payload)

    def test_real_change_updates_and_stamps(self):
        row = self.row(deadline="2026-12-21")
        existing = {"record_id": "rec1", "cells": {"doc_id": row["doc_id"], "剩余天数": 99}}
        payload = sb.plan_changes(row, existing)
        self.assertEqual(payload["剩余天数"], 13)
        self.assertIn("最后更新", payload)

    def test_canonical_dates_and_links(self):
        self.assertEqual(sb.canonical("发布日", "2026-12-07T00:00:00.000+08:00"), "2026-12-07")
        self.assertEqual(sb.canonical("发布日", "2026-12-07"), "2026-12-07")
        self.assertEqual(
            sb.canonical("原文链接", "[https://example.com/a](https://example.com/a)"),
            "https://example.com/a",
        )
        self.assertEqual(sb.canonical("主题", ["人工智能", "数据要素"]), "人工智能|数据要素")


class ExcludeTest(unittest.TestCase):
    def test_load_excluded(self):
        import tempfile
        import json as _json
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "bitable_exclude.json"
            path.write_text(_json.dumps({"excluded": {"SH-1": "高企公示，与我们无关"}},
                                        ensure_ascii=False), encoding="utf-8")
            self.assertEqual(sb.load_excluded(path), {"SH-1": "高企公示，与我们无关"})

    def test_missing_file_means_nothing_excluded(self):
        self.assertEqual(sb.load_excluded(Path("no-such-file.json")), {})


class MergeProjRowsTest(unittest.TestCase):
    def row(self, doc_id, title, deadline="2026-12-21", doc_number=""):
        return {"doc_id": doc_id, "项目名称": title, "截止日": deadline, "文号": doc_number}

    def test_merges_same_notice_from_two_sources(self):
        rows = [
            self.row("SH-1", "2026年上海市经济和信息化委员会关于开展第16批上海市创新产品推荐目录编制申报通知",
                     doc_number="沪经信技〔2026〕9号"),
            self.row("SH-2", "上海市经济和信息化委员会关于开展第16批《上海市创新产品推荐目录》编制申报工作的通知"),
        ]
        merged = sb.merge_proj_rows(rows)
        self.assertEqual(len(merged), 1)
        self.assertEqual(merged[0]["doc_id"], "SH-1")
        self.assertIn("SH-2", merged[0]["合并来源"])

    def test_merges_city_and_district_versions(self):
        rows = [
            self.row("SH-A", "2026年度上海市新一代智能制造服务商申报通知", deadline=""),
            self.row("SH-B", "上海市经济信息化委关于开展2026年度上海市新一代智能制造服务商申报工作的通知",
                     deadline=""),
            self.row("DIST-C", "徐汇区关于开展2026年度上海市新一代智能制造服务商申报工作的通知",
                     deadline="2026-12-06"),
        ]
        merged = sb.merge_proj_rows(rows)
        self.assertEqual(len(merged), 1)
        self.assertEqual(merged[0]["doc_id"], "DIST-C")  # 有截止日/标题更长的那条为主
        self.assertIn("SH-A", merged[0]["合并来源"])
        self.assertIn("SH-B", merged[0]["合并来源"])

    def test_does_not_merge_different_programs(self):
        rows = [
            self.row("A", "上海市2026年度关键技术研发计划“空天海洋”项目立项申报通知", deadline=""),
            self.row("B", "上海市2026年度关键技术研发计划“先进核能技术攻关”项目立项申报通知", deadline=""),
            self.row("C", "上海市2026年度关键技术研发计划“超导”项目立项申报通知", deadline=""),
        ]
        self.assertEqual(len(sb.merge_proj_rows(rows)), 3)

    def test_single_row_has_no_merged_sources(self):
        merged = sb.merge_proj_rows([self.row("SH-X", "关于组织开展2026年度上海市专利运营支撑服务平台项目申报工作的通知")])
        self.assertNotIn("合并来源", merged[0])

    def test_does_not_merge_different_deadlines(self):
        rows = [
            self.row("A", "关于组织申报新一代人工智能国家科技重大专项2027年度第一批公开项目的通知", "2026-12-31"),
            self.row("B", "关于发布新一代人工智能国家科技重大专项2027年度第一批公开项目申报指南的通知", "2027-01-15"),
        ]
        self.assertEqual(len(sb.merge_proj_rows(rows)), 2)

    def test_canonical_merged_sources(self):
        self.assertEqual(sb.canonical("合并来源", "SH-2, SH-1"), "SH-1,SH-2")
        self.assertEqual(sb.canonical("合并来源", None), "")


if __name__ == "__main__":
    unittest.main()