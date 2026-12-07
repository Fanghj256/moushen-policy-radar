# 政策库定时采集

> 34 个已验证信源（含 8 个国外源），每天 21:00 跑一遍；写入政策库，更新索引和增量日志。
> 旧工作台 `02_脚本/fetch.py` 不动；这里用的是复制版 `00_工具/fetch_core.py`。

## 一、文件

- `collect.py`：采集主脚本
- `schedule.yaml`：每个源多久抓一次
- `state.json`：上次抓取时间、下次到期时间（本地生成，不进 Git）
- `logs/collector.log`：运行日志（不进 Git）
- `run_daily.cmd`：每天 21:00 的计划任务入口（跑全部源）
- `run_due.cmd`：手动跑一次到期源
- `run_forever.cmd`：手动常驻循环（默认 24 小时）
- `install_task.ps1` / `uninstall_task.ps1`：Windows 计划任务
- `pending_sources.md`：还没配置选择器的源

## 二、抓取节奏

- **每天 21:00 跑一遍全部启用源**（`run_daily.cmd` → `collect.py --force`）。
- 不再每 15 分钟跑；避免无效请求。
- 如果以后想恢复“按源不同周期”，在 `schedule.yaml` 填 `intervals`，改用 `--due`。
- 调整时间只改 Windows 计划任务的 21:00，或 `schedule.yaml` 的 `run_at` 备注。

## 三、常用命令

```powershell
cd "D:\moushen\政府事务\2026-11-政策监测工作台\政策库"

# 看所有源和周期
python 00_采集\collect.py --list

# 只看到期源，不抓
python 00_采集\collect.py --dry-run

# 跑到期源（手动）
python 00_采集\collect.py --due

# 跑全部源（每天 21:00 的脚本用这个）
python 00_采集\collect.py --force --max-sources 50

# 只跑一个源（测试用）
python 00_采集\collect.py --source "上海市经信委" --limit 3 --force

# 常驻循环（手动）
python 00_采集\collect.py --loop
```

## 四、Windows 计划任务

```powershell
cd "D:\moushen\政府事务\2026-11-政策监测工作台\政策库\00_采集"
powershell -ExecutionPolicy Bypass -File .\install_task.ps1
```

- 任务名：`MoushenPolicyCollector`
- 每天 21:00 运行 `run_daily.cmd`
- 删除：

```powershell
powershell -ExecutionPolicy Bypass -File .\uninstall_task.ps1
```

macOS / Linux 用 cron：

```cron
0 21 * * * cd /path/to/政策库 && /usr/bin/python3 00_采集/collect.py --force --max-sources 50 >> 00_采集/logs/cron.log 2>&1
```

## 五、数据流

```text
sources.yaml（怎么抓）
  → collect.py（按 schedule.yaml 判断到期）
  → content.md / meta.json / original.html
  → index.json（工作台读）
  → changes.csv（new / updated）
```

- **原文不改**：同一 URL 正文真的变了，才写 `content_v2.md` / `original_v2.html`，旧版保留。
  - 同一篇原文常被多个源抓到（工信部栏目 / 上海企业服务云），正文精度不同：一份带文号前缀和附件尾注，一份不带。写版本前先去文号、附件尾注、落款、空白再比对，只有实质变化才升版本。
  - 新正文哈希命中任一历史版本（meta 的 `content_hashes` + 目录里的 `content*.md`）时，不再新增版本。
  - 只是这次多抓到文号/附件行：原地补全当前版本，不升版本、不写 `changes.csv`。
  - 回归测试：`python -m unittest discover -s 政策库/00_采集/tests`（`POLICY_LIB` 环境变量可让脚本指向别的政策库做演练）。
- **摘要按完整句子生成**：`build_doc` 调用 `00_工具/summary.py`，不再截前 220 字；旧条目用 `python 00_工具/backfill_summaries.py --write` 回填。
- **annotations.json 不碰**：你的摘要/判断/状态不会被采集覆盖。
- **去重**：先按 `source_url`，再按内容 hash；同一内容不重复入库。
- **索引**：采集完成后自动重写 `index.json`，工作台点“刷新”即可看到。
- **不做 Git 提交**：采集只写本地文件；要提交请手动 commit/push，避免自动提交噪音。

## 六、依赖

```powershell
pip install requests beautifulsoup4 lxml pyyaml
```

## 七、还没接的源

见 `pending_sources.md`。原则：**选择器没验证就不猜**，先手工/半自动，验证后再加进 `sources.yaml` 和 `schedule.yaml`。

## 八、第一次使用建议

1. `--list` 确认 30 个源和周期。
2. `--source "上海市经信委" --limit 2 --force` 跑一个源，检查 `政策库` 里是否出现新文件夹。
3. 打开工作台点“刷新”，确认新条目出现。
4. 再装计划任务，让它每天 21:00 自己跑。

## 九、收录口径（2026-11-27 起）

- `sources.yaml` 的 `keywords / filter_keywords` 写“眸深关注词”，不要写“重点研发 / 申报指南 / 专项 / 标准 / 产业 / 规划 / 投资 / 创新”这类栏目词或泛词，否则会把整个栏目都收进来。
- 聚合源（企业服务云、产业政策服务）用 `district_scope` 只保留徐汇/杨浦/漕河泾的区级政策，`district_exclude` 里的其他区县不收；市级/国家政策不受影响。
- 历史遗留的无关条目：`python 政策库/00_工具/archive_offscope.py --dry-run` 预览，`--write` 归档到 `99_归档/<日期>_采集口径清理/`，清单写 `manifest.csv`，`index.json` 同步移除。
- 降噪靠关注词和区县范围，不靠关闭信源。

## 十、国外源（2026-12-01 第二版）

- **`region: 国外`**：采集时写进 `index.json`（`region` / `redistribute` 两个字段），日报据此单独出“每日国外动态”，不再混进“每日行业热点”。没有该字段的老条目按国内处理。
- **`filter_mode`**：`any`（默认，标题或摘要/正文命中即保留）/ `title`（只看标题，旧行为）/ `none`（不过滤）。
  国外中文源（RoboHot、Robrief、Physical AI 前沿雷达）用 `none`：中文标题常用公司名做主词，“优艾智合通过港交所聆讯”这类按标题硬过滤会整条被误杀；改用每源 `max_items` 与日报相关性控量。
- **`redistribute: internal`**：RoboHot 的使用规则是“组织内部使用免费，对外商业/公开再分发需书面授权”，只进完整版/飞书/笔记，不进微信文本与长图。
- 英文源（The Robot Daily、Physical AI Wire、兜底 RSS）继续用 `any` + 英文机器人核心词；`fetch_core.parse_date` 已认 RFC822 与 `Nov 30, 2026` 两种英文日期。
- 接入清单与实测结论见 `pending_sources.md`。

