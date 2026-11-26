# 每日政策看点

> 面向带教；飞书 + 微信三版；每天 09:00 自动生成“昨天”的日报，全流程自动化。

## 五个产物

- `YYYY-MM-DD.md`：本地完整版，含 `doc_id` 与数据口径附录，供内部追溯。
- `YYYY-MM-DD_飞书.md`：飞书导入版，去掉本地路径与 `doc_id`，保留原文外部链接，可直接粘贴或导入飞书文档。
- `YYYY-MM-DD_微信.txt`：微信笔记正文，纯文本单条消息，不要文件；只保留 Top 5，每条 = `[类型]` 标题 + 来源/日期 + 2 句内容摘要 + 原文链接。微信版按“新闻摘要”写，不显示 A/B 等级，不写“为什么/动作”，去掉“今日数据/增量变化/明日关注”和文末说明。优先取 notes 里的 `wx_title`/`wx_summary`，没有则回退到标题和原文摘要。
- `YYYY-MM-DD_微信长图_扫码.png`：微信长图，1080 宽，每条带原文二维码；图片里的链接不能直接点，长按二维码识别。每天生成，默认不进 Git（见根目录 `.gitignore`）。发送前先自检：不得出现相邻重复行/整行重复（2026-11-26 修过标点换行重复的 bug）。
- `YYYY-MM-DD_笔记.md`：飞书笔记版，标题层级和原文链接可点，上传为飞书文档。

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

OpenChamber 定时任务：`每日政策看点（昨天）`，每天 09:00（Asia/Shanghai），模型 `magpie/workbuddy/deepseek-v4.1-flash`。

任务采用“父会话调度 + 每天新建 ownWork 子会话”：父会话“每日政策看点”只负责派发，子会话执行 `00_工具/daily_task.md`，嵌套在父会话下面，父会话只保留摘要，避免上下文臃肿。旧的每日会话无法合并，只能在 OpenChamber 里归档。

流程：脚本先生成候选 → Agent 写 `notes` 判断 → 脚本重跑并 `--commit --push` → 飞书上传三版 → 只回复极简摘要。

## 飞书推送（三版都发飞书）

`daily_brief.py --push` 调用 `push_feishu.ps1`，把当天文件都发到飞书：

- `_飞书.md` 上传为 Drive 文档；
- `_笔记.md` 上传为 Drive 文档；
- `_微信长图_扫码.png` 以图片消息发送；
- `_微信.txt` 以文件消息发送；
- 再发一条文本，带完整版和笔记版链接。

`wechat_send.py` 保留为备用（直接发文件传输助手），日报默认不调用。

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

