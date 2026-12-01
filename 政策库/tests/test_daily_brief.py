# -*- coding: utf-8 -*-
"""日报收录口径测试。

两件事：
1. 晚收录（补录）条目不进主列表。
   背景：候选只按 first_seen == report_date 选，会出现 11-11 发布、11-30 才入库的条目
   占掉 11-30 日报主列表。现在的规则：候选仍按 first_seen，但 publish_date 早于
   统计日 7 天以上的单列“补录（晚收录）”，不进主列表、不占重点位。
2. 重点条目条数不设上限（2026-12-01 起取消 5 条上限）。
   相关条目有 6 条以上时全部进入重点和各版产物，不被截断。
"""
import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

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


class NoItemCapTest(unittest.TestCase):
    """重点条目条数不设上限：相关就写，不按 5 条截断。"""

    def test_select_highlights_keeps_every_candidate(self):
        scored = [(10 - i, "B", make_doc(f"SH-{i}", "2026-11-29")) for i in range(7)]
        highlights = daily_brief.select_highlights(scored)
        self.assertEqual(len(highlights), 7)
        self.assertEqual(
            [row[2]["doc_id"] for row in highlights],
            [f"SH-{i}" for i in range(7)],
        )

    def test_select_highlights_of_empty_list(self):
        self.assertEqual(daily_brief.select_highlights([]), [])


# 7 条相关候选：5 条政策/申报 + 2 条行业新闻，标题互不重复，避免被去重合并。
CANDIDATES = [
    ("SH-1", "上海市具身智能机器人创新产品推荐目录（第16批）申报通知", "申报", "上海", "上海市经信委"),
    ("SH-2", "工信部人形机器人创新发展指导意见", "政策", "部委", "工信部"),
    ("SH-3", "徐汇区机器人场景应用项目征集", "申报", "区级园区", "徐汇区商务委"),
    ("SH-4", "国家发改委具身智能产业规划", "规划", "国家", "国家发改委"),
    ("SH-5", "浦东新区灵巧手技术攻关专项申报", "申报", "区级园区", "浦东新区科委"),
    ("NEWS-1", "具身智能数据联盟成立，首批 12 家机器人企业加入", "新闻", "研究", "量子位"),
    ("NEWS-2", "机器人本体订单放量，产业链交付周期缩短", "新闻", "研究", "第一财经·科技"),
]


class ProductsKeepAllHighlightsTest(unittest.TestCase):
    """7 条相关候选要全部出现在重点数、各版产物和控制台摘要里。"""

    def test_seven_relevant_candidates_reach_every_product(self):
        docs = [
            make_doc(doc_id, "2026-11-29", title=title, type=doc_type, level=level, source_name=source)
            for doc_id, title, doc_type, level, source in CANDIDATES
        ]
        with tempfile.TemporaryDirectory() as tmp:
            lib = Path(tmp) / "政策库"
            index_path = lib / "00_索引" / "index.json"
            out_dir = lib / "06_报告输出" / "日报"
            index_path.parent.mkdir(parents=True)
            index_path.write_text(
                json.dumps({"documents": docs}, ensure_ascii=False), encoding="utf-8"
            )
            patches = [
                mock.patch.object(daily_brief, "LIB", lib),
                mock.patch.object(daily_brief, "INDEX_PATH", index_path),
                mock.patch.object(daily_brief, "ANN_PATH", lib / "00_索引" / "annotations.json"),
                mock.patch.object(daily_brief, "CHANGES_PATH", lib / "00_索引" / "changes.csv"),
                mock.patch.object(daily_brief, "OUT_DIR", out_dir),
                mock.patch.object(daily_brief, "NOTES_DIR", out_dir / "notes"),
                mock.patch.object(sys, "argv", ["daily_brief.py", "--date", REPORT_DATE, "--force"]),
                # 长图走 wechat_poster 子进程；测试里不跑，避免写进真实产物目录
                mock.patch.object(daily_brief.subprocess, "run"),
            ]
            for patcher in patches:
                patcher.start()
                self.addCleanup(patcher.stop)

            stdout = io.StringIO()
            with contextlib.redirect_stdout(stdout):
                code = daily_brief.main()

            self.assertEqual(code, 0)
            output = stdout.getvalue()
            self.assertIn("highlights: 7 ", output)
            bullet_lines = [line for line in output.splitlines() if line.startswith("· [")]
            self.assertEqual(len(bullet_lines), 7)

            products = {
                "完整版": (out_dir / f"{REPORT_DATE}.md").read_text(encoding="utf-8"),
                "飞书版": (out_dir / f"{REPORT_DATE}_飞书.md").read_text(encoding="utf-8"),
                "微信版": (out_dir / f"{REPORT_DATE}_微信.txt").read_text(encoding="utf-8"),
                "笔记版": (out_dir / f"{REPORT_DATE}_笔记.md").read_text(encoding="utf-8"),
            }
            self.assertIn("进入重点：7 条", products["完整版"])
            for doc in docs:
                for name, text in products.items():
                    with self.subTest(doc_id=doc["doc_id"], product=name):
                        self.assertIn(doc["title"], text)


if __name__ == "__main__":
    unittest.main()