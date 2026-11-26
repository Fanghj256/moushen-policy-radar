# 工作台 · 政策库（OpenChamber 扩展）

> 内容优先的政府事务工作台：今日 / 政策库 / 申报 / 报告 / 设置。
> 政策数据在 `政策库/`，工作台只读索引；资质数据在 `extension/data/qualifications.json`，工作台同样只读。

## 界面

- **今日**：近 14 天新增、待研判、本周截止三个数字；3 条今日重点横排；下面是信息流。
- **政策库**：横向两层筛选（层级 × 类型），支持状态、时间、关键词；全宽列表，点开是阅读页。
- **申报**：只读资质台账，分「已有资质 / 待申报资质」两块；级别 chip + 状态下拉 + 关键词；点名称进详情。
  - 条件只写原文阈值与依据，JSON 里没有现值/差距/建议字段；状态永远带文字，颜色只做二次编码。
  - 页面标题下是 Xmind 入口（打开 / 复制路径 / 让 Agent 更新）；预览模式全部置灰并 toast。
  - 窄屏（<760px）卡片化，状态进 meta 行；`aria-hidden` 的视觉列头不进读屏。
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

## 资质台账（申报 Tab）

```
extension/data/
  qualifications.json            # schema: qualification-registry/v1，唯一真源（17 项）
  qualifications.bak.json        # qualification_write 每次写入前自动备份
  qualifications.changelog.jsonl # {ts, tool, action, id, changed, revision}
政府事务/2026-11-政策监测工作台/out/
  qualification-map.xmind        # 资质路线图（外部交付物，不进 extension）
```

- 三方真源：条件与依据以 `项目申报/申报工作台账/02-资质路线图.md` 第五/八节为准；状态/窗口以飞书 `tblJ5VPU4TTFZapE` 为准；JSON 是派生快照。面板与 Agent 只写 JSON，不回写 md / 飞书。
- `bucket` 是显式字段（`held` / `target`），不从 status 推导；`科技型中小企业入库` 平台显示「是」但在官方名单核实前列 `target` + `待核实`。
- 条件只存「原文阈值 + 依据 source_id」；禁用词（缺 / 差距 / 不足 / 建议 / 应补 / 待补 / 短板 / 未达标 / 需补 / 补足 / 争取 / 尽快 / 下一步）由 `qualification_write` 直接拒绝。schema 没有 current_value / gap / action / owner，面板不可能渲染「差距」。
- `revision` 单调自增；`expected_revision` 做乐观并发；写入前备份、写后重读校验、失败回滚。
- Xmind 入口只显示事实：`生成 11-17 · 基于 r14 · 当前 r14`；不写「地图已过期」这类建议。CLI 不能导 PNG，面板不承诺内嵌预览。

## 安装

```powershell
cd "D:\moushen\政府事务\2026-11-政策监测工作台\extension"
npm install
npm run build
```

OpenChamber → Settings → Extensions → 粘贴这个文件夹的绝对路径 → Add；允许：
- Read and write files in the open project
- Write into / send to the chat
- Create and manage sessions（`sessions`，新对话里自动建会话需要）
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
- `qualification_list` / `qualification_read` / `qualification_write`：资质台账的读 / 查 / 写。
  - `list`：按 `bucket`（held/target/all）、`level`、`status`、`query`、`limit` 过滤，返回精简行（不把 17 条全文塞进上下文）。
  - `read`：按 `id` 或 `name`（先精确后包含）返回整条记录 + `revision`。
  - `write`：入参 `item`（完整记录或仅改动的字段）+ 可选 `expected_revision` + `dry_run`；返回 `{ok, action, id, revision, changed, warnings}` 或文本错误。
  - 写入策略校验：条件为空/缺 source_id/无依据 ⇒ `待核实`；held 必须有效期；路径防护；禁用词；窗口先后。

> **命名空间说明**：当前宿主按工具的裸名注册（`editor.add({name})` → `workbench_list`、`library_read`、`qualification_list`…），`editor.namespace()` 不改变工具名前缀。因此资质工具直接在现有 `workbench` 命名空间里用 `qualification_*` 全名，而不是第二个命名空间下叫 `list/read/write`（那会与现有工具撞名）。

## 校验与测试

```powershell
npm run check          # node --check（panel/main.js + plugin + check 脚本）
npm run check:qual     # qualifications.json schema + 策略校验
npm run test:qual      # 三个资质工具的注册/读取/禁用词/并发/回滚测试（自动还原数据）
node scripts/test-plugin.mjs   # 原有插件笔记工具回归
```

## 设计与限制

- 内容优先、横向导航、简洁高效不扎眼；正文 13.5px / 1.7 行高；列表行高 44–50px。
- 原文只读，编辑的是摘要/判断；不会覆盖采集原件。
- 本地服务需要保持运行；如果换成扩展 service 自动启动，后续再加。
- 索引是 JSON，适合当前几百条；上千条前迁移 SQLite。
- 改完 `panel/style.css` 或 `src/panel/main.js` 后要 `npm run build`；`index.html` 带 `?v=20261126a` 破缓存。静态预览会先读项目根的实时 `政策库/00_索引/index.json`，再回退到页面相对路径，避免打包快照过期。

## 资质关系图与单项目条件图

- **关系图**：申报页顶部「关系图」→ 面板内直接渲染 6 条线、17 项资质、全部条件（HTML + CSS 连接线，非图片），不依赖 Xmind。
- **条件图**：资质详情页底部「条件图」→ 只渲染当前这一项及其条件，不再落到总图。
- **独立 HTML**：`npm run build:map` 从 `data/qualifications.json` 生成 `out/qualification-map.html`，可直接双击打开或打印；地址后加 `#Q-HITECH` 只显示该项。
- **Xmind**：`npm run build:xmind` 从 JSON 确定性重建 `out/qualification-map.xmind`（6 条线、17 项、全部条件、https 依据挂 href），复用既有模板的主题与版式，写入后自动 `xmind validate`。
- 面板的「让 Agent 更新」提示词指向 `npm run build:xmind`，避免手写地图与数据漂移。

`qualifications.bak.json` 与 `qualifications.changelog.jsonl` 是 `qualification_write` 的运行时产物，已在仓库根 `.gitignore` 中忽略；测试脚本会用临时内容并在 `finally` 还原，不污染真实审计日志。
