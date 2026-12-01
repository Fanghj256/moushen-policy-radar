# -*- coding: utf-8 -*-
"""测试引导：把 00_工具 / 00_采集 放进 sys.path，测试可直接 import 脚本模块。"""
from __future__ import annotations

import sys
from pathlib import Path

LIB = Path(__file__).resolve().parents[1]
TOOLS = LIB / "00_工具"
COLLECT_DIR = LIB / "00_采集"

for _path in (TOOLS, COLLECT_DIR):
    if str(_path) not in sys.path:
        sys.path.insert(0, str(_path))