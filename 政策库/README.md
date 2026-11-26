# 政策库

> 本目录是政府事务的本地政策资产库。原文、新闻、解读、数据、报告都在这里；
> 工作台只读 `00_索引/index.json`，不直接遍历文件夹。

## 目录

- `00_索引/`：`index.json`（工作台读）、`annotations.json`（摘要/判断/状态）、`changes.csv`（增量）、`sources.yaml`（信源）
- `00_采集/`：定时采集（`collect.py`、`schedule.yaml`、`state.json`、`logs/`）
- `01_国家宏观/`：国家宏观原文、解读
- `02_部委产业/`：部委产业政策、申报
- `03_上海市/`：上海市政策、申报
- `04_区级园区/`：区级/园区政策、申报
- `05_研究支持/`：行业、竞品、数据
- `06_报告输出/`：日报、周报、月报、季报、专题、向上简报
- `99_归档/`：旧版、失效、备份

## 规则

- 一份文档一个文件夹：`content.md`（正文）、`meta.json`（元数据）、`original.html`/`original.pdf`（原件）。
- 文件名：`YYYY-MM-DD_发文机关_标题`；稳定引用用 `doc_id`。
- 原文不改；工作台的摘要/判断写 `annotations.json` 和 `00_索引/_工作台/<doc_id>.md`。
- 索引由 `00_采集/collect.py` 定时抓取更新；首次导入用 `00_工具/import_existing.py`；不要手改 `index.json`。
- 定时采集见 `00_采集/README.md`；Windows 计划任务 `MoushenPolicyCollector` 每天 21:00 跑一遍全部源。
- 每天 09:00 由 OpenChamber 定时任务生成“昨天”的日报；Agent 自动写判断，脚本生成两个文件并自动提交 Git。详见 `06_报告输出/日报/README.md`。

## 摘要规则

- 摘要由 `00_工具/summary.py` 从正文生成：先去掉重复的标题和主送机关，按完整句子累积到 240 字左右，遇到落款、日期、“（此件公开）”就收尾。
- 不再用“正文前 220 字”硬截断；旧数据可用 `python 00_工具/backfill_summaries.py --write` 回填。
- 工作台里手工改过的摘要存在 `annotations.json`，回填脚本不会覆盖。

## 公众号渠道（实验）

- 白名单：`00_采集/wechat_accounts.json`，只收列出的号；其余公众号一律忽略。
- 增量：`python 00_采集/wechat_mp.py --limit 50`，读本机微信 `biz_message` 库，已挂到 `run_daily.cmd`（每天 21:00）。
- 依赖本机自编译的 `wx.exe`（0.6.3 + PR #13 的 XOR 补丁），放在 `%USERPROFILE%\.local\bin\wx.exe`；微信升级后需重新取密钥 `wx init --force`（管理员）。
- 历史补录：`python 00_采集/wx_history_backfill.py --link <该号任意文章> --level 区级`，调用 `wechat-mp-download-mcp`；微信 4.2.1.11 上 `capture_session` 会报 `missing_cookie`，见 https://github.com/Facetomyself/wechat-mp-download-mcp/issues/1 ，暂以逐篇投喂替代。

## 单篇投喂与公众号

```powershell
cd D:\moushen\政府事务\2026-11-政策监测工作台\政策库\00_采集
python feed.py "<文章链接>" --level 区级 --dry-run   # 先看解析结果
python feed.py "<文章链接>" --level 区级             # 正式入库
```

- 公众号走 A 路线（投喂）：`sources.yaml` 里 `公众号·徐汇新型工业化办（投喂）` 仅作登记，`enabled: false`，不参与调度。
- B 路线：自建 wechat2rss 后启用 `公众号·RSS桥`，把 `list_url` 换成实际 feed。
- 批量采集与投喂共用同一套 `build_doc / write_doc / save_index`，索引和变更记录不会分叉。

## 本地文件服务

双击 `启动政策库服务.cmd`，或在仓库根目录运行：

```powershell
node 政策库/00_工具/serve-library.mjs
```

服务地址：`http://127.0.0.1:17865/`。工作台里的“本地原件”会跳到这个地址。
