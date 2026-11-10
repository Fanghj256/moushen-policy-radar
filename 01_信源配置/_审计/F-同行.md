# 信源审计 · F-同行

> 审计日期：2026-11-10
> 审计人：subagent（信源审计员）
> 口径：只验证公开页面；不登录、不绕验证码；每站 5–15 次请求，间隔 0.5–1 秒。
> 同行只看四维：**资质/补贴/项目、政府合作/场景、标准/联盟/智库、风险/处罚/负面**；产品发布、融资、赛事、直播只作背景，不进核心台账。

## 一、结论总表

| # | 信源 | 最终 URL | 可达性 | 列表页 | 详情页方案 | 日期来源 | 文章链接正则/API | RSS/API | 附件 | 建议 adapter | 结论 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 宇树科技 | https://www.unitree.com/cn/ | 200；UTF-8；列表 SSR，详情 CSR | https://www.unitree.com/cn/news/ | 详情页 HTML 无正文；用 API `/news/info` 的 `data.article.content` | API `postTime` / `publishTime` | `^/cn/news/\d+$`；`GET api.unitree.com/website/news/list/v2?lang=cn` | 无 RSS；有 JSON API，需带 `Referer` | 无 | `auto_json` | 可自动；更新慢、API 有 WAF |
| 2 | 智元机器人 | https://www.agibot.com/ | 200；UTF-8；静态 SSR | https://www.agibot.com/news | `.newsxq-editbox` | 列表 `.time` | `^/article/231/detail/\d+\.html$` | 无 | 无 | `auto_html` | 可自动；英文站、产品稿多 |
| 3 | 傅利叶 | https://www.fftai.com/ | 200；Vue SPA 空壳；新闻 API `totalSize=0` | https://www.fftai.com/fourier/newsroom（无内容） | 无 | 无 | 无 | 无 | 无 | `manual` | 官网无新闻，只能靠媒体/公众号 |
| 4 | 优必选 | https://www.ubtrobot.com/cn/ | 200；UTF-8；静态 SSR | https://www.ubtrobot.com/cn/news-list | 内页 `.rq div.text`；74/82 为微信外链，不抓正文 | 列表 `p.time` | `^/cn/about/news/\d+$` 或 `^https://mp\.weixin\.qq\.com/s/` | 无 RSS；无 API；正文多在微信 | 无 | `semi` | 政策信号最密；正文半自动 |
| 5 | 银河通用 | https://www.galbot.com/ | 200；UTF-8；静态 SSR | https://www.galbot.com/news/ | 站内无详情，全部外链（微信/央视/政府网） | API `publish_time` | `POST api.galbot.com/api/v1/web/news/list` | 无 RSS；公开 JSON API | 无 | `auto_json` | 可自动，首选之一 |

结论枚举：`auto_html` / `auto_json` / `auto_rss` / `semi` / `manual` / `dead`。

## 二、逐源详情

### 1. 宇树科技（Unitree）

- 最终 URL：https://www.unitree.com/cn/ （中文站；全球英文站 https://www.unitree.com/）
- HTTP 状态：200；`Content-Type: text/html`（UTF-8 meta）；无登录、无验证码。列表页服务端渲染；详情页客户端渲染。
- 列表页：https://www.unitree.com/cn/news/ （200，60,184 B）。
- 列表结构/选择器：
  - HTML：`ul.news-list > li > a.link`；标题 `p.title`；日期 `p.date`；标签 `p.tag`；链接 `a.link[href^="/cn/news/"]`。
  - 实测 HTML 只列 **20 条**；同源 JSON API 返回 **23 条**（多出 2023 年早期条目），全量抓取应用 API。
  - 标签全部为“媒体报道”，说明该栏目以媒体转载为主，不是纯官方公告。
- 文章链接样例（3 条，含日期）：
  - 2026-09-01｜宇树科技成功登陆上交所科创板｜https://www.unitree.com/cn/news/45
  - 2026-08-05｜欢迎缅甸总统敏昂莱参观宇树科技｜https://www.unitree.com/cn/news/43
  - 2026-06-01｜宇树科技发布 H2 Plus：专为学术研究打造的 NVIDIA Isaac GR00T 标杆人形机器人｜https://www.unitree.com/cn/news/39
- 详情页正文选择器：
  - 页面 `https://www.unitree.com/cn/news/{id}` 不包含标题/正文（实测 37,153 B 只有导航和 `__NUXT__` 配置），不能用 `requests + BeautifulSoup` 直接取正文。
  - 用 `GET https://api.unitree.com/website/news/info?id={id}&lang=cn`，取 `data.article.content`（HTML 字符串）、`data.article.title`、`data.article.publishTime`、`data.article.tags`。
  - 列表 API：`GET https://api.unitree.com/website/news/list/v2?lang=cn`，返回 `data.count` 与 `data.items[]`（字段 `id / title / postTime / cover / description`）。
- 日期/文号提取：列表 `postTime`（`YYYY-MM-DD HH:MM:SS`）；详情 `publishTime`（与列表可能差 1 天，如 id=45 列表 09-01、详情 08-31）。无文号。
- 分页：无。一次返回全部 23 条。
- 附件：无独立附件；正文内嵌图片/视频（`content` 中的 `<img>/<video>`）。
- 反爬/JS：
  - `api.unitree.com` 在腾讯云 EdgeOne 后面。不带 `Referer: https://www.unitree.com/` 和浏览器 UA 时返回 **567** + 拦截页；带上后稳定返回 200 JSON。
  - 详情页本身是 CSR，不要解析详情页 HTML。
- 替代方案：官网页脚未提供公众号入口（未验证账号）；重大事项看上交所科创板公告；行业媒体补充。
- 更新频率：共 23 条。最近 10 条：2026-09-01（2 条）、2026-08-05（2 条）、2026-06-01、2026-03-04（置顶，排序靠前但日期不是最新）、2025-02-26、2025-02-05、2024-07-05、2024-04-16。2026 年迄今仅 6 条，**约 1–2 条/季度**，不适合做高频信源。
- 结论：`auto_json`。可稳定自动抓取；主要覆盖“政府合作/资质（上市、领导人来访）”，标准与风险几乎不覆盖。建议周频、低优先级，并保留 `/cn/news/` HTML 作为 API 被 WAF 拦截时的兜底（只能取 20 条）。

### 2. 智元机器人（AGIBOT）

- 最终 URL：https://www.agibot.com/ （英文全球站；`/cn/news`、`/zh/news` 均 404，语言切换可能走 Cookie/其他域名，未验证中文公开 URL）
- HTTP 状态：200；`Content-Type: text/html; charset=utf-8`；无登录、无验证码；列表与详情均为静态 SSR。
- 列表页：https://www.agibot.com/news （200，63,850 B）。
- 列表结构/选择器：
  - 容器 `section.campaignsMain .campaignslist.newslist`；条目 `a[href^="/article/"]`。
  - 标题 `h5`；日期 `.time`（`YYYY-MM-DD`）。
  - 顶部 featured swiper 与下方 `ul` 使用同一模板；**最新一条会在每页重复出现（sticky）**，翻页抓取必须按 URL 去重。
- 文章链接样例（3 条，含日期）：
  - 2026-11-06｜Six AGIBOT G2 Robots Complete 1,730 Tasks in 24-Hour Shanghai Convenience Store Trial｜https://www.agibot.com/article/231/detail/134.html
  - 2026-10-29｜AGIBOT Unveils GO-3 Preview, Takes Top Spot on Three Embodied AI Benchmarks｜https://www.agibot.com/article/231/detail/133.html
  - 2026-10-28｜AGIBOT Introduces Worken to Measure Productive Robot Work at AGIBOT Innovation Day 2026｜https://www.agibot.com/article/231/detail/131.html
- 详情页正文选择器：
  - 标题 `.newsxq-title strong`；正文 `.newsxq-editbox`（纯静态 HTML，可直接取）。
  - 页面结构 `section.newsDateMain > .newsDate > .newsxq > .newsxq-box`。
- 日期/文号提取：以列表 `.time` 为准。详情页的发布时间被注释掉了，原文为 `<!--<span>发布时间：2026-11-06 10:46:53</span>-->`，可正则兜底但不稳定。无文号。
- 分页：`https://www.agibot.com/news?page=2` … `?page=12`；共 **12 页**（前 11 页每页 7 条、末页 5 条；每页含 1 条 sticky 重复），按 URL 去重后约 **70 条**，最早到 2024-11-29。
- 附件：无。
- 反爬/JS：无。纯 PHP 模板静态输出；`robots.txt` 返回 404 页面（未禁止）。
- 替代方案：英文站为主，中文信息靠公众号/行业媒体；产品/融资稿较多，需按四维关键词过滤。
- 更新频率：最新 2026-11-06。最近 10 条：2026-11-06、10-29（2 条）、10-28、10-26、10-23、10-09、10-02、09-30、09-29。2026 年 1–11 月 60+ 条，**约 5–6 条/月**。
- 结论：`auto_html`。抓取成本低、更新快；但内容以产品、展会、赛事、海外落地为主，政策/标准信号密度一般。建议作为“场景/合作”补充源，关键词过滤后入库。

### 3. 傅利叶（Fourier / FFTai）

- 最终 URL：https://www.fftai.com/
- HTTP 状态：200；`Content-Type: text/html`；页面仅 2,972 B，是 Vue SPA 空壳（`<div id="app"></div>`），无 SSR。无登录、无验证码。
- 列表页：https://www.fftai.com/fourier/newsroom （SPA 路由存在，但 API 返回空，页面无文章）。
- 列表结构/选择器：
  - 路由：`/fourier/newsroom`、`/fourier/article/:id`（从 `js/index-241f12a9.js` 提取）。
  - 数据接口：`GET /api/user/news/findPageByTypeList?pageNum=1&pageSize=6&lang=zh_CN&enable=1&typeList=1,2,3,4`。
  - 实测返回 `{"success":true,"code":10000,"data":{"totalSize":0,"totalPages":0,"content":[]}}`；8 个分类（企业/技术/媒体/开源/行业/运动/认知/灵巧）**全部为 0**；`/api/user/news/findById?id=1` 返回“操作失败”。
- 文章链接样例（3 条，含日期）：**官网无文章可取证**，以下为媒体侧替代证据（非官网）：
  - 2026-11-02｜Meta 被曝与中国机器人企业联合开发人形机器人，傅利叶回应｜https://www.thepaper.cn/newsDetail_forward_34386166
  - 2026-07-22｜“上科大-傅利叶联合实验室”正式签约｜https://sist.shanghaitech.edu.cn/2026/0722/c2858a1125705/page.htm
  - 2026-06-17｜中国机器人进入马来西亚社保机构！傅利叶拿下千万级项目｜https://www.21jingji.com/article/20260617/herald/ec0a3756e0bc1014eebd71a162059715.html
- 详情页正文选择器：无（新闻数据为空）。
- 日期/文号提取：无。
- 分页：N/A。
- 附件：无。
- 反爬/JS：纯 SPA；新闻 API 不是被反爬，而是**没有数据**。环境侧注意：Windows `curl.exe` 访问该域需加 `--ssl-no-revoke`（schannel 吊销检查离线）；Python `requests` 正常 200；本机 Chrome headless 无法加载该域（环境问题，不影响 requests）。
- 替代方案：
  1. 微信公众号（页脚有 `gzh.png` 二维码，主发布渠道）；
  2. 行业媒体：上海科技、澎湃、21 经济、经济参考报、雷峰网；
  3. 若冲刺科创板，补招股书/辅导备案/交易所公告（媒体称在冲刺，状态待核）。
- 更新频率：官网 0 条；媒体侧近 6 个月至少 5 条（2026-11-02、07-22、06-17、05-14、01-28）。
- 结论：`manual`。官网只有产品/支持/投资者关系页，新闻栏目是空壳；只能靠公众号与行业媒体补。建议季度复测一次 API，若恢复再升级为 `auto_json`。

### 4. 优必选（UBTECH）

- 最终 URL：https://www.ubtrobot.com/cn/ （根域 301 → `/cn/`）
- HTTP 状态：200；`Content-Type: text/html;charset=utf-8`；无登录、无验证码；静态 SSR。
- 列表页：
  - 全量列表：https://www.ubtrobot.com/cn/news-list （200，416,403 B；**82 条，按年份分组，2026-11-09 → 2023-09-01**）。
  - 精选页：https://www.ubtrobot.com/cn/about/news （只展示 4 条，页面内有“更多”指向 `/cn/news-list`）。
- 列表结构/选择器：
  - 年份组 `.list14 .hitem` > `.year`；条目 `.list15 a.uitem`。
  - 日期 `p.time`；标题 `p.h_tit`；链接为内页 `/cn/about/news/{id}` 或 `https://mp.weixin.qq.com/s/...`。
  - 实测 82 条中 **74 条指向微信公众号，8 条为站内页**。
- 文章链接样例（3 条，含日期）：
  - 2026-11-09｜优必选与天翼电信终端全面战略合作，共推仿生人形机器人大规模市场应用｜https://mp.weixin.qq.com/s/Fzv9VJ0XQai4W88LJKotqw
  - 2026-09-21｜全球首部！优必选发布《人形机器人科技伦理治理白皮书》，率先构建具身智能伦理治理框架｜https://www.ubtrobot.com/cn/about/news/851243490943045
  - 2026-07-22｜国内首个人形机器人数据集质量评价标准立项！优必选已领衔制定八项人形机器人国行标｜https://mp.weixin.qq.com/s/EDVBjRsu6N9UuRQ31SS_sA
- 详情页正文选择器：
  - 站内页：标题 `.news_dat1 .rq h1`；日期 `.rq .div span.time`（`YYYY-MM-DD HH:MM`）；正文 `.rq div.text`。
  - 微信外链：不抓正文（可用 `#js_content` 兜底，但会被风控/验证码打断）；列表已有标题+日期，足够筛选。
- 日期/文号提取：列表 `p.time`；内页 `span.time`。无文号。
- 分页：无。82 条在一个页面内按年分组，一次返回。
- 附件：无（内页为图片）。
- 反爬/JS：无。页面较大（416 KB），但请求一次即可；`robots.txt` 允许全站。
- 替代方案：港交所披露易（9880.HK）补公告、重大合同、风险；公众号补正文。
- 更新频率：最近 10 条：2026-11-09、11-06、09-21、09-13、08-28、07-22、07-15、07-01、06-12、06-02；**约 1–2 条/月**。政策信号密度最高：
  - 标准：2026-07-22 数据集质量评价标准立项、2025-08-21 两项国家技术标准、2025-04-11 首批人形机器人系列国家标准立项；
  - 资质/项目：2023-12-08 全国首批 5A 级人工智能企业、2024-12-02 惠阳区 AI+机器人产业园；
  - 政府关系：2025-04-17 全国人大常委会副委员长调研、2024-03-20 香港重点企业伙伴；
  - 风险：2025-07-15、2025-06-17 两则假冒/招聘诈骗声明。
- 结论：`semi`。列表可全自动、信息量最大；正文 90% 在微信，适合“列表自动 + 正文人工/按需”。优先接入。

### 5. 银河通用（Galbot）

- 最终 URL：https://www.galbot.com/ ；新闻页 https://www.galbot.com/news/ （200，97,457 B）。
- HTTP 状态：200；`text/html`；UTF-8；无登录、无验证码；静态 SSR。
- 列表页：https://www.galbot.com/news/ 。
  - 注意：`https://www.galbot.com/news`（无斜杠）会 301 到 `http://www.galbot.com/news/`（协议降级），**直接请求带斜杠的 https 地址**。
  - HTML 只展示 1 条精选 + 6 条最新；全量 50 条在公开 JSON API。
- 列表结构/选择器：
  - 精选：`a.featured-link > article.featured-card`；标题 `h2.featured-h`；日期 `.news-meta .date`；分类 `.news-meta .cat`。
  - 网格：`a.news-card`；标题 `h3.card-h`；日期 `.news-meta .date`；分类 `.news-meta .cat`。
  - HTML 日期为中文格式 `2026年9月28日`，程序化建议用 API 的 ISO 日期。
- JSON API（已验证）：
  - `POST https://api.galbot.com/api/v1/web/news/list`
  - Body：`{"page":1,"page_size":500}`
  - 返回 `{"code":200,"data":{"list":[...] }}`，实测 **50 条**，无需鉴权、无需 Referer。
  - **字段陷阱**：`content` 才是文章标题；`title` 是来源名称（如“银河通用机器人”“央视新闻”）；`source` 是“列表/首屏”类型；`publish_time` 为 `YYYY-MM-DD`；`url` 为原文链接。
  - `api.galbot.com/robots.txt` 为 `Disallow:`（允许全部）；`www.galbot.com/robots.txt` 禁的是站内 `/api/`（后台），不是这个子域。
- 文章链接样例（3 条，含日期）：
  - 2026-10-01｜银河通用联合研究成果获 IROS 2026 专项最佳论文｜https://mp.weixin.qq.com/s/B_IU4PSYifAol1XoATZ6EA
  - 2026-09-28｜银河通用落地上海老百姓大药房，人机协同开启智慧医药零售新范本｜https://mp.weixin.qq.com/s/jFPDTeeajsbifXMe_T8j_A
  - 2026-08-10｜中国唯一具身智能大模型重点实验室，银河通用牵头获批！｜https://mp.weixin.qq.com/s/6IdDqb0yxYQU7eQKAsolDw
- 详情页正文选择器：站内无详情页，全部外链（微信公众号、央视、国家数据局、中关村科学城等）。不抓正文，保留标题+来源+日期+链接。
- 日期/文号提取：API `publish_time`；HTML `.date`（中文）。无文号。
- 分页：HTML 无分页；API 用 `page` / `page_size`，一次 500 足够。
- 附件：无。
- 反爬/JS：无。
- 替代方案：公众号（多数条目）；央视/国家数据局等官方媒体。
- 更新频率：最新 2026-10-01；50 条覆盖 2024-06-21 → 2026-10-01。最近 10 条：2026-10-01、09-28、09-03、08-26、08-23、08-16、08-10、07-16、07-13、06-25；**2026 年 5–9 月较密，约 2–3 条/月**。
- 结论：`auto_json`。API 干净、字段全、无鉴权；主要价值在“资质（国家重点实验室）、政府调研（北京市委书记）、场景（药房/零售/太空舱）”。建议优先接入。

## 三、可用的 sources.yaml 片段

```yaml
# F-同行 · 5 个同行信源（审计 2026-11-10）
# 详见同目录 F-同行.md。
# 说明：adapter / api_url / api_method / api_body / requires_js 是本次审计的建议字段；
#       若现有脚本只认 type，可先按 type 落地，其余字段作为实现提示。
#       同行只收四维：资质/补贴/项目、政府合作/场景、标准/联盟/智库、风险/处罚/负面。

sources:
  # 1) 宇树科技 —— JSON API（列表+详情），需 Referer；更新慢
  - name: 宇树科技
    level: 同行
    type: json
    url: https://www.unitree.com/cn/
    section: 新闻中心
    list_url: "https://api.unitree.com/website/news/list/v2?lang=cn"
    link_pattern: '^/cn/news/\d+$'
    date_from_url: false
    adapter: auto_json
    api_url: "https://api.unitree.com/website/news/info?id={id}&lang=cn"
    api_detail_content_path: "data.article.content"
    requires_js: false
    keywords: ["资质", "认定", "补贴", "专项", "项目", "中标", "订单", "政府", "合作", "战略", "协议", "场景", "示范", "标准", "国标", "行标", "团标", "联盟", "协会", "智库", "白皮书", "实验室", "基地", "风险", "处罚", "诉讼", "声明"]
    frequency: weekly
    priority: P0
    source_tier: L3
    enabled: false
    notes: "列表 API 返回 23 条；详情页是 CSR，正文必须走 /news/info。api.unitree.com 需 Referer: https://www.unitree.com/ + 浏览器 UA，否则 567 拦截。2026 年仅 6 条，低频。"

  # 2) 智元机器人 —— 静态 HTML，12 页；英文站
  - name: 智元机器人
    level: 同行
    type: html
    url: https://www.agibot.com/
    section: Newsroom
    list_url: https://www.agibot.com/news
    link_pattern: '^/article/231/detail/\d+\.html$'
    date_from_url: false
    adapter: auto_html
    requires_js: false
    keywords: ["standard", "certification", "partnership", "agreement", "government", "ministry", "commission", "pilot", "demonstration", "deployment", "award", "laboratory", "institute", "risk", "recall", "lawsuit", "penalty"]
    frequency: weekly
    priority: P0
    source_tier: L3
    enabled: false
    notes: "静态 PHP 模板；翻页 /news?page=N（1..12）；最新一条每页重复（sticky），按 URL 去重。详情正文 .newsxq-editbox；详情日期只在 HTML 注释里，日期取列表 .time。英文站，产品稿多。"

  # 3) 傅利叶 —— 官网新闻 API 为空，人工
  - name: 傅利叶
    level: 同行
    type: manual
    url: https://www.fftai.com/
    section: 新闻中心
    list_url: "TODO"          # /fourier/newsroom 是 SPA，API totalSize=0
    link_pattern: "TODO"
    date_from_url: false
    adapter: manual
    requires_js: true
    keywords: ["资质", "认定", "补贴", "专项", "项目", "中标", "订单", "政府", "合作", "战略", "协议", "场景", "示范", "标准", "联盟", "协会", "智库", "实验室", "基地", "风险", "处罚", "诉讼", "声明"]
    frequency: weekly
    priority: P0
    source_tier: L3
    enabled: false
    notes: "2026-11-10 实测：/fourier/newsroom 的 8 个分类 API 全部 totalSize=0，findById 失败；官网只有产品/支持页。只能靠公众号（页脚二维码）+ 行业媒体（澎湃/上科大/21经济/经济参考报）。季度复测 API。"

  # 4) 优必选 —— 全量列表静态，正文多在微信
  - name: 优必选
    level: 同行
    type: html
    url: https://www.ubtrobot.com/cn/
    section: 新闻中心
    list_url: https://www.ubtrobot.com/cn/news-list
    link_pattern: '^(/cn/about/news/\d+|https://mp\.weixin\.qq\.com/s/[\w-]+)$'
    date_from_url: false
    adapter: semi
    requires_js: false
    keywords: ["标准", "国标", "行标", "团标", "标准立项", "白皮书", "资质", "认定", "5A", "补贴", "专项", "项目", "中标", "订单", "政府", "调研", "合作", "战略", "协议", "场景", "示范", "联盟", "协会", "智库", "实验室", "基地", "风险", "处罚", "诉讼", "声明", "诈骗"]
    frequency: weekly
    priority: P0
    source_tier: L3
    enabled: false
    notes: "列表一页 82 条（2023-09-01→2026-11-09），按年分组；选择器 .list14 .hitem / a.uitem / p.time / p.h_tit。74 条指向微信公众号，8 条站内；站内正文 .rq div.text，微信不抓正文。政策信号最密（国家标准、伦理白皮书、政府调研）。"

  # 5) 银河通用 —— 公开 JSON API，首选
  - name: 银河通用
    level: 同行
    type: json
    url: https://www.galbot.com/
    section: 新闻
    list_url: https://www.galbot.com/news/
    link_pattern: '^https?://'
    date_from_url: false
    adapter: auto_json
    api_url: https://api.galbot.com/api/v1/web/news/list
    api_method: POST
    api_body: '{"page":1,"page_size":500}'
    requires_js: false
    keywords: ["资质", "认定", "补贴", "专项", "项目", "中标", "订单", "政府", "市委", "区委", "调研", "合作", "战略", "协议", "场景", "示范", "标准", "国标", "行标", "团标", "联盟", "协会", "智库", "白皮书", "实验室", "基地", "风险", "处罚", "诉讼", "声明"]
    frequency: weekly
    priority: P0
    source_tier: L3
    enabled: false
    notes: "API 返回 50 条，无需鉴权；字段陷阱：content=文章标题、title=来源名称、source=列表/首屏、publish_time=日期、url=原文。HTML 只展示 6+1 条。请求新闻页用带斜杠的 https://www.galbot.com/news/（无斜杠会 301 到 http）。"
```

## 四、建议

- 先接：**优必选（`semi`）**、**银河通用（`auto_json`）**。
  - 优必选：单页 82 条全量、按年分组，标准/白皮书/政府调研/战略合作密度最高；列表可直接自动，正文按需人工。
  - 银河通用：一个 POST 拿 50 条，字段齐全、无鉴权；已出现“国家重点实验室”“北京市委书记调研”“药房/零售场景”等四维信号。
- 第二批：**智元机器人（`auto_html`）**。12 页静态、更新最快（周更），但英文站且产品/赛事稿多，必须用四维关键词过滤后再入库。
- 第三批：**宇树科技（`auto_json`）**。接口最规范（列表+详情都有 JSON），但 2026 年仅 6 条、WAF 需 Referer，适合周频低频跑；重大事项用上交所公告补。
- 暂缓：无（5 个源都能定性，没有 `dead`）。
- 需要人工：**傅利叶**。官网新闻 API 为空，只能靠公众号 + 行业媒体；建议把“傅利叶”加入 `manual_urls.txt` 的人工转发清单，季度复测官网 API。
- 四维覆盖现状（重要）：
  1. **资质/补贴/项目**：官网只覆盖“认定/实验室/上市/订单”，**补贴、专项、项目申报基本不在官网**；需另接政府公示（经信委/科委/发改委）、信用中国。
  2. **政府合作/场景**：4 家官网可覆盖（傅利叶官网无新闻，只能靠媒体），是官网最有价值的部分（领导调研、战略协议、示范场景）。
  3. **标准/联盟/智库**：优必选最强（国标立项、伦理白皮书），银河通用次之（国家重点实验室、科协）；其余 3 家弱。
  4. **风险/处罚/负面**：官网只有“防诈骗声明”一类；**处罚、诉讼、召回、失信**必须靠信用中国、市监局、药监局、交易所公告（优必选 9880.HK、宇树科创板）和媒体。
- 过滤建议：
  - 必收词：资质、认定、补贴、专项、项目、中标、订单、政府、调研、合作、战略、协议、场景、示范、标准、国标、行标、团标、联盟、协会、智库、白皮书、实验室、基地、风险、处罚、诉讼、声明。
  - 排除词（同行不看）：发布会、新品、预售、价格、融资、估值、赛事、直播、招聘、展会、榜单、评测、CEO 采访。
  - 去重键：`规范化标题 + 链接`；智元注意 sticky 重复，银河通用注意微信链接跨来源重复。
- 实施注意：
  1. 宇树 API 必须带 `Referer` 和浏览器 UA；返回 567 时降级抓 `/cn/news/`（只有 20 条）。
  2. 智元翻页 1..12，按 URL 去重；详情日期不要从注释里取，统一用列表日期。
  3. 优必选一次拉 416 KB，建议只存标题/日期/链接/来源，正文按需；微信链接不自动抓。
  4. 银河通用字段名颠倒（`content`=标题、`title`=来源），适配器里做一次映射测试，避免把“央视新闻”当标题入库。
  5. 所有同行源统一 `enabled: false`，审计合并后再开；同行只进“参考/观察”，不直接触发申报动作。
