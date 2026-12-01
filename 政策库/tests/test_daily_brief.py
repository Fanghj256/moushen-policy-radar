# -*- coding: utf-8 -*-
"""日报收录口径测试。

两件事：
1. 晚收录（补录）条目不进主列表。
   背景：候选只按 first_seen == report_date 选，会出现 11-11 发布、11-30 才入库的条目
   占掉 11-30 日报主列表。现在的规则：候选仍按 first_seen，但 publish_date 早于
   统计日 7 天以上的单列“补录（晚收录）”，不进主列表、不占重点位。
2. 重点条目条数不设上限（2026-12-01 起取消 5 条上限）。
   相关条目有 6 条以上时全部进入重点和各版产物，不被截断。
3. 可见日期口径（2026-12-01 起）：标题/发布物/RPT 索引写“数据日期 + 1 天”，
   文件名、notes、数据筛选、条目日期仍是数据日期；周末合并版保持数据区间标题，
   不后移一天。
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


def render_products(tmp: Path, report_date: str, docs: list, *extra_args: str, notes: dict | None = None):
    """在临时目录跑一遍 daily_brief.main，返回 (退出码, 日报目录, 索引路径)。

    长图和飞书推送都 mock 掉，只验证文本产物和索引。
    """
    lib = tmp / "政策库"
    index_path = lib / "00_索引" / "index.json"
    out_dir = lib / "06_报告输出" / "日报"
    index_path.parent.mkdir(parents=True)
    index_path.write_text(
        json.dumps({"documents": docs}, ensure_ascii=False), encoding="utf-8"
    )
    if notes:
        notes_dir = out_dir / "notes"
        notes_dir.mkdir(parents=True, exist_ok=True)
        (notes_dir / f"{report_date}.json").write_text(
            json.dumps(notes, ensure_ascii=False), encoding="utf-8"
        )
    argv = ["daily_brief.py", "--date", report_date, "--force", *extra_args]
    with contextlib.ExitStack() as stack:
        for name, value in [
            ("LIB", lib),
            ("INDEX_PATH", index_path),
            ("ANN_PATH", lib / "00_索引" / "annotations.json"),
            ("CHANGES_PATH", lib / "00_索引" / "changes.csv"),
            ("OUT_DIR", out_dir),
            ("NOTES_DIR", out_dir / "notes"),
        ]:
            stack.enter_context(mock.patch.object(daily_brief, name, value))
        stack.enter_context(mock.patch.object(sys, "argv", argv))
        stack.enter_context(mock.patch.object(daily_brief.subprocess, "run"))
        stack.enter_context(contextlib.redirect_stdout(io.StringIO()))
        code = daily_brief.main()
    return code, out_dir, index_path


class DisplayDateTest(unittest.TestCase):
    """可见日期 = 数据日期 + 1 天；周末合并短标题例外。"""

    def test_display_date_is_next_day(self):
        self.assertEqual(daily_brief.display_date_of(REPORT_DATE), "2026-12-01")

    def test_display_date_crosses_year(self):
        self.assertEqual(daily_brief.display_date_of("2026-12-31"), "2027-01-01")

    def test_display_date_keeps_bad_input(self):
        self.assertEqual(daily_brief.display_date_of("待定"), "待定")

    def test_heading_uses_display_date(self):
        self.assertEqual(
            daily_brief.heading("每日政策看点", REPORT_DATE), "每日政策看点 · 2026-12-01"
        )
        self.assertEqual(
            daily_brief.heading("每日行业热点", REPORT_DATE, short=True), "每日行业热点 · 12-01"
        )

    def test_weekend_merge_heading_keeps_data_range(self):
        # 周末合并版按数据区间出标题，不被“+1 天”改写
        self.assertEqual(
            daily_brief.heading("每日政策看点", "2026-11-28", label="11.27-28"),
            "每日政策看点（11.27-28）",
        )
        self.assertEqual(
            daily_brief.heading("每日政策看点", "2026-11-28", label="11.27-28", short=True),
            "每日政策看点（11.27-28）",
        )


class DisplayDateProductsTest(unittest.TestCase):
    """数据日 11-30 的日报：标题写 12-01，文件名/条目日期/notes 仍是 11-30。"""

    def test_report_date_moves_title_but_not_item_dates(self):
        docs = [
            make_doc("SH-1", REPORT_DATE, title="上海市具身智能机器人创新产品推荐目录申报通知")
        ]
        with tempfile.TemporaryDirectory() as tmp:
            code, out_dir, index_path = render_products(Path(tmp), REPORT_DATE, docs)
            self.assertEqual(code, 0)

            # 文件名仍按数据日期
            report_path = out_dir / f"{REPORT_DATE}.md"
            self.assertTrue(report_path.exists())
            md = report_path.read_text(encoding="utf-8")
            self.assertIn("# 每日政策看点 · 2026-12-01", md)
            self.assertIn("# 每日行业热点 · 2026-12-01", md)
            self.assertIn("> 数据日期：2026-11-30；本期为 2026-12-01 日报。", md)
            self.assertIn("## 本期数据（数据日期 2026-11-30）", md)
            self.assertNotIn("## 今日数据", md)
            # 条目元数据里的发布日期是事实日期，不跟着后移
            meta_lines = [line for line in md.splitlines() if line.startswith("   - 元数据：")]
            self.assertTrue(meta_lines)
            self.assertTrue(all(line.rstrip().endswith("2026-11-30") for line in meta_lines))

            feishu = (out_dir / f"{REPORT_DATE}_飞书.md").read_text(encoding="utf-8")
            self.assertIn("# 每日政策看点 · 2026-12-01", feishu)
            self.assertIn("> 数据日期：2026-11-30；本期为 2026-12-01 日报。", feishu)

            wx = (out_dir / f"{REPORT_DATE}_微信.txt").read_text(encoding="utf-8")
            self.assertEqual(wx.splitlines()[0], "【每日政策看点 · 12-01】")
            self.assertIn("【每日行业热点 · 12-01】", wx)
            self.assertIn("2026-11-30", wx)

            note = (out_dir / f"{REPORT_DATE}_笔记.md").read_text(encoding="utf-8")
            self.assertEqual(note.splitlines()[0], "# 每日政策看点 · 12-01")

            index = json.loads(index_path.read_text(encoding="utf-8"))
            rpt = [doc for doc in index["documents"] if doc["doc_id"] == "RPT-2026-11-30"]
            self.assertEqual(len(rpt), 1)
            self.assertEqual(rpt[0]["publish_date"], "2026-12-01")
            self.assertIn("2026-12-01", rpt[0]["title"])
            self.assertEqual(rpt[0]["path"], "06_报告输出/日报/2026-11-30.md")
            self.assertEqual(rpt[0]["first_seen"], "2026-11-30")

    def test_weekend_merge_keeps_data_range_title(self):
        docs = [make_doc("SH-1", "2026-11-28", first_seen="2026-11-28")]
        with tempfile.TemporaryDirectory() as tmp:
            code, out_dir, index_path = render_products(
                Path(tmp), "2026-11-28", docs, "--label", "11.27-28"
            )
            self.assertEqual(code, 0)

            md = (out_dir / "2026-11-28.md").read_text(encoding="utf-8")
            self.assertTrue(md.startswith("# 每日政策看点（11.27-28）\n"))
            self.assertIn("# 每日行业热点（11.27-28）", md)
            self.assertNotIn("2026-11-29", md)

            wx = (out_dir / "2026-11-28_微信.txt").read_text(encoding="utf-8")
            self.assertEqual(wx.splitlines()[0], "【每日政策看点（11.27-28）】")
            self.assertNotIn("11-29", wx)

            note = (out_dir / "2026-11-28_笔记.md").read_text(encoding="utf-8")
            self.assertEqual(note.splitlines()[0], "# 每日政策看点（11.27-28）")

            # 标题保持区间；索引里的发布日仍是“阅读日”（合并版周日早上发）
            index = json.loads(index_path.read_text(encoding="utf-8"))
            rpt = [doc for doc in index["documents"] if doc["doc_id"] == "RPT-2026-11-28"]
            self.assertEqual(len(rpt), 1)
            self.assertIn("11.27-28", rpt[0]["title"])
            self.assertEqual(rpt[0]["publish_date"], "2026-11-29")


EN_TITLE = "Humanoid startup ships dexterous hands to factories"


def make_english_doc(doc_id="EN-1", title=EN_TITLE, **extra):
    """国外信源条目：英文标题、type=新闻、level=研究。"""
    doc = make_doc(
        doc_id,
        REPORT_DATE,
        title=title,
        type="新闻",
        level="研究",
        source_name="TechCrunch·Robotics",
        summary="The robot is trained with sim-to-real and teleoperation data.",
    )
    doc.update(extra)
    return doc


class EnglishSourceTest(unittest.TestCase):
    """国外信源：英文核心词、英文排除词、只进行业热点。"""

    def test_english_core_term_hits_title(self):
        ok, reason = daily_brief.relevance(make_english_doc())
        self.assertTrue(ok)
        self.assertIn("核心词", reason)

    def test_english_core_term_is_case_insensitive(self):
        doc = make_english_doc(title="HUMANOID maker shows a new quadruped")
        self.assertTrue(daily_brief.relevance(doc)[0])
        doc_robot = make_english_doc("EN-2", title="A new ROBOT for warehouses")
        self.assertTrue(daily_brief.relevance(doc_robot)[0])

    def test_english_negative_term_excluded_without_core(self):
        doc = make_english_doc(
            "EN-3",
            title="Gaming startup raises $10M for its game engine",
            summary="The studio also makes movie tie-in films.",
        )
        ok, reason = daily_brief.relevance(doc)
        self.assertFalse(ok)
        self.assertIn("排除词", reason)

    def test_english_news_goes_to_industry_section(self):
        doc = make_english_doc()
        self.assertFalse(daily_brief.is_policy_doc(doc))

    def test_all_foreign_sources_are_news_sources(self):
        for name in ("TechCrunch·Robotics", "IEEE Spectrum·Robotics", "TechNode", "Robohub"):
            with self.subTest(source=name):
                self.assertIn(name, daily_brief.NEWS_SOURCES)


class TitleZhTest(unittest.TestCase):
    """标题取值：title_zh > wx_title > 原文标题。"""

    def test_title_zh_wins(self):
        note = {"title_zh": "人形机器人公司向工厂交付灵巧手", "wx_title": "微信标题"}
        self.assertEqual(
            daily_brief.display_title(make_english_doc(), note),
            "人形机器人公司向工厂交付灵巧手",
        )

    def test_falls_back_to_wx_title(self):
        note = {"title_zh": "  ", "wx_title": "微信标题"}
        self.assertEqual(daily_brief.display_title(make_english_doc(), note), "微信标题")

    def test_falls_back_to_original_title(self):
        self.assertEqual(daily_brief.display_title(make_english_doc(), {}), EN_TITLE)
        self.assertEqual(daily_brief.display_title(make_english_doc(), None), EN_TITLE)

    def test_limit_is_applied_after_choice(self):
        note = {"title_zh": "人形机器人公司向工厂交付灵巧手"}
        title = daily_brief.display_title(make_english_doc(), note, 5)
        self.assertEqual(len(title), 5)


class ForeignProductTest(unittest.TestCase):
    """英文条目：各版标题出中文译名，完整版留英文原标题，原文链接不变。"""

    def test_title_zh_in_products_and_original_kept(self):
        docs = [make_english_doc()]
        notes = {
            "EN-1": {
                "title_zh": "人形机器人公司向工厂交付灵巧手",
                "wx_summary": "美国一家人形机器人公司向工厂交付灵巧手，配套遥操作数据采集。",
            }
        }
        with tempfile.TemporaryDirectory() as tmp:
            code, out_dir, _ = render_products(
                Path(tmp), REPORT_DATE, docs, notes=notes
            )
            self.assertEqual(code, 0)

            md = (out_dir / f"{REPORT_DATE}.md").read_text(encoding="utf-8")
            self.assertIn("人形机器人公司向工厂交付灵巧手", md)
            self.assertIn(f"原标题：{EN_TITLE}", md)
            self.assertIn("https://example.gov.cn/notice/1", md)

            feishu = (out_dir / f"{REPORT_DATE}_飞书.md").read_text(encoding="utf-8")
            self.assertIn("人形机器人公司向工厂交付灵巧手", feishu)
            self.assertIn(f"原标题：{EN_TITLE}", feishu)

            wx = (out_dir / f"{REPORT_DATE}_微信.txt").read_text(encoding="utf-8")
            self.assertIn("人形机器人公司向工厂交付灵巧手", wx)
            self.assertNotIn(EN_TITLE, wx)

            note_md = (out_dir / f"{REPORT_DATE}_笔记.md").read_text(encoding="utf-8")
            self.assertIn("人形机器人公司向工厂交付灵巧手", note_md)

    def test_foreign_news_lands_in_industry_heading(self):
        docs = [make_english_doc()]
        with tempfile.TemporaryDirectory() as tmp:
            code, out_dir, _ = render_products(Path(tmp), REPORT_DATE, docs)
            self.assertEqual(code, 0)
            md = (out_dir / f"{REPORT_DATE}.md").read_text(encoding="utf-8")
            industry_at = md.index("# 每日行业热点")
            # 行业热点段里出现英文标题，政策段不出现
            self.assertIn(EN_TITLE, md[industry_at:])
            self.assertNotIn(EN_TITLE, md[:industry_at])


if __name__ == "__main__":
    unittest.main()