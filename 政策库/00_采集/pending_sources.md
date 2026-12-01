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

## 国外信源（2026-12-01 第一批）

已接 4 个英文 RSS：`TechCrunch·Robotics`、`IEEE Spectrum·Robotics`、`TechNode`、`Robohub`，配置见 `00_索引/sources.yaml`，调度见 `schedule.yaml` 的 `priority`。

以下 2026-12-01 实测不可用，不硬接、不绕过反爬：

| 源 | 状态 | 说明 |
|---|---|---|
| The Robot Report | 暂不可接 | Cloudflare 403，请求被拦 |
| Robotics Business Review | 暂不可接 | Cloudflare 403，请求被拦 |
| Robot Frontline | 暂不可接 | 没有可用 RSS（站点无 feed） |
| Deployed Daily | 暂不可接 | 没有可用 RSS（站点无 feed） |

复测通过后再按下面的“接入方法”加进 `sources.yaml`；仍需 `adapter: rss`、`signal: 舆情`、`level: 研究`、`source_tier: L3`，并在日报 notes 里写 `title_zh` + `wx_summary`。

## 接入方法

1. 先在 `sources.yaml` 补 `adapter` / URL / 选择器 / 关键词。
2. 用 `collect.py --source "源名" --limit 2 --force` 小样本验证。
3. 验证通过后，在 `schedule.yaml` 的 `intervals` 和 `priority` 里加一行。
4. 再跑 `--due`，确认索引、正文、原件都正常。

