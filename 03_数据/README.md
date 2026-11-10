# 数据文件说明

> 数据主副本是 CSV，人读版本是 Markdown。`04_产出\政策台账.md` 由 CSV 生成，不手改。

## 文件

| 文件 | 内容 | 维护者 |
|---|---|---|
| `policy_ledger.csv` | 政策主表，一条政策一行 | 脚本写入，人工改 `status`/`notes` |
| `event_ledger.csv` | 官方动态：人事、调研、会议、机构、预算、采购、公示 | 脚本写入 |
| `opinion_ledger.csv` | 行业/政策舆情 + 同行动态 | 脚本写入 |
| `source_health.csv` | 信源健康：最后成功、失败次数、状态 | 脚本写入 |

## 约定

- 编码：UTF-8 with BOM（`utf-8-sig`），方便 Excel 直接打开。
- 日期：`YYYY-MM-DD`；长期有效写 `长期`；未知留空。
- 多值：`business_lines` 用 `;` 分隔，如 `02;01`。
- ID：脚本生成，不手改；人工只在 `status`、`notes`、`action` 上改。
- 去重：`source_url` 唯一；跨层级重复用 `title + doc_no + content_hash` 合并。
- 归档：每月把当月 CSV 快照复制到 `05_归档\YYYY-MM\`，不删除主表。

## 字段

见 [标签体系.md](../01_信源配置/标签体系.md) 第八节。
