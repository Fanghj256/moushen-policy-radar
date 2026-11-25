# 每日政策看点

> 面向带教；飞书优先；每天 09:00 自动生成“昨天”的日报，全流程自动化。

## 三个产物

- `YYYY-MM-DD.md`：本地完整版，含 `doc_id` 与数据口径附录，供内部追溯。
- `YYYY-MM-DD_飞书.md`：飞书导入版，去掉本地路径与 `doc_id`，保留原文外部链接，可直接粘贴或导入飞书文档。
- `YYYY-MM-DD_微信.txt`：微信转发版，纯文本单条消息，不要文件；只保留 Top 5，每条 = `[类型]` 标题 + 来源/日期 + 2 句内容摘要 + 原文链接。微信版按“新闻摘要”写，不显示 A/B 等级，不写“为什么/动作”，去掉“今日数据/增量变化/明日关注”和文末说明。优先取 notes 里的 `wx_title`/`wx_summary`，没有则回退到标题和原文摘要。

## 目录

- `notes/YYYY-MM-DD.json`：Agent 写入的判断与筛选规则：
  - `why`：为什么跟眸深有关
  - `next`：下一步动作
  - `promote`：提权整数
  - `drop`：true 表示从重点中剔除（仍可保留在截止雷达）
- 报告同时以 `subtype=日报` 写入 `00_索引/index.json`，工作台“报告 → 日报”可见。

## 生成命令

```powershell
python 政策库/00_工具/daily_brief.py                 # 默认昨天
python 政策库/00_工具/daily_brief.py --date 2026-11-18
python 政策库/00_工具/daily_brief.py --date 2026-11-18 --commit   # 生成后 git add/commit/push
```

## 定时任务

OpenChamber 定时任务：`每日政策看点（昨天）`，每天 09:00（Asia/Shanghai），模型 `opencode-go/hy4-flash-free`。

流程：脚本先生成候选 → Agent 写 `notes` 判断 → 脚本重跑并 `--commit --push` → 只回复极简摘要。

## 飞书推送

用已登录的 `lark-cli`（用户身份付浩杰）：

- `政策库/00_工具/push_feishu.ps1 -Date YYYY-MM-DD`
- 把 `YYYY-MM-DD_飞书.md` 上传为 Drive 原生 Markdown 文件
- 以**机器人身份**发消息给当前用户自己（用户身份缺 `im:message.send_as_user` 权限）

`daily_brief.py --push` 会自动调用该脚本。飞书文件链接会在消息里给出。

## 规则

- 只写昨天，不写今天；提前补跑也要 `--date` 指定日期。
- 原文链接用外部 URL；飞书文件不放本地路径。
- 判断为 Agent 初稿，带教应结合原文参考。

