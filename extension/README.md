# 工作台 · 空壳 UI（OpenChamber 扩展）

> 目的：先验证**形式**，不接内容。
> 右侧 rail 按钮、Tab、树/编辑器、搜索、对话框版、全屏版、把内容发进会话、Agent 读写工作台。

## 它现在有什么

- **主入口**：OpenChamber 右侧 rail 上的「工作台」图标按钮。
- **对话框版**：聊天输入框的 `+` 菜单 → 「工作台」。
- **全屏版**：Extension pages 菜单 → 「工作台」。
- **UI**：今日 / 政策库 / 设置三个 Tab；左侧树 + 右侧编辑器；搜索；保存；刷新。
- **联动**：
  - 「放入对话」：把当前内容放进输入框，不自动发送。
  - 「发送」：把当前内容发进当前会话。
  - 「让 Agent 分析」：带一句分析指令发进当前会话。
  - Agent 工具：`workbench_list` / `workbench_read` / `workbench_write`。
- **数据**：`data/notes.json`，先放 6 条假数据。

## 安装

1. 先构建（只需要一次）：

   ```powershell
   cd "D:\moushen\政府事务\2026-11-政策监测工作台\extension"
   npm install
   npm run build
   ```

2. 打开 OpenChamber → **Settings → Extensions**。
3. 粘贴这个文件夹的绝对路径：

   ```text
   D:\moushen\政府事务\2026-11-政策监测工作台\extension
   ```

4. 点 **Add**，在权限弹窗里允许：
   - **Read and write files in the open project**（`files`）
   - **Write into / send to the chat**（`prompt`）
   - **Add a plugin to OpenCode**（Agent 工具）
5. 点右侧 rail 的「工作台」图标。

> 从**本地文件夹**安装时，OpenChamber 直接运行这个文件夹，面板和 Agent 插件读写同一份 `data/notes.json`。
> 如果从 Git/zip 安装，OpenChamber 会复制一份到 `~/.config/openChamber/extensions/`，面板的项目路径和插件的复制路径会分开；空壳阶段请用本地文件夹安装。

## Agent 工具

装好并在权限弹窗允许 `Add a plugin to OpenCode` 后，Agent 可以调用：

```text
workbench_list
workbench_read  { "id": "n1" }  或  { "title": "工作台空壳说明" }
workbench_write { "title": "新笔记", "content": "..." }
```

写完后，点面板右上角「刷新」就能看到 Agent 写的内容；面板「保存」后，Agent 下次 `workbench_read` 也能读到。

## 现在**不**包含

- 不接 `policy_ledger.csv`、不跑 Python、不做真实政策内容。
- 不做录音/转写。
- 不做精确的“聊天头部 tab”；OpenChamber 扩展没有这个 API，用 rail 按钮 + 对话框 + 全屏页替代。
- 不做 service；刷新按钮只重新读取 `data/notes.json`。

## 构建

```powershell
npm install
npm run build
```

`panel/main.js` 是构建产物（IIFE），`src/panel/main.js` 是源码；改完源码重跑 `npm run build`。

## 版本

- OpenChamber `>= 2.3.3`
- `@openchamber/sdk` `2.7.x`

## 已知限制

- 面板在沙箱 iframe 里，不能直接读磁盘；它通过 `host.readFile/writeFile` 读写当前项目内的文件。
- 如果当前项目不是 `D:\moushen`，面板会进入预览模式（显示假数据），因为数据路径是相对项目根目录的。
- 空壳阶段没有 service，所以不能执行 Python；这是下一步。
