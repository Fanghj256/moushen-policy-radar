# 每日政策看点

> 面向带教；覆盖政策、产业、技术，不承诺每天有政策，无政策日以产业动态为主；飞书 + 微信三版；每天 09:00 自动生成“昨天”的日报，全流程自动化。

## 日期口径（2026-12-01 起）

- **数据日期**（脚本 `--date`，产物文件名里的 `YYYY-MM-DD`）：数据筛选、去重、统计、`notes/<数据日期>.json`、产物文件名都用它；只写昨天，永远是事实日期。
- **可见日期** = 数据日期 + 1 天：报告标题、微信文本首行、笔记标题、长图标题、飞书版标题、RPT 索引的 `title`/`publish_date` 都用它，读者看到的是“今天是哪天的日报”。例：数据日 11-30 的日报，标题写 `2026-12-01`；数据日 12-31，标题写 `2027-01-01`。
- **条目日期**：每条里的发布日期（`publish_date`）、截止日、入库日都按事实写，不跟着后移。
- **周末合并版例外**：标题保持数据区间短标题（`每日政策看点（11.27-28）`），不再后移一天；`doc_id`、文件名、`notes` 仍是 `RPT-<数据日期>`、`<数据日期>.md`。
- 报告开头固定一行 `> 数据日期：2026-11-30；本期为 2026-12-01 日报。`，统计小节标题是 `## 本期数据（数据日期 2026-11-30）`。

## 版式（2026-12-01 起，严格按带教要求）

- 主标题 **`# 每日政策看点 · 可见日期`**，下面接政策/申报条目；当天没有就写“今日无新增申报/政策窗口。”
- 第二个同级大标题 **`# 每日行业热点 · 可见日期`**，下面接国内行业新闻；当天没有就写“今日无新增行业热点。”
- 第三个同级大标题 **`# 每日国外动态 · 可见日期`**，下面接 `region: 国外` 的条目；当天没有就写“今日无新增国外动态。”每条 = 中文标题 + 来源/日期 + 2 句摘要 + 原文链接，同事件的其余来源列在“另见”。
- 三个标题同级、同样加粗；微信文本用 `【每日政策看点 · MM-DD】` / `【每日行业热点 · MM-DD】` / `【每日国外动态 · MM-DD】`（MM-DD 是可见日期），长图用同样三个大标题。
- 飞书、笔记、微信文本、长图四个版本必须同结构，不能只改其中一个。

## 五个产物

- `YYYY-MM-DD.md`：本地完整版，含 `doc_id` 与数据口径附录，供内部追溯。
- `YYYY-MM-DD_飞书.md`：飞书导入版，去掉本地路径与 `doc_id`，保留原文外部链接，可直接粘贴或导入飞书文档。
- `YYYY-MM-DD_微信.txt`：微信笔记正文，纯文本单条消息，不要文件；按“每日政策看点 / 每日行业热点 / 每日国外动态”三个大标题分三段：第一段列申报/政策（没有就写“今日无新增申报/政策窗口。”），第二段列国内行业新闻（没有就写“今日无新增行业热点。”），第三段列国外动态（没有就写“今日无新增国外动态。”）。每条 = `[类型]` 标题 + 来源/日期 + 2 句内容摘要 + 原文链接。微信版按“新闻摘要”写，不显示 A/B 等级，不写“为什么/动作”，不写“另见”，不加统计头或文末说明；`redistribute: internal` 的源（RoboHot）不进微信。标题按 `title_zh > wx_title > 原文标题` 取，摘要优先取 notes 里的 `wx_summary`，没有则回退到原文摘要。
- `YYYY-MM-DD_微信长图_扫码.png`：微信长图，1080 宽，每条带原文二维码；图片里的链接不能直接点，长按二维码识别。每天生成，默认不进 Git（见根目录 `.gitignore`）。发送前先自检：不得出现相邻重复行/整行重复（2026-11-26 修过标点换行重复的 bug）。
- `YYYY-MM-DD_笔记.md`：飞书笔记版，标题层级和原文链接可点，上传为飞书文档。

## 选题标准（相关性过滤）

2026-11-27 起，日报按“眸深相关性”硬过滤，宁缺毋滥；入选条数不设上限（2026-12-01 起取消原来的 5 条上限），有相关就写，没有就少写，不为凑数硬加，也不为保持 5 条替换或删减已入选内容：

- **核心词（直接入选）**：具身智能、人形机器人、机器人、灵巧手、机械臂、世界模型、VLA、机器人本体、具身数据、仿真训练、双足/四足/腿式/轮足、灵巧操作等；标题命中权重高于摘要。英文核心词同样直接入选：humanoid、robot/robotics、embodied、world model、manipulation、dexterous、teleoperation、sim-to-real、exoskeleton、quadruped、biped、actuator、robot learning（大小写不敏感）。国外条目额外把**机器人专业公司名**当核心信号（宇树、智元、优必选、逐际动力、优艾智合…… / Unitree、AgiBot、Figure、LimX……），解决“标题只写公司名、不写机器人”的漏判；三星、LG、英伟达、现代、小米、华为这类泛科技公司不算。
- **关联词（需搭配政策/申报语境）**：人工智能、大模型、智能体、端侧、算力、芯片、智能制造、数据要素、专精特新、高新技术企业等。
- **媒体新闻**（第一财经·科技、量子位，以及 `region: 国外` 的 RoboHot / Robrief / The Robot Daily / Physical AI Wire 等）只有核心词才入选，纯 AI/算力/芯片新闻不进日报。
- **排除词**：水利、水网、林业、草原、游戏、原画、3D 建模、卫星、航天、太空、会计、金融等；英文对应 game/gaming/esports、movie/film、satellite/spacecraft 等；无核心词时命中即剔除。
- 政策类信源先按 `00_索引/sources.yaml` 的“眸深关注词”收口（不再按栏目全量入库），日报层再做一次硬过滤，双保险；聚合源只保留徐汇/杨浦/漕河泾的区级政策，其他区县不收。

实现在 `00_工具/daily_brief.py` 的 `CORE_TERMS / ADJACENT_TERMS / NEGATIVE_TERMS / relevance()`。日报“本期数据（数据日期 …）”会显示“与眸深相关 N 条（过滤 M 条）”，本地版附录列出被剔除条目的原因；`00_索引/sources.yaml` 里第一财经·科技的标题关键词也已同步收紧。

## 国外动态（2026-12-01 第二版）

8 个源打 `region: 国外`（`signal=舆情`、`level=研究`），采集时 region 写进 `index.json`，日报单独出“每日国外动态”，不再混进“每日行业热点”：

| 源 | 接入方式 | 条数/天 | 角色与说明 |
|---|---|---|---|
| Robrief·中文 | `rss` https://robrief.com/zh/rss.xml | 5–13 | 主源。唯一自带官方简体中文的国际源，逐篇标 Sources verified；每天 22:00（北京）批量发布 |
| The Robot Daily | `html` https://therobotdaily.com/ | 6–15 | 主源。无 RSS；首页 SSR 列表，`.d-body` + `.d-meta > span:nth-of-type(3)`，实测零改代码可跑 |
| RoboHot·精选 | `rss` https://robohot.news/feed.xml | 5–13 | 主源。中文标题+中文摘要现成，站内已合并同事件；**只进内部版本**（见下） |
| Physical AI Wire | `rss` https://physicalaiwire.com/feed.xml | 0–4 | 补充。每篇有 Why it matters + 逐条 Sources & evidence，证据链最硬 |
| Physical AI 前沿雷达 | `json` https://noteflowai.github.io/physical-ai-radar/radar/latest.json | 3–8 | 补充。`items_path: picked`；O/R/M 证据分级 + `numbers[]` 可检验数字 |
| IEEE Spectrum·Robotics | `rss` | 1–3 | 兜底（第一批保留） |
| Robohub | `rss` | 1–3 | 兜底（第一批保留） |
| TechNode | `rss` | 1–2 | 兜底，只收命中英文核心词的条目 |

- **TechCrunch·Robotics 已 disabled**：标签页太旧（2026-12-01 最新一条 2026-10-16），条目长期落进“补录”。
- **Humanoids Daily 暂 disabled**：`feed.xml` 不是合法 XML，撇号还双重编码；等站点修好。
- **RoboHot 的使用规则**：个人/公益/组织内部使用免费；对外商业、客户交付、公开镜像、批量公开再分发需书面授权。所以 `redistribute: internal`，只进完整版/飞书/笔记，微信文本与长图不出现它。
- **不接**：The Robot Report / Robotics Business Review（Cloudflare 403）、Physical AI News（全文转载 + 62% 无人机）、The Humanoid Report .com（空站）/ .report（只作查重校验）、The Humanoid Hub / RoboPulse（停更）、RSSHub（AGPL + 无路由 + Node ^26）、乔木 RSS（机器人题材 0 个）。详见 `00_采集/pending_sources.md`。
- **采集过滤**：中文源 `filter_mode: none`（中文标题常用公司名做主词，标题硬过滤会误杀“优艾智合通过港交所聆讯”这类）；英文源 `filter_mode: any` + 英文核心词。日期解析已支持 RFC822 与 `Nov 30, 2026`。
- **同事件合并**：轻量版，不引入 embedding/LLM。规范化标题相似度 + 英文词 Jaccard + 中英文实体/动作对齐（宇树=Unitree、出口许可=export license）；阈值 0.70（参考 NewsGator 的灰区下限）。主条按“权威度 > 更早发布 > 分数”选，其余列“另见”。
- **写作规则**：见 `00_工具/daily_task.md` 的“国外动态写作指引（5 步）”（预筛 / 评分 / 写作 / 归组 / 摘要增强）。
- **再分发**：只存标题 + 原文链接 + 我们自己写的 2 句中文摘要，不落全文、不整段转载；前沿雷达内容 CC BY 4.0，保留 publisher 与回链。
- **首次出现**：2026-12-01 21:00 开始采集，数据日期 `2026-12-01` 的日报（2026-12-02 早上发布）为首期。

## 目录

- `notes/YYYY-MM-DD.json`：Agent 写入的判断与筛选规则：
  - `why`：为什么跟眸深有关
  - `next`：下一步动作
  - `title_zh`：中文译名，各版标题优先用它（英文源必填）
  - `wx_title` / `wx_summary`：微信新闻摘要版标题与 2 句摘要（国外中文源至少写 `wx_summary`）
  - `promote`：提权整数
  - `drop`：true 表示从重点中剔除（仍可保留在截止雷达）；同事件被合并的副条也置 true
- 报告同时以 `subtype=日报` 写入 `00_索引/index.json`，工作台“报告 → 日报”可见。

## 生成命令

```powershell
python 政策库/00_工具/daily_brief.py                 # 默认昨天
python 政策库/00_工具/daily_brief.py --date 2026-11-18
python 政策库/00_工具/daily_brief.py --date 2026-11-18 --commit   # 只提交日报产物，推当前分支
python 政策库/00_工具/daily_brief.py --date 2026-11-28 --label 11.27-28   # 周末合并版（区间标题）
```

## 定时任务

OpenChamber 定时任务：`每日政策看点（昨天）`，每天 09:00（Asia/Shanghai），模型 `magpie/qoder/dfmodel`。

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

- 只写昨天，不写今天；提前补跑也要 `--date` 指定日期（数据日期）。
- 标题、微信首行、笔记、长图、飞书版、RPT 索引写“数据日期 + 1 天”，不要手改成数据日期。
- 原文链接用外部 URL；飞书文件不放本地路径。
- 判断为 Agent 初稿，带教应结合原文参考。

