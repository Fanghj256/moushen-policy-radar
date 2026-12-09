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

    def test_report_cases_pass_relevance(self):
        # 实测报告里的两条英文标题：一条只有 quadruped(s)，一条只有 robot
        cases = [
            "China puts many quadrupeds under export licence from Dec. 29, and its "
            "software clauses reach humanoids too",
            "Ant Group leads RhOS's Pre-A as the Shanghai start-up claims 70% of its "
            "robot data is usable",
        ]
        for title in cases:
            with self.subTest(title=title[:32]):
                doc = make_english_doc(title=title, summary="")
                ok, reason = daily_brief.relevance(doc)
                self.assertTrue(ok, reason)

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


class ForeignSectionTest(unittest.TestCase):
    """region=国外 单独成节：位置在行业热点之后，同事件合并，微信不出内部源。"""

    def make_foreign(self, doc_id, source, title, date=REPORT_DATE, **extra):
        doc = make_doc(
            doc_id,
            date,
            title=title,
            type="新闻",
            level="研究",
            source_name=source,
            region="国外",
            summary="",
        )
        doc.update(extra)
        return doc

    def test_foreign_docs_leave_industry_section(self):
        docs = [
            make_doc("SH-1", REPORT_DATE, title="上海市具身智能机器人创新产品推荐目录申报通知"),
            make_doc("NEWS-1", REPORT_DATE, title="机器人本体订单放量", type="新闻", level="研究", source_name="量子位"),
            self.make_foreign(
                "FR-1", "Robrief·中文",
                "LG 将在 CES 2027 首次展示双足 CLOiD",
                summary="LG 计划在 1 月 5 日 CES 开幕前发布双足人形机器人。",
            ),
        ]
        with tempfile.TemporaryDirectory() as tmp:
            code, out_dir, _ = render_products(Path(tmp), REPORT_DATE, docs)
            self.assertEqual(code, 0)
            md = (out_dir / f"{REPORT_DATE}.md").read_text(encoding="utf-8")
            policy_at = md.index("# 每日政策看点")
            industry_at = md.index("# 每日行业热点")
            foreign_at = md.index("# 每日国外动态")
            self.assertLess(policy_at, industry_at)
            self.assertLess(industry_at, foreign_at)
            industry_block = md[industry_at:foreign_at]
            self.assertIn("机器人本体订单放量", industry_block)
            self.assertNotIn("LG 将在 CES 2027 首次展示双足 CLOiD", industry_block)
            self.assertIn("LG 将在 CES 2027 首次展示双足 CLOiD", md[foreign_at:])

    def test_domestic_policy_reported_by_foreign_source_stays_domestic(self):
        """外媒/Robrief 转述的中国政策回国内段，不进国外动态。"""
        docs = [
            self.make_foreign(
                "FR-1", "The Robot Daily",
                "China Puts Export Licenses on Advanced Legged Robots",
                summary="商务部、海关总署发布公告，对腿式机器人实施出口管制。",
            ),
        ]
        with tempfile.TemporaryDirectory() as tmp:
            code, out_dir, _ = render_products(Path(tmp), REPORT_DATE, docs)
            self.assertEqual(code, 0)
            md = (out_dir / f"{REPORT_DATE}.md").read_text(encoding="utf-8")
            foreign_block = md[md.index("# 每日国外动态"):]
            self.assertNotIn("China Puts Export Licenses", foreign_block)
            self.assertIn("China Puts Export Licenses", md[: md.index("# 每日国外动态")])

    def test_domestic_company_reported_by_foreign_source_stays_domestic(self):
        """中国公司被外媒报道时主体仍在中国，不进国外动态。"""
        docs = [
            self.make_foreign(
                "FR-1", "Robrief·中文",
                "宇树科技通过港交所聆讯，人形机器人出货继续放量",
            ),
        ]
        with tempfile.TemporaryDirectory() as tmp:
            code, out_dir, _ = render_products(Path(tmp), REPORT_DATE, docs)
            self.assertEqual(code, 0)
            md = (out_dir / f"{REPORT_DATE}.md").read_text(encoding="utf-8")
            foreign_block = md[md.index("# 每日国外动态"):]
            self.assertNotIn("宇树科技通过港交所聆讯", foreign_block)

    def test_foreign_item_has_source_date_summary_and_link(self):
        docs = [self.make_foreign(
            "FR-1", "The Robot Daily",
            "LG to unveil bipedal CLOiD humanoid at CES 2027",
            summary="LG will show its first bipedal humanoid before CES opens in January.",
        )]
        notes = {"FR-1": {
            "title_zh": "LG 将在 CES 2027 首次展示双足 CLOiD",
            "wx_summary": "LG 计划在 1 月 5 日 CES 开幕前发布双足人形机器人，路线从轮式转向双足。",
        }}
        with tempfile.TemporaryDirectory() as tmp:
            code, out_dir, _ = render_products(Path(tmp), REPORT_DATE, docs, notes=notes)
            self.assertEqual(code, 0)
            md = (out_dir / f"{REPORT_DATE}.md").read_text(encoding="utf-8")
            self.assertIn("LG 将在 CES 2027 首次展示双足 CLOiD", md)
            self.assertIn("来源：The Robot Daily · 2026-11-30", md)
            self.assertIn("摘要：LG 计划在 1 月 5 日 CES 开幕前发布双足人形机器人", md)
            self.assertIn("https://example.gov.cn/notice/1", md)
            self.assertIn("# 每日国外动态 · 2026-12-01", md)

    def test_same_event_merges_with_alternative_sources(self):
        docs = [
            self.make_foreign(
                "FR-ROBRIEF", "Robrief·中文",
                "三星将在 CES 2027 首次展示自研人形机器人，主打灵巧手",
            ),
            self.make_foreign(
                "FR-ROBOTDAILY", "The Robot Daily",
                "Samsung to unveil its first humanoid at CES 2027, focusing on dexterous hands",
            ),
            self.make_foreign(
                "FR-LG", "Robrief·中文",
                "LG 将在 CES 2027 首次展示双足 CLOiD",
            ),
        ]
        with tempfile.TemporaryDirectory() as tmp:
            code, out_dir, _ = render_products(Path(tmp), REPORT_DATE, docs)
            self.assertEqual(code, 0)
            md = (out_dir / f"{REPORT_DATE}.md").read_text(encoding="utf-8")
            self.assertEqual(md.count("三星将在 CES 2027 首次展示自研人形机器人"), 1)
            self.assertIn("另见：The Robot Daily（2026-11-30）", md)
            self.assertIn("LG 将在 CES 2027 首次展示双足 CLOiD", md)
            # 无 note 时退回原文摘要，不再重复“待补充判断”
            self.assertNotIn("待补充判断", md[md.index("# 每日国外动态"):])

    def test_wechat_section_has_no_stats_and_skips_internal_source(self):
        docs = [
            self.make_foreign(
                "FR-ROBOHOT", "RoboHot·精选",
                "Tesla Optimus 开始在弗里蒙特工厂做夜间值守",
                redistribute="internal",
            ),
            self.make_foreign(
                "FR-ROBRIEF", "Robrief·中文",
                "LG 将在 CES 2027 首次展示双足 CLOiD",
            ),
        ]
        with tempfile.TemporaryDirectory() as tmp:
            code, out_dir, _ = render_products(Path(tmp), REPORT_DATE, docs)
            self.assertEqual(code, 0)
            wx = (out_dir / f"{REPORT_DATE}_微信.txt").read_text(encoding="utf-8")
            self.assertIn("【每日国外动态 · 12-01】", wx)
            self.assertIn("LG 将在 CES 2027 首次展示双足 CLOiD", wx)
            # RoboHot 只进内部版本（完整版/飞书/笔记），不进微信
            self.assertNotIn("Tesla Optimus 开始在弗里蒙特工厂做夜间值守", wx)
            foreign_block = wx[wx.index("【每日国外动态"):]
            self.assertNotIn("条（", foreign_block)
            self.assertNotIn("另见", foreign_block)
            self.assertNotIn("本期数据", wx)

            md = (out_dir / f"{REPORT_DATE}.md").read_text(encoding="utf-8")
            self.assertIn("Tesla Optimus 开始在弗里蒙特工厂做夜间值守", md)
            note = (out_dir / f"{REPORT_DATE}_笔记.md").read_text(encoding="utf-8")
            self.assertIn("# 每日国外动态 · 12-01", note)
            self.assertIn("Tesla Optimus 开始在弗里蒙特工厂做夜间值守", note)

    def test_wechat_skips_internal_domestic_source(self):
        """国内段的内部源（RoboHot）同样不进微信文本，只进完整版/飞书/笔记。"""
        docs = [
            make_doc(
                "RES-1", REPORT_DATE,
                title="小鹏发布图灵具身智能架构", type="新闻", level="研究",
                source_name="RoboHot·精选", region="国内", origin="国内",
                summary="小鹏发布分层具身智能架构。", redistribute="internal",
            ),
            make_doc(
                "RES-2", REPORT_DATE,
                title="逐际动力上线机器人技能商城", type="新闻", level="研究",
                source_name="Robrief·中文", region="国内", origin="国内",
                summary="逐际动力发布技能商城。",
            ),
        ]
        with tempfile.TemporaryDirectory() as tmp:
            code, out_dir, _ = render_products(Path(tmp), REPORT_DATE, docs)
            self.assertEqual(code, 0)
            wx = (out_dir / f"{REPORT_DATE}_微信.txt").read_text(encoding="utf-8")
            self.assertNotIn("小鹏发布图灵具身智能架构", wx)
            self.assertIn("逐际动力上线机器人技能商城", wx)
            md = (out_dir / f"{REPORT_DATE}.md").read_text(encoding="utf-8")
            self.assertIn("小鹏发布图灵具身智能架构", md)
            note = (out_dir / f"{REPORT_DATE}_笔记.md").read_text(encoding="utf-8")
            self.assertIn("小鹏发布图灵具身智能架构", note)

    def test_company_name_title_counts_as_core_signal(self):
        doc = self.make_foreign(
            "FR-1", "Robrief·中文",
            "优艾智合通过港交所聆讯，半导体厂占了在手订单的一半",
        )
        ok, reason = daily_brief.relevance(doc)
        self.assertTrue(ok)
        self.assertIn("核心词", reason)

    def test_non_robotics_item_still_filtered(self):
        doc = self.make_foreign(
            "FR-2", "RoboHot·精选",
            "小米开源 4B 多模态模型 Xiaomi-Lens-0",
            summary="小米开源 4B 多模态模型，支持一句话圈图理解。",
        )
        ok, reason = daily_brief.relevance(doc)
        self.assertFalse(ok)
        self.assertIn("新闻无核心词", reason)


class ForeignMergeTest(unittest.TestCase):
    """同事件合并的轻量三层：标题相似度 + 实体 + 动作概念。"""

    def doc(self, doc_id, source, title, summary="", date=REPORT_DATE):
        return {
            "doc_id": doc_id,
            "title": title,
            "summary": summary,
            "source_name": source,
            "source_url": f"https://example.com/{doc_id}",
            "publish_date": date,
            "region": "国外",
            "type": "新闻",
            "level": "研究",
        }

    def test_near_duplicate_titles_merge(self):
        a = self.doc("A", "The Robot Daily", "Hyundai Delivers Its First Mass-Produced MobED Robot")
        b = self.doc("B", "Robohub", "Hyundai delivers its first mass-produced MobED robot")
        self.assertTrue(daily_brief.same_foreign_event(a, b))

    def test_cross_language_export_control_merges(self):
        a = self.doc("A", "Robrief·中文", "12 月 29 日起多款四足机器人出口需许可")
        b = self.doc("B", "The Robot Daily", "China Puts Export Licenses on Advanced Legged Robots")
        self.assertTrue(daily_brief.same_foreign_event(a, b))

    def test_different_companies_do_not_merge(self):
        a = self.doc("A", "Humanoids Daily", "Samsung to Unveil Its First Humanoid Robot at CES")
        b = self.doc("B", "Robrief·中文", "LG 将在 CES 2027 首次展示双足 CLOiD")
        self.assertFalse(daily_brief.same_foreign_event(a, b))

    def test_partial_entity_overlap_same_day_does_not_merge(self):
        # 只共享 Samsung：一条是 Big Wave 给三星重工供货，一条是 LG/三星的 CES 供应链
        a = self.doc(
            "A", "Robrief·中文",
            "Big Wave Robotics 宣布向三星重工供应人形机器人，没说台数，股价涨停",
        )
        b = self.doc(
            "B", "The Robot Daily",
            "LG and Samsung take a Korean humanoid supply chain to CES 2027",
        )
        self.assertFalse(daily_brief.same_foreign_event(a, b))

    def test_entity_alias_aligns_unitree(self):
        a = self.doc("A", "Robrief·中文", "宇树完成股改，量产节奏加快", summary="宇树科技")
        b = self.doc("B", "The Robot Daily", "Unitree completes share reform ahead of production ramp")
        self.assertTrue(daily_brief.same_foreign_event(a, b))

    def test_merge_keeps_most_authoritative_as_main(self):
        rows = [
            (9, "A", self.doc("A", "Physical AI Wire", "China Puts Export Licenses on Advanced Legged Robots")),
            (7, "B", self.doc("B", "Robrief·中文", "12 月 29 日起多款四足机器人出口需许可")),
        ]
        groups = daily_brief.merge_foreign_events(rows)
        self.assertEqual(len(groups), 1)
        self.assertEqual(groups[0]["doc"]["doc_id"], "B")
        self.assertEqual([doc["doc_id"] for doc in groups[0]["others"]], ["A"])

    def test_merge_single_row(self):
        rows = [(6, "B", self.doc("A", "Robrief·中文", "逐际动力上线机器人技能商城"))]
        groups = daily_brief.merge_foreign_events(rows)
        self.assertEqual(len(groups), 1)
        self.assertEqual(groups[0]["others"], [])

    def test_public_groups_drop_internal(self):
        groups = daily_brief.merge_foreign_events([
            (6, "B", dict(self.doc("A", "RoboHot·精选", "中国出台机器人出口新规"), redistribute="internal")),
            (6, "B", self.doc("B", "Robrief·中文", "逐际动力上线机器人技能商城")),
        ])
        public = daily_brief.public_foreign_groups(groups)
        self.assertEqual([group["doc"]["doc_id"] for group in public], ["B"])


class OriginRecomputeTest(unittest.TestCase):
    """事件主体每次重判：索引里存着的 origin 不能覆盖当前关键词表。"""

    def test_stored_foreign_origin_is_recomputed_for_chinese_company(self):
        doc = make_doc(
            "RES-1", REPORT_DATE,
            title="Youibot passes Hong Kong listing hearing",
            type="新闻", level="研究", source_name="The Robot Daily",
            region="国外", origin="国外",
        )
        self.assertEqual(daily_brief.doc_origin(doc), "国内")

    def test_chinese_funding_round_named_in_english_stays_domestic(self):
        for title in (
            "Sunrising AI announces several-hundred-million-yuan Pre-A",
            "Ant Group leads RhOS Pre-A round",
            "FFR takes six robots to the Middle East",
            "FF OmniMind tops RoboColiseum dexterity ranking",
            "TensorOrbit releases physical-world simulator",
        ):
            doc = make_doc(
                "RES-2", REPORT_DATE, title=title, type="新闻", level="研究",
                source_name="Physical AI Wire", region="国外", origin="国外",
            )
            self.assertEqual(daily_brief.doc_origin(doc), "国内", title)


class ForeignBacklogTest(unittest.TestCase):
    """国外源只保留近两天的条目，更早的进补录。"""

    def test_foreign_item_older_than_two_days_is_late(self):
        doc = make_doc(
            "FR-1", "2026-11-28",
            title="LG to Reveal Bipedal CLOiD Humanoid at CES 2027",
            type="新闻", level="研究", source_name="The Robot Daily", region="国外",
        )
        self.assertTrue(daily_brief.is_late_entry(doc, "2026-11-30"))

    def test_foreign_item_from_yesterday_stays_in_main_list(self):
        doc = make_doc(
            "FR-2", "2026-11-29",
            title="LG to Reveal Bipedal CLOiD Humanoid at CES 2027",
            type="新闻", level="研究", source_name="The Robot Daily", region="国外",
        )
        self.assertFalse(daily_brief.is_late_entry(doc, "2026-11-30"))


class RoundupMergeTest(unittest.TestCase):
    """速递/周报型标题不参与合并，也不能当成“已被国内源覆盖”。"""

    def test_digest_title_is_roundup(self):
        self.assertTrue(daily_brief.is_roundup(
            make_doc("D-1", REPORT_DATE, title="第一财经 AI 进化速递丨Deepseek 放出具身岗位")
        ))
        self.assertTrue(daily_brief.is_roundup(
            make_doc("D-2", REPORT_DATE, title="机器人行业周报：本周十件事")
        )) 
        self.assertFalse(daily_brief.is_roundup(
            make_doc("D-3", REPORT_DATE, title="智元完成新一轮融资，估值超 600 亿元")
        ))

    def test_roundup_does_not_cover_standalone_event(self):
        digest = make_doc(
            "D-1", REPORT_DATE,
            title="AI进化速递丨智元完成新一轮融资估值超 600 亿元",
            type="新闻", level="研究", source_name="第一财经·科技",
        )
        story = make_doc(
            "D-2", REPORT_DATE,
            title="智元完成新一轮融资，估值超 600 亿元",
            type="新闻", level="研究", source_name="Robrief·中文", region="国外",
        )
        kept, dropped = daily_brief.resolve_domestic_reporting([(9, "A", story), (7, "B", digest)])
        self.assertEqual(dropped, 0)
        self.assertIn("D-2", [row[2]["doc_id"] for row in kept])


class DifferentEntityTest(unittest.TestCase):
    """同句式不同公司、同栏目不同期号，不能当成同一条。"""

    def doc(self, doc_id, title):
        return make_doc(
            doc_id, REPORT_DATE, title=title, type="新闻", level="研究",
            source_name="Physical AI Wire", region="国外",
        )

    def test_black_ai_and_sunrising_are_different_companies(self):
        a = self.doc("A", "Black AI announces seed round for full-stack humanoid development")
        b = self.doc("B", "Sunrising AI announces several-hundred-million-yuan Pre-A")
        self.assertTrue(daily_brief.different_entities(a, b))
        kept, _ = daily_brief.dedupe([a, b])
        self.assertEqual(len(kept), 2)

    def test_stroke_surgery_and_universal_robots_are_different_events(self):
        a = self.doc("A", "Can Robots Bring Stroke Surgery to Remote Hospitals?")
        b = self.doc("B", "Universal Robots brings Inbolt vision guidance onto Gen 7 controller")
        self.assertTrue(daily_brief.different_entities(a, b))
        kept, _ = daily_brief.dedupe([a, b])
        self.assertEqual(len(kept), 2)

    def test_robot_talk_episodes_are_different(self):
        a = self.doc("A", "Robot Talk Episode 171 – Programming robot behaviour")
        b = self.doc("B", "Robot Talk Episode 172 – Robots that learn like children")
        self.assertTrue(daily_brief.different_entities(a, b))


class CompanyNewsNotPolicyTest(unittest.TestCase):
    """公司发产品/发商城不算政策，哪怕正文出现“规划”“标准”。"""

    def test_company_product_news_is_industry(self):
        doc = make_doc(
            "RES-1", REPORT_DATE,
            title="小鹏发布图灵具身智能架构",
            type="新闻", level="研究", source_name="RoboHot·精选",
            region="国内", origin="国内",
            summary="System 2 负责目标理解与任务规划，System 1 形成行动策略。",
        )
        self.assertFalse(daily_brief.is_domestic_policy_report(doc))

    def test_regulator_guideline_is_policy(self):
        doc = make_doc(
            "RES-2", REPORT_DATE,
            title="科技部发布智能机器人研发伦理指引",
            type="新闻", level="研究", source_name="Robrief·中文",
            region="国内", origin="国内",
            summary="指引提出五项基本原则。",
        )
        self.assertTrue(daily_brief.is_domestic_policy_report(doc))


class ForwardTextTest(unittest.TestCase):
    """微信笔记转发版：空行用全角空格占位，避免微信转发时压缩空行。"""

    def test_forward_text_uses_ideographic_space(self):
        docs = [make_doc("SH-1", REPORT_DATE)]
        with tempfile.TemporaryDirectory() as tmp:
            code, out_dir, _ = render_products(Path(tmp), REPORT_DATE, docs)
            self.assertEqual(code, 0)
            normal = (out_dir / f"{REPORT_DATE}_微信.txt").read_text(encoding="utf-8")
            forward = (out_dir / f"{REPORT_DATE}_微信_转发.txt").read_text(encoding="utf-8")
            self.assertIn("\n\n", normal)
            self.assertNotIn("\n\n", forward)
            self.assertIn("\u3000", forward)
            self.assertIn("【每日政策看点", forward)


class WechatQuotaTest(unittest.TestCase):
    """微信版行业段：国内 + 国外合计 6 条；国内默认不少于国外，国外大日可反超。"""

    def domestic(self, value, index):
        return (value, "B", make_doc(f"DOM-{index}", REPORT_DATE))

    def foreign(self, value, index):
        return {"value": value, "grade": "B", "doc": make_doc(f"FOR-{index}", REPORT_DATE)}

    def test_total_ten_and_domestic_not_less(self):
        domestic = [self.domestic(v, i) for i, v in enumerate(range(10, 0, -1))]
        foreign = [self.foreign(v, i) for i, v in enumerate(range(5, 0, -1))]
        dom, for_ = daily_brief.select_wechat_industry(domestic, foreign)
        self.assertEqual(len(dom) + len(for_), 10)
        self.assertGreaterEqual(len(dom), len(for_))
        self.assertGreaterEqual(len(for_), 2)

    def test_foreign_big_day_can_outnumber_domestic(self):
        domestic = [self.domestic(v, i) for i, v in enumerate(range(50, 40, -1))]
        foreign = [self.foreign(v, i) for i, v in enumerate(range(100, 93, -1))]
        dom, for_ = daily_brief.select_wechat_industry(domestic, foreign)
        self.assertEqual(len(dom) + len(for_), 10)
        self.assertGreater(len(for_), len(dom))
        self.assertGreaterEqual(len(dom), 2)

    def test_policy_is_always_in_wechat(self):
        docs = [
            make_doc("POLICY-1", REPORT_DATE, title="上海市具身智能机器人创新产品推荐目录申报通知"),
            make_doc("POLICY-2", REPORT_DATE, title="科技部智能机器人研发伦理指引", type="新闻", level="研究", source_name="Robrief·中文"),
        ]
        docs += [make_doc(f"DOM-{i}", REPORT_DATE, title=f"国内行业新闻 {i}", type="新闻", level="研究", source_name="量子位") for i in range(8)]
        with tempfile.TemporaryDirectory() as tmp:
            code, out_dir, _ = render_products(Path(tmp), REPORT_DATE, docs)
            self.assertEqual(code, 0)
            wx = (out_dir / f"{REPORT_DATE}_微信.txt").read_text(encoding="utf-8")
            self.assertIn("上海市具身智能机器人创新产品推荐目录申报通知", wx)
            self.assertIn("科技部智能机器人研发伦理指引", wx)


class DocTypeLabelTest(unittest.TestCase):
    """小标题按内容判断，不按信源机械映射。"""

    def label(self, title, summary="", original="新闻"):
        return daily_brief.doc_type_label({"title": title, "summary": summary, "type": original})

    def test_standard_plan_is_policy(self):
        self.assertEqual(
            self.label("工信部拟制定人形机器人伦理设计强制性国标，要求配备情感模式一键关闭功能"),
            "政策",
        )

    def test_public_list_is_public_notice_not_application(self):
        self.assertEqual(
            self.label("上海公示 2026 年拟认定高新技术企业名单，1938 家在列，上海高仙领衔"),
            "公示",
        )

    def test_ministry_notice_is_notice(self):
        self.assertEqual(
            self.label(
                "工信部启动智赋万企全国行：到 2028 年开发 1000 个工业智能体、服务 2 万家中小企业",
                "工信部办公厅印发智赋万企人工智能赋能中小企业全国行通知。",
                original="原文",
            ),
            "通知",
        )

    def test_market_news_stays_news(self):
        self.assertEqual(
            self.label("机器人出口管制将实施，宇树等相关概念股走弱"),
            "新闻",
        )

    def test_foreign_liquidation_is_news_not_policy(self):
        doc = {
            "title": "服务机器人公司 Enchanted Tools 进入司法清算，12 月 11 日前征集接盘方",
            "summary": "巴黎服务机器人公司因融资未能落地进入司法清算。",
            "type": "新闻",
            "source_name": "Robrief·中文",
            "region": "国外",
            "origin": "国外",
        }
        self.assertEqual(daily_brief.doc_type_label(doc), "新闻")
        self.assertFalse(daily_brief.is_policy_doc(doc))

    def test_domestic_solicitation_project_is_application(self):
        doc = {
            "title": "关于征集具身智能应用场景案例的通知",
            "type": "新闻",
            "source_name": "上海市经信委",
        }
        self.assertEqual(daily_brief.doc_type_label(doc), "申报")


class PolicyUnitLabelTest(unittest.TestCase):
    """政策看点的小标题用发文单位，不用内容类型。"""

    def test_three_examples(self):
        cases = [
            (
                {"title": "工信部拟制定人形机器人伦理设计强制性国标", "type": "新闻", "source_name": "Robrief·中文"},
                "工信部",
            ),
            (
                {"title": "上海公示 2026 年拟认定高新技术企业名单", "type": "新闻", "issuer": "上海市科委", "source_name": "上海市科委"},
                "科委",
            ),
            (
                {"title": "工信部启动智赋万企全国行", "summary": "工信部办公厅印发通知", "type": "原文", "issuer": "工信部·政策文件通知", "source_name": "工信部·政策文件通知"},
                "工信部",
            ),
        ]
        for doc, expected in cases:
            self.assertEqual(daily_brief.display_label(doc), expected)

    def test_xuhui_new_industrialization_office(self):
        doc = {
            "title": "徐汇区新型工业化办发布具身智能专项",
            "type": "申报",
            "source_name": "徐汇区·政策文件",
        }
        self.assertEqual(daily_brief.display_label(doc), "徐汇新工办")

    def test_company_statement_is_news_even_if_summary_mentions_policy(self):
        doc = {
            "title": "XPeng Says Its IRON Humanoid Clears China's New Export Controls",
            "summary": "商务部、海关总署第 63 号公告对腿式机器人实施出口管制。",
            "type": "新闻",
            "source_name": "The Robot Daily",
            "region": "国外",
            "origin": "国内",
        }
        self.assertEqual(daily_brief.doc_type_label(doc), "新闻")
        self.assertFalse(daily_brief.is_domestic_policy_report(doc))

    def test_media_issuer_falls_back_to_policy(self):
        doc = {
            "title": "小鹏称 IRON 不受出口管制约束",
            "type": "政策",
            "issuer": "The Robot Daily",
            "source_name": "The Robot Daily",
        }
        self.assertEqual(daily_brief.policy_unit_label(doc), "政策")


if __name__ == "__main__":
    unittest.main()
