# -*- coding: utf-8 -*-
"""run_source 版本写入的回归测试（不联网）。

模拟“同一篇原文被两个源抓到、正文精度不同”的真实现场：
    工信部栏目：带文号 + 附件尾注
    企业服务云：只抓到正文
修复前每跑一轮就 version+1、changes.csv 记一次 updated；修复后应保持一个版本。
"""
import hashlib
import json
import sys
import tempfile
import types
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))

import collect  # noqa: E402


def sha(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


POOR = (
    "各省、自治区、直辖市中小企业主管部门： "
    "现予发布《中小企业数智化水平评测指标（2026年版）》。 "
    "工业和信息化部办公厅 2026年11月4日"
)
RICH = (
    "工信厅企业〔2026〕43号 各省、自治区、直辖市中小企业主管部门： "
    "现予发布《中小企业数智化水平评测指标（2026年版）》。 "
    "附件：中小企业数智化水平评测指标（2026年版） 工业和信息化部办公厅 2026年11月4日"
)

URL = "https://www.miit.gov.cn/example/art_test.html"
FOLDER = "02_部委产业/原文/2026-12-02_测试通知"


class RunSourceVersionTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.lib = Path(self.tmp.name) / "政策库"
        (self.lib / "00_索引").mkdir(parents=True)
        (self.lib / FOLDER).mkdir(parents=True)
        self.old_lib, self.old_index, self.old_log = (
            collect.LIB,
            collect.INDEX_PATH,
            collect.log,
        )
        self.old_fetch_items = collect.fetch_items
        collect.LIB = self.lib
        collect.INDEX_PATH = self.lib / "00_索引" / "index.json"
        collect.log = lambda message: None
        self.seed(POOR, version="v4")
        self.src = {
            "name": "测试源",
            "level": "部委",
            "adapter": "json_html",
            "region": "国内",
        }
        self.args = types.SimpleNamespace(limit=None)
        self.schedule = {"default_interval_hours": 12}

    def tearDown(self):
        collect.LIB, collect.INDEX_PATH, collect.log = (
            self.old_lib,
            self.old_index,
            self.old_log,
        )
        collect.fetch_items = self.old_fetch_items
        self.tmp.cleanup()

    # -- helpers ---------------------------------------------------------
    def seed(self, text, version="v4"):
        suffix = "" if version == "v1" else "_" + version
        path = self.lib / FOLDER / f"content{suffix}.md"
        path.write_text(
            "# 关于测试的通知\n\n"
            "> 来源：工信部 · 发布日期：2026-12-02 · 文号：—\n"
            f"> 原文：{URL}\n\n{text}\n",
            encoding="utf-8",
        )
        doc = {
            "doc_id": "MIN-2026-test0001",
            "title": "关于测试的通知",
            "issuer": "工信部",
            "doc_number": "",
            "level": "部委",
            "type": "原文",
            "subtype": "",
            "region": "国内",
            "origin": "国内",
            "redistribute": "public",
            "theme": ["综合"],
            "business_line": [],
            "publish_date": "2026-12-02",
            "effective_date": "",
            "deadline": "",
            "status": "待研判",
            "priority": 4,
            "summary": "摘要",
            "source_url": URL,
            "source_name": "测试源",
            "source_tier": "L1",
            "folder": FOLDER,
            "path": f"{FOLDER}/content{suffix}.md",
            "original_path": "",
            "hash": sha(text),
            "version": version,
            "first_seen": "2026-12-02",
            "imported_at": "2026-12-02",
            "updated_at": "2026-12-02",
        }
        (self.lib / "00_索引" / "index.json").write_text(
            json.dumps({"documents": [doc]}, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

    def item(self, text):
        return {
            "title": "关于测试的通知",
            "source_url": URL,
            "publish_date": "2026-12-02",
            "content": text,
            "summary": text[:120],
            "source_name": "测试源",
        }

    def run_once(self, text):
        collect.fetch_items = lambda src, limit=None: [self.item(text)]
        return collect.run_source(self.src, self.args, self.schedule)

    def index_doc(self):
        data = json.loads((self.lib / "00_索引" / "index.json").read_text(encoding="utf-8"))
        return data["documents"][0]

    def versions(self):
        return sorted(p.name for p in (self.lib / FOLDER).glob("content*.md"))

    def changes(self):
        path = self.lib / "00_索引" / "changes.csv"
        if not path.exists():
            return []
        lines = path.read_text(encoding="utf-8").strip().splitlines()
        return [line for line in lines if line and not line.startswith("doc_id,")]

    # -- tests -----------------------------------------------------------
    def test_richer_metadata_refreshes_without_new_version(self):
        result = self.run_once(RICH)
        self.assertEqual(result["updated"], 0)
        self.assertEqual(result["refreshed"], 1)
        self.assertEqual(self.versions(), ["content_v4.md"])
        self.assertEqual(self.index_doc()["version"], "v4")
        self.assertEqual(self.index_doc()["hash"], sha(RICH))
        self.assertIn("工信厅企业", (self.lib / FOLDER / "content_v4.md").read_text(encoding="utf-8"))
        self.assertEqual(self.changes(), [])

    def test_flapping_back_to_poor_does_not_bump(self):
        self.run_once(RICH)
        result = self.run_once(POOR)
        self.assertEqual(result["updated"], 0)
        self.assertEqual(result["refreshed"], 0)
        self.assertEqual(self.versions(), ["content_v4.md"])
        self.assertEqual(self.index_doc()["version"], "v4")
        self.assertEqual(self.index_doc()["hash"], sha(RICH))
        self.assertEqual(self.changes(), [])

    def test_poor_then_rich_stays_single_version(self):
        result = self.run_once(RICH)
        result = self.run_once(POOR)
        result = self.run_once(RICH)
        self.assertEqual(result["updated"], 0)
        self.assertEqual(self.versions(), ["content_v4.md"])
        self.assertEqual(self.changes(), [])

    def test_real_content_change_creates_new_version(self):
        changed = RICH.replace("现予发布", "现予印发")
        result = self.run_once(changed)
        self.assertEqual(result["updated"], 1)
        self.assertEqual(self.versions(), ["content_v4.md", "content_v5.md"])
        self.assertEqual(self.index_doc()["version"], "v5")
        self.assertEqual(len(self.changes()), 1)
        self.assertIn("updated", self.changes()[0])


if __name__ == "__main__":
    unittest.main()
