# 工作台 · 政策库（OpenChamber 扩展）

> 内容优先的政府事务工作台：今日 / 政策库 / 报告 / 设置。
> 数据在 `政策库/`，工作台只读索引，不直接遍历文件夹。

## 界面

- **今日**：近 14 天新增、待研判、本周截止三个数字；3 条今日重点横排；下面是信息流。
- **政策库**：横向两层筛选（层级 × 类型），支持状态、时间、关键词；全宽列表，点开是阅读页。
- **报告**：周报、月报、专题、向上简报；文件放在 `政策库/06_报告输出`，也进索引。
- **设置**：库路径、索引、本地原件服务、采集与索引、快捷键、开发者。
- **阅读页**：默认 Markdown 预览；标题下面是层级/类型/日期/文号/状态；摘要/判断可编辑，原文只读。
- **底部动作**：编辑 / 保存 / 让 Agent 分析 / 放入对话 / 发送，一行五个，不再收进“更多”。
- **没有左树**：不再用竖向分类占空间；层级、类型、状态都在顶部横向筛选。

## 数据

```
政策库/
  00_索引/
    index.json          # 工作台和 Agent 读的索引
    annotations.json    # 摘要 / 判断 / 状态
    changes.csv         # 新增 / 修订 / 废止
    sources.yaml        # 信源配置
    _工作台/<doc_id>.md # 人类可读的编辑副本
  01_国家宏观/          原文/ 解读/
  02_部委产业/          原文/ 申报/
  03_上海市/            原文/ 申报/
  04_区级园区/          原文/ 申报/
  05_研究支持/          行业/ 竞品/ 数据/
  06_报告输出/          周报/ 月报/ 专题/ 向上简报/
```

- 一份文档一个文件夹：`content.md`、`meta.json`、`original.html`/`original.pdf`。
- 原文不改；工作台的编辑写入 `annotations.json` 和 `_工作台/<doc_id>.md`。
- 索引由 `政策库/00_工具/import_existing.py` 或后续采集脚本生成；不要手改 `index.json`。
- 索引先用 JSON；到 800 条会提醒，1000 条前迁 SQLite FTS5。

## 安装

```powershell
cd "D:\moushen\政府事务\2026-11-政策监测工作台\extension"
npm install
npm run build
```

OpenChamber → Settings → Extensions → 粘贴这个文件夹的绝对路径 → Add；允许：
- Read and write files in the open project
- Write into / send to the chat
- Add a plugin to OpenCode

## 本地原件服务（B2）

SDK 的 `openUrl` 只保证 http(s)，不能直接打开本地 `file://` PDF/HTML。所以加了一个本地静态服务：

```powershell
# 在政策库根目录双击
启动政策库服务.cmd

# 或手动
node 政策库/00_工具/serve-library.mjs
```

服务地址：`http://127.0.0.1:17865/`。阅读页的“本地原件”会打开这个地址；服务没启动时，改用“原文网页”。

## Agent 工具

- `workbench_list` / `workbench_read` / `workbench_write`：旧的工作台笔记。
- `library_search` / `library_read`：查政策库索引、读全文，按层级/类型/关键词过滤。

## 设计与限制

- 内容优先、横向导航、简洁高效不扎眼；正文 13.5px / 1.7 行高；列表行高 44–50px。
- 原文只读，编辑的是摘要/判断；不会覆盖采集原件。
- 本地服务需要保持运行；如果换成扩展 service 自动启动，后续再加。
- 索引是 JSON，适合当前几百条；上千条前迁移 SQLite。
- 改完 `panel/style.css` 或 `src/panel/main.js` 后要 `npm run build`；`index.html` 带 `?v=20261116c` 破缓存。

