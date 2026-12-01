# 待接信源

> 原则：选择器/API 没实测就不猜；先列在这里，验证后再加入 `sources.yaml` 和 `schedule.yaml`。

## 国家层面

| 源 | 状态 | 说明 |
|---|---|---|
| 国家知识产权局 | 待接 | 列表在 script 内嵌 XML，部分政策只有 PDF |
| 财政部 | 待核 | 政策发布/财政新闻栏目需实测 |
| 人社部 | 待核 | 人才/职称栏目需实测 |
| 中国政府网·政策文件库 | 待核 | 旧配置里 disabled，接口需重新验证 |

## 上海市 / 区级

| 源 | 状态 | 说明 |
|---|---|---|
| 上海市发改委 | 待核 | 产业/投资/规划栏目需实测 |
| 上海市财政局 | 待核 | JSONP，旧配置 disabled；total 疑似上限 10000 |
| 上海市委网信办 | 手工 | 旧配置 manual |
| 上海市人工智能行业协会 | 手工 | 旧配置 manual |
| 漕河泾开发区 | 半自动 | 旧配置 semi |
| 中国机器人产业联盟 | 半自动 | 旧配置 semi |
| 国地中心 | 手工 | 旧配置 manual |

## 媒体 / 同行

| 源 | 状态 | 说明 |
|---|---|---|
| 高工机器人 | dead | 旧配置标记 dead |
| 36氪 | 手工 | 旧配置 manual |
| 傅利叶 | 手工 | 旧配置 manual |
| 优必选 | 待接 | 旧配置 disabled |
| 机器人大讲堂 | 待接 | 旧配置 disabled |
| 雷峰网 | 待接 | RSS，旧配置 disabled |

## 国外信源（2026-12-01 第二版）

已接 8 个（`region: 国外`，日报单独出“每日国外动态”）：

| 源 | 接入方式 | 频率 | 说明 |
|---|---|---|---|
| RoboHot·精选 | `rss` `/feed.xml` | 5–13 条/天 | 中文标题+中文摘要现成，站内已做同事件多源合并。**条款：组织内部使用免费；对外商业/客户交付/公开镜像/批量再分发需书面授权** → `redistribute: internal`，只进完整版/飞书/笔记 |
| Robrief·中文 | `rss` `/zh/rss.xml` | 5–13 条/天 | 唯一自带官方简体中文的国际源，逐篇标 Sources verified；每天 22:00（北京）批量发布 |
| The Robot Daily | `html` 首页 | 6–15 条/天 | 无 RSS；`.d-body` + `.d-meta > span:nth-of-type(3)` 实测可跑，不需要改代码 |
| Physical AI Wire | `rss` `/feed.xml` | 0–4 条/天 | 每篇有 Why it matters + 逐条 Sources & evidence，证据链最硬；抓取约 11s |
| Physical AI 前沿雷达 | `json` `radar/latest.json` | 3–8 条/天 | 证据分级 O/R/M、numbers[] 可检验数字；代码 MIT、内容 CC BY 4.0（署名+回链） |
| IEEE Spectrum·Robotics | `rss` | 1–3 条/天 | 技术深度 + Video Friday，兜底 |
| Robohub | `rss` | 1–3 条/天 | 研究/访谈/IROS，响应约 25s，超时要放宽 |
| TechNode | `rss` | 1–2 条/天 | 综合科技站，只收命中英文核心词的条目 |

以下 2026-12-01 实测不可用/不适合，不硬接：

| 源 | 状态 | 说明 |
|---|---|---|
| Humanoids Daily | 暂 disabled | 人形补漏备选，但 `feed.xml` 不是合法 XML（line 4630 invalid token），撇号还双重编码（Hexagonâ€™s）；等站点修好再开 |
| TechCrunch·Robotics | disabled | 标签页太旧：最新一条 2026-10-16，条目长期落进“补录”，先关 |
| The Robot Report | 不可接 | Cloudflare 403，换 UA 仍被拦；RSSHub 也没有它的路由 |
| Robotics Business Review | 不可接 | Cloudflare 403 |
| Physical AI News | 放弃 | 全文转载他社稿，62% 是无人机；版权与信噪比都不过关 |
| The Humanoid Report（.report） | 放弃 | 跨源聚合做得最好，但只当“查几家在报”的校验层，不入库（同题并列严重：三星一题 6 条） |
| The Humanoid Report（.com） | 放弃 | GoDaddy “Launching Soon” 空站，sitemap 只有 1 条 |
| The Humanoid Hub | 放弃 | 2026-04 后停更 |
| RoboPulse | 放弃 | 2025-12 后停更 |
| Robot Frontline / Deployed Daily | 不可接 | 站点无 feed |
| RSSHub | 不接 | 已改 AGPL-3.0、要求 Node ^26.13；9570 个路由里没有这四家，公共实例被 Cloudflare 403 |
| 乔木 AI RSS（qiaomu） | 不接 | 209 个源里机器人题材 0 个（机器人只占改写 2/80），当不了具身智能信道 |
| Horizon / TrendRadar / Vane / NewsGator | 只借思路 | Horizon（MIT）需整条 Python sidecar + LLM key；TrendRadar 是 GPL-3.0；Vane 需 Go + PostgreSQL；NewsGator 需 1024 维 embedding。日报的轻量聚类与写作规则是照它们的思路自写的，没有拷贝代码 |

## 接入方法

1. 先在 `sources.yaml` 补 `adapter` / URL / 选择器 / 关键词。
2. 用 `collect.py --source "源名" --limit 2 --force` 小样本验证。
3. 验证通过后，在 `schedule.yaml` 的 `intervals` 和 `priority` 里加一行。
4. 再跑 `--due`，确认索引、正文、原件都正常。

