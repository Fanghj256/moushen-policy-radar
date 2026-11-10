# 脚本（v0.1 已跑通）

当前只有一个入口：`fetch.py`。它已经能把 21 个源跑成 `policy_ledger.csv` + `政策台账.md` + 日报。
下一步再拆 `ai_tag.py`、`build_report.py`、`publish_feishu.py`。

## 计划

| 脚本 | 作用 | 来源 |
|---|---|---|
| `fetch.py` | 采集、初筛、去重 | 复用原 repo，改 sources schema |
| `fetch_content.py` | 正文、日期、文号、PDF | 复用原 repo，加政府站 adapter |
| `build_ledger.py` | 写入三张 CSV | 新写 |
| `ai_tag.py` | 结构化标签（层级/业务线/匹配/动作） | 改原 `ai_process.py` |
| `build_report.py` | 日报、周报、台账 | 改原 `build_report.py` |
| `publish_feishu.py` | 飞书文档 / Base | 复用原 repo，改 token |
| `run_pipeline.py` | daily / weekly | 复用原 repo |
| `source_health.py` | 信源健康检查 | 新写 |

## 原则

- **先跑通 1 个源，再扩到 17 个。** 每加一个源，先手工验证列表页、详情页、日期、文号。
- **每个源一个 adapter。** 政府站优先找 JSON 接口，其次 HTML，最后人工；抓不到就标“人工”，不硬刚。
- **所有 AI 输出必须带 `source_url`、`evidence`、`confidence`。** 没有原文依据的字段留空。
- **不把 API key、cookie、内部数据写进 repo。** `config.local.yaml` 已在 `.gitignore`。
- **AI 只做初判，人工签发。** 不自动对外发布。

## 依赖

- Python 3.12
- `requests`、`beautifulsoup4`、`lxml`、`pyyaml`、`feedparser`、`pypdf`
- 可选：`playwright`（JS 站）、`python-docx`（Word 附件）

## 开发顺序

1. 用 `上海市经信委` 一个源跑通：列表 → 详情 → CSV → Markdown。
2. 加 `上海市科委`、`徐汇区`、`杨浦区`。
3. 加媒体/同行（先人工）。
4. 加 AI 标签。
5. 加日报/周报。
6. 加飞书同步（可选）。
