# -*- coding: utf-8 -*-
"""采集器控制台编码测试。

背景：银河通用源的标题带“¥”（U+00A5），Windows 控制台默认 GBK，
print 到严格模式的 GBK 流会抛 UnicodeEncodeError，把整轮采集打断。
修法是在 collect.py 里把 stdout/stderr 固定为 UTF-8 + 出错替换，并给 print 留兜底。
"""
import io
import sys
import tempfile
import unittest
from pathlib import Path

import support  # noqa: F401  （把 00_工具 / 00_采集 放进 sys.path）

import collect

YEN_TITLE = "银河通用完成新一轮融资，估值 ¥20 亿，单台售价 ¥9.9 万"


class GbkConsole:
    """模拟 Windows 控制台：严格 GBK 写入，编不出来的字符直接抛错；没有 reconfigure。"""

    def __init__(self, encoding="gbk"):
        self.encoding = encoding
        self.data = bytearray()

    def write(self, text):
        self.data.extend(text.encode(self.encoding, "strict"))
        return len(text)

    def flush(self):
        pass


class CollectStdioTest(unittest.TestCase):
    def setUp(self):
        self._stdout, self._stderr = sys.stdout, sys.stderr
        self._log_dir, self._log_path = collect.LOG_DIR, collect.LOG_PATH
        self._tmp = tempfile.TemporaryDirectory()
        collect.LOG_DIR = Path(self._tmp.name)
        collect.LOG_PATH = collect.LOG_DIR / "collector.log"

    def tearDown(self):
        sys.stdout, sys.stderr = self._stdout, self._stderr
        collect.LOG_DIR, collect.LOG_PATH = self._log_dir, self._log_path
        self._tmp.cleanup()

    def test_yen_title_on_gbk_console_is_utf8_and_does_not_raise(self):
        buffer = io.BytesIO()
        fake = io.TextIOWrapper(buffer, encoding="gbk", errors="strict", write_through=True)
        sys.stdout = fake
        sys.stderr = io.TextIOWrapper(io.BytesIO(), encoding="gbk", errors="strict", write_through=True)

        collect._force_utf8_stdio()
        collect.log(YEN_TITLE)  # 旧实现在这里抛 UnicodeEncodeError

        fake.flush()
        payload = buffer.getvalue()
        self.assertIn("银河通用".encode("utf-8"), payload)
        self.assertIn("¥".encode("utf-8"), payload)
        # 日志文件始终是完整 UTF-8
        self.assertIn(YEN_TITLE, collect.LOG_PATH.read_text(encoding="utf-8"))

    def test_log_survives_stream_that_cannot_reconfigure(self):
        console = GbkConsole()
        sys.stdout = console
        collect._force_utf8_stdio()  # 无 reconfigure 时安静跳过
        collect.log(YEN_TITLE)  # 走 ASCII 兜底，不抛错

        self.assertTrue(console.data)
        self.assertIn(b"?", bytes(console.data))
        self.assertIn(YEN_TITLE, collect.LOG_PATH.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()