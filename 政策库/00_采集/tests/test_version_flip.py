# -*- coding: utf-8 -*-
"""采集版本判定测试。

覆盖 2026-12-07 的 content_v5/v6 来回翻问题：
- 只有文号 / 附件尾注 / 空白差异时，不新增版本；
- 新正文哈希命中任一历史版本时，不新增版本；
- 正文真的改了（日期、引用文号），正常新增版本。
"""
import hashlib
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))

import collect  # noqa: E402


def digest(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


# 同一篇通知的两种抓法：工信部栏目带文号+附件行，企业服务云那版没有。
RICH = (
    "工信厅企业〔2026〕43号 各省、自治区、直辖市及计划单列市中小企业主管部门： "
    "现予发布《中小企业数智化水平评测指标（2026年版）》。 "
    "附件：中小企业数智化水平评测指标（2026年版） 工业和信息化部办公厅 2026年11月4日"
)
POOR = (
    "各省、自治区、直辖市及计划单列市中小企业主管部门： "
    "现予发布《中小企业数智化水平评测指标（2026年版）》。 "
    "工业和信息化部办公厅 2026年11月4日"
)


class ContentCoreTest(unittest.TestCase):
    def test_core_ignores_doc_no_and_attachment_tail(self):
        self.assertEqual(collect.content_core(RICH), collect.content_core(POOR))

    def test_core_ignores_whitespace_variants(self):
        a = "正文　第一段\n\n第二段  结束"
        b = "正文 第一段 第二段 结束"
        self.assertEqual(collect.content_core(a), collect.content_core(b))

    def test_core_keeps_body_doc_reference(self):
        a = "依据国科发火〔2016〕32号执行。"
        b = "依据国科发火〔2022〕99号执行。"
        self.assertNotEqual(collect.content_core(a), collect.content_core(b))


class ClassifyContentUpdateTest(unittest.TestCase):
    def test_same_hash_skips(self):
        same = digest(POOR)
        self.assertEqual(
            collect.classify_content_update(POOR, same, POOR, same), "skip"
        )

    def test_whitespace_only_change_skips(self):
        changed = RICH.replace(" ", "  ").replace("：", "：\u3000")
        self.assertEqual(
            collect.classify_content_update(RICH, digest(RICH), changed, digest(changed)),
            "skip",
        )

    def test_richer_metadata_refreshes_without_new_version(self):
        self.assertEqual(
            collect.classify_content_update(POOR, digest(POOR), RICH, digest(RICH)),
            "refresh",
        )

    def test_poorer_metadata_skips(self):
        self.assertEqual(
            collect.classify_content_update(RICH, digest(RICH), POOR, digest(POOR)),
            "skip",
        )

    def test_returning_to_known_version_skips(self):
        old = "很旧的正文"
        new = "另一版正文"
        self.assertEqual(
            collect.classify_content_update(
                new, digest(new), old, digest(old), history=[digest(old)]
            ),
            "skip",
        )

    def test_real_content_change_updates(self):
        changed = RICH.replace("现予发布", "现予印发")
        self.assertEqual(
            collect.classify_content_update(RICH, digest(RICH), changed, digest(changed)),
            "update",
        )

    def test_deadline_change_updates(self):
        old = "过渡期至2027年4月30日结束。"
        new = "过渡期至2028年4月30日结束。"
        self.assertEqual(
            collect.classify_content_update(old, digest(old), new, digest(new)),
            "update",
        )


class ReadContentBodyTest(unittest.TestCase):
    def test_reads_body_back_out_of_written_markdown(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "content.md"
            path.write_text(
                "# 标题\n\n"
                "> 来源：工信部 · 发布日期：2026-12-02 · 文号：—\n"
                "> 原文：https://example.com/a.html\n\n"
                f"{POOR}\n",
                encoding="utf-8",
            )
            self.assertEqual(collect.read_content_body(path), POOR)


if __name__ == "__main__":
    unittest.main()
