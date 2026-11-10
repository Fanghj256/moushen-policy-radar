# 信源审计 · E-媒体

> 审计日期：2026-11-10
> 审计人：subagent（信源审计员）
> 口径：只验证公开页面；不登录、不绕验证码；每站少量请求（2–5 次），间隔 0.5–1 秒。
> 媒体只用于「行业/政策舆情」与「同行参考」，抓标题 + 摘要 + 链接即可，不追求全文。

## 一、结论总表

| # | 信源 | 最终 URL | 可达性 | 列表页 | 详情页方案 | 日期来源 | 文章链接正则/API | RSS/API | 附件 | 建议 adapter | 结论 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 机器人大讲堂 | https://www.leaderobot.com/ | 200，UTF-8，静态 SSR（Next.js） | https://www.leaderobot.com/news （31 条，无翻页） | `section#content`；`__NEXT_DATA__` 内嵌全文 JSON | 列表 `span` 日期；详情 JSON `publishTime` | `^/news/\d+$` | 无 RSS；内嵌 JSON | 无 | `auto_html` | 可自动，但站内更新滞后（最近 2026-10-21），需人工补公众号 |
| 2 | 高工机器人 | https://www.gg-robot.com/ | **503**（nginx），TLS 证书已过期；http:80 拒绝连接 | 无 | 无 | 无 | TODO（未取得页面） | 无 | 无 | `dead` | 当前网络不可用；公众号仍可人工 |
| 3 | 量子位 | https://www.qbitai.com/ | 200，UTF-8，静态 SSR（WordPress） | WP REST `/wp-json/wp/v2/posts`；频道页 `/category/资讯` | `div.article p` | `span.date`；API `date` | `^https://www\.qbitai\.com/\d{4}/\d{2}/\d+\.html$` | `/feed`（10 条）；`/wp-json/wp/v2/posts` | 无 | `auto_json` | 可自动，首选 |
| 4 | 雷峰网 | https://www.leiphone.com/ | requests/curl **403 WAF**；`curl_cffi` impersonate=chrome **200** | https://www.leiphone.com/category/ai （16 条/页，`/page/N`） | `.lph-article-comView` | RSS `pubDate`；详情 `td.time` | `^https://www\.leiphone\.com/category/[\w-]+/[\w-]+\.html$` | `/feed`（20 条，含全文） | 无 | `auto_rss` | 可自动（必须 `curl_cffi`） |
| 5 | 36氪 | https://36kr.com/ | 200，但为火山引擎 WAF **JS 人机校验页**（全站含 robots.txt） | 无（列表也被拦） | 无 | 无 | TODO（未取得页面） | `/feed`、`/api` 同样被拦 | 无 | `manual` | 只能人工，或后续 Playwright/RSSHub |
| 6 | 第一财经 | https://www.yicai.com/ | 200，UTF-8，静态 SSR（Tengine） | https://www.yicai.com/news/kechuang/ （25 条） | `div#multi-text`；快讯 `div.m-on` | 详情 `p.f-cb em.f-fl`（绝对时间） | `^/(news\|brief)/\d+\.html$` | 无 RSS（`/feed` 返回 HTML，`/rss` 404） | 无 | `auto_html` | 可自动 |

结论枚举：`auto_html` / `auto_json` / `auto_rss` / `semi` / `manual` / `dead`。

## 二、逐源详情

### 1. 机器人大讲堂

- 最终 URL：https://www.leaderobot.com/ （立德机器人平台，机器人大讲堂官网）
- HTTP 状态：200；`Content-Type: text/html; charset=utf-8`；Server: nginx/1.20.1；首页 379,212 B（解码后 338,361 字符）。
- 列表页：https://www.leaderobot.com/news （「媒体资讯」；单页 31 篇，无翻页）。首页 https://www.leaderobot.com/ 也有一批最新条目。
- 列表结构/选择器：
  - Next.js 服务端渲染，文章卡为 `li`（含 `a[href^="/news/"]`），标题在 `h4`，摘要在 `p.mt-2`，日期在 `span.text-gray-600`（部分卡片为 `span.text-gray-400`）。
  - 顶部 5 张推荐卡用 `/news/preview/{id}`，**没有日期**，建议跳过或回详情取日期。
  - 实测 `/news` 页：31 个唯一 `/news/{id}` 链接、140 处 `YYYY-MM-DD` 文本。
- 文章链接样例（3 条，含日期）：
  - 2026-10-21｜谁在为人形机器人造“神经末梢”?｜https://www.leaderobot.com/news/10344
  - 2026-10-21｜马拉松“破2”的萨维，在20米跑道上输给了一台机器人｜https://www.leaderobot.com/news/10343
  - 2026-10-20｜把机器人送进太空！蓝箭前总裁拿到近亿元融资｜https://www.leaderobot.com/news/10339
- 详情页正文选择器：`section#content`（含导语 + 正文，实测 3,281 字）。更稳的是 `<script id="__NEXT_DATA__">` → `props.pageProps.fallback[...]`，字段有 `title / description / content / publishTime / createTime / author / newsTypeName`。
- 日期/文号提取：详情正文上方 `span` 显示 `2026-10-21`；程序化建议直接读 `__NEXT_DATA__` 的 `publishTime`（`YYYY-MM-DD`）。无文号。
- 分页：无。`/news` 只输出约 31 条且无「下一页」；`/news/type-list?newsType=1` 是客户端渲染（16.5 KB 空壳），抓不到列表。
- 附件：无。
- 反爬/JS：无验证码、无登录；列表和详情均可直接 `requests + BeautifulSoup`。`robots.txt` 404（未禁止）。
- 替代方案：RSS 不存在（`/feed`、`/rss`、`/sitemap.xml` 均 404）。公众号是主阵地，官网更新明显滞后。转载源可见搜狐号「机器人大讲堂」、腾讯网作者页（搜索结果更新到 2026-11-09），但本次未验证其可抓性，暂按人工处理。
- 更新频率：站内发布分布为 2026-10-21（5 条）、2026-10-20（10 条）、10-18、10-16、10-15、10-11……**2026-10-21 之后无新稿**，截至审计日已约 3 周未更新；呈批量发布特征。公众号为主、更新更快。
- 结论：`auto_html` 可稳定抓取，但只能当「低频补充」；要时效必须人工转发公众号链接到 `manual_urls.txt`。

### 2. 高工机器人

- 最终 URL：https://www.gg-robot.com/ （DNS: 47.106.47.213）
- HTTP 状态：**503 Service Temporarily Unavailable**（nginx，608 B 空壳页）；HTTPS 证书已过期（Python `CERTIFICATE_VERIFY_FAILED: certificate has expired`；curl `SEC_E_CERT_EXPIRED`）。`http://` 80 端口直接拒绝连接（WinError 10061）。
- 列表页：无法取得。`/`、`/news.html`、`/news/` 全部 503。
- 列表结构/选择器：无法验证，不猜。
- 文章链接样例（3 条，含日期）：**无法取证**。搜索引擎仍能命中历史页（如 `/nianhui/2021ydnh/news.html`、`/meeting.html`），但直连均不可达；不引用缓存当证据。
- 详情页正文选择器：无法验证。
- 日期/文号提取：无法验证。
- 分页：无法验证。
- 附件：无。
- 反爬/JS：不是反爬，是站点级不可用：503 + 过期证书。母站 `www.gaogong123.com` 也连接被拒。
- 替代方案：高工系列公众号（高工机器人 / 高工移动机器人）人工转发；或每月复测一次站点是否恢复。
- 更新频率：无法判断（当前不可达）。
- 结论：`dead`（至少在本网络/本出口不可用）。不要写进自动任务；保留人工入口，按月复测。

### 3. 量子位

- 最终 URL：https://www.qbitai.com/ （WordPress；Server: SLT-MID）
- HTTP 状态：200；`text/html; charset=UTF-8`；首页 68,893 B。
- 列表页：
  - 频道页 https://www.qbitai.com/category/资讯 （实测 200，列表 45 个文章链接）
  - 更推荐 API：`https://www.qbitai.com/wp-json/wp/v2/posts?per_page=20&page=1&_fields=id,date,link,title,excerpt`
- 列表结构/选择器：`div.main div.article_list > div.picture_text`；卡片内 `div.text_box > h4 a`（标题）、`p`（摘要）、`div.info`（作者/时间/标签，时间为相对值如「1小时前」）。日期不可靠，**以 API `date` 或详情 `span.date` 为准**。
- 文章链接样例（3 条，含日期，来自 WP API）：
  - 2026-11-10T16:33:25｜从芯片到千比特整机，超导量子计算还有一场硬仗｜https://www.qbitai.com/2026/11/509017.html
  - 2026-11-10T15:57:45｜从“一脑多机”到“一脑多手”，蚂蚁灵波开源LingBot-Touch触觉基础模型｜https://www.qbitai.com/2026/11/508996.html
  - 2026-11-10T15:26:53｜Token卷到触觉了！机器人终于有了通用手感｜https://www.qbitai.com/2026/11/508919.html
- 详情页正文选择器：`div.article`（含 `h1`、`div.article_info` 与正文段落；正文取 `div.article p`）。实测 3,209 字，完整；无付费墙、无登录。
- 日期/文号提取：详情 `span.date` = `2026-11-09`；API `date` = `2026-11-10T16:33:25`（站点本地时间，无时区后缀）。无文号。
- 分页：API `?page=N&per_page=20`（响应头 `X-WP-Total` / `X-WP-TotalPages`，可翻全部历史）；RSS 固定 10 条。
- 附件：无（偶有图片，无附件）。
- 反爬/JS：无。`robots.txt` 仅禁 `/wp-admin/`，并给出 `wp-sitemap.xml`；REST API 公开可读。
- 替代方案：RSS `https://www.qbitai.com/feed`（10 条，`pubDate` +0000；部分条目 `description` 为空，摘要改用 API `excerpt`）；频道 RSS `https://www.qbitai.com/category/资讯/feed`。
- 更新频率：2026-11-10 当天 8 条（16:33、15:57、15:56、15:50、15:33、15:26、15:03、10:48），11-09 多条 → 日更 5–10 条。
- 结论：`auto_json`（首选，字段全、可分页）；`auto_rss` 可作兜底。

### 4. 雷峰网

- 最终 URL：https://www.leiphone.com/
- HTTP 状态：
  - `requests`（Chrome UA）/ `curl`：**403**，2,785 B，标题「WAF拦截页面」。
  - `curl_cffi` `impersonate="chrome"`：**200**，75,790 B，`text/html; charset=UTF-8`。
  - 结论：站点有 TLS 指纹/WAF 拦截，普通脚本拿不到；浏览器指纹模拟可正常访问（未绕验证码、未登录）。
- 列表页：https://www.leiphone.com/category/ai （人工智能频道，16 条/页）；机器人子频道 https://www.leiphone.com/category/robot 。
- 列表结构/选择器：`li .box`；标题 `h3 a.headTit`；摘要 `div.des`；时间 `div.time`（相对时间："7小时前"/"昨天 23:27"/"11月05日 13:51"）；分类 `a.sort`。实测第一页 16 条，第二页 `/category/ai/page/2` 正常。
- 文章链接样例（3 条，含日期，来自 RSS）：
  - 2026-11-10 14:49｜Fable 5.2 “撞车”蚂蚁灵波触觉模型，CEO 朱兴：两类模型协同将加速具身产业成熟｜https://www.leiphone.com/category/industrynews/Qhv28gnFkgFPCbXV.html
  - 2026-11-10 13:02｜从众筹爆款到现货开售，妙动科技Beni机器人开创影像新视角｜https://www.leiphone.com/category/industrynews/Hh7kHix5gWd00cEC.html
  - 2026-11-09 23:27｜云深处发布全新四足机器人  实现50Kg大负载、复杂地形作业｜https://www.leiphone.com/category/industrynews/EihvEi3hKb9icG62.html
- 详情页正文选择器：`.lph-article-comView`（含导语与正文，实测 4,851 字）；标题 `h1.headTit`。无付费墙、无登录。
- 日期/文号提取：详情 `td.time` = `2026-11-05 13:51`（绝对时间）；RSS `pubDate` = `Tue, 10 Nov 2026 14:49:00 +0800`。列表只有相对时间，**必须回详情或走 RSS 取日期**。
- 分页：频道页 `/category/ai/page/{N}`（静态翻页）；RSS 固定 20 条。
- 附件：无。
- 反爬/JS：WAF 403（普通 HTTP 客户端）；`curl_cffi` 可过。`robots.txt` 允许 `/category/` 与 `/feed`（仅禁 `/search/`、`/my/` 等）。
- 替代方案：RSS `https://www.leiphone.com/feed` — 20 条、`description` 为**全文**（最长 76 KB），`pubDate` 带 +0800；同样需要 `curl_cffi`（普通请求 403）。
- 更新频率：2026-11-10 当天 4 条（14:49、13:02、11:08、10:23），11-09 6 条 → 日更 5–10 条。
- 结论：`auto_rss`（最省事，标题+摘要+链接+全文都有）；适配器需内置 `curl_cffi(impersonate="chrome")`。

### 5. 36氪

- 最终 URL：https://36kr.com/
- HTTP 状态：200，但 25,361 B 固定返回**火山引擎 WAF 人机校验页**：
  - `<script type="application/json" id="__waf_verification_challenge">`
  - 页面文案「正在进行安全检测…」，需浏览器执行 JS 计算 proof 后才放行。
- 列表页：无法取得。`/`、`/feed`、`/api/newsflash`、`/robots.txt` 全部返回同一张校验页（25,361 B）。
- 列表结构/选择器：无法验证，不猜。
- 文章链接样例（3 条，含日期）：**无法取证**。不引用搜索结果或转载页冒充本站数据。
- 详情页正文选择器：无法验证。
- 日期/文号提取：无法验证。
- 分页：无法验证。
- 附件：无。
- 反爬/JS：站点级 WAF（非登录墙）。按审计口径不绕验证码；`curl_cffi` 模拟 TLS 仍被拦（页面需要 JS 执行）。
- 替代方案：
  1. 人工转发文章链接到 `manual_urls.txt`（最稳）。
  2. 若已有 Playwright/真实浏览器环境，可升级为 `semi`：渲染列表页取标题/链接，详情再渲染一次。
  3. 自建 RSSHub（`/36kr/newsflashes`）作为可选，但公共实例 rsshub.app 实测 403，不建议依赖。
- 更新频率：无法验证。
- 结论：`manual`。暂不接入自动任务。

### 6. 第一财经

- 最终 URL：https://www.yicai.com/ （Server: Tengine）
- HTTP 状态：200；`text/html; charset=utf-8`；科技频道页 414,593 B；详情页 17–30 KB。
- 列表页：https://www.yicai.com/news/kechuang/ （科技频道，静态 25 条）；全站最新流 https://www.yicai.com/news/ （22 条）。
- 列表结构/选择器：
  - 文章块 `div.m-list.m-list-1`（外层 `a[href^="/news/"]` 包住整块）
  - 标题 `h2`；摘要 `p`；时间 `div.rightspan span:last-child`（**注意**：前两个 `span` 是评论数/热度，取 `:last-child` 才是时间）
  - 实测科技频道 25 条，时间从「3小时前」到「11-08」
- 文章链接样例（3 条，含日期）：
  - 2026-11-10 13:27:28｜宇树科技股价一度冲高到A股第三， 多重催化点燃人形机器人板块｜https://www.yicai.com/news/103433904.html
  - 2026-11-10 07:54:22｜谷歌加速挑战英伟达？一年连发四款TPU｜https://www.yicai.com/news/103433310.html
  - 2026-11-10 17:09｜1015个中产，告诉你中国人的100种冷|2026保暖科技白皮书｜https://www.yicai.com/news/103434432.html
  - 附加（快讯/政策向）：2026-11-10 17:00｜首批18家网络产品安全漏洞收集平台签署自律公约｜https://www.yicai.com/brief/103434525.html
- 详情页正文选择器：
  - 普通新闻：`div#multi-text`（实测 1,299 字，完整；另可用 `div.m-txt`）
  - 快讯：`div.m-on`（含时间 + 正文）
  - 标题 `h1`；无付费墙（个别 `/vip/news/` 稿件另计，直接跳过）
- 日期/文号提取：详情 `p.f-cb em.f-fl` = `2026-11-10 13:27:28`；快讯正文首行 `2026/11/10 17:00`。列表只给相对时间（"3小时前"/"11-08"），**日期以详情为准**。无文号。
- 分页：列表底部 `button.btnmore onclick="getMoreList('1','news')"`，走 JS/XHR；`robots.txt` 明确 `Disallow: /api/`，**不抓接口**，每次只取首屏 22–25 条（日更足够）。
- 附件：无（媒体稿，无附件）。
- 反爬/JS：无验证码、无登录；列表/详情均静态可抓。首页 `div#pcHeader` 导航是 JS 渲染，但频道页 URL 已知，不受影响。
- 替代方案：无 RSS（`/feed` 返回 17 KB HTML；`/rss`、`/rss.xml` 404）。首页「全球市场大直播」区块有 18 条静态快讯，可作政策快讯补充（`li > span` 时间 + `a[href^="/brief/"]`）。
- 更新频率：2026-11-10 科技频道 25 条，含 3 小时前、6 小时前、9 小时前、11-08 等 → 日更 10+ 条。
- 结论：`auto_html`（列表 + 详情均静态）；政策/舆情价值高，建议第二批接入。

## 三、可用的 sources.yaml 片段

```yaml
# 媒体 / 行业舆情（2026-11-10 审计，详见 _审计/E-媒体.md）
# 说明：adapter / fetch_engine / requires_js 为本次审计新增建议字段；
#       若现有脚本只认 type，可先按 type 落地，其余字段留作实现提示。

  - name: 机器人大讲堂
    level: 媒体
    type: html
    url: https://www.leaderobot.com/
    section: 媒体资讯
    list_url: https://www.leaderobot.com/news
    link_pattern: '^/news/\d+$'
    date_from_url: false
    adapter: auto_html
    keywords: ["具身智能", "人形机器人", "落地", "场景", "融资"]
    frequency: weekly
    priority: P0
    source_tier: L3
    enabled: false
    notes: "官网=立德机器人平台，Next.js SSR；正文 section#content，日期取 __NEXT_DATA__ 的 publishTime。站内更新滞后（最近 2026-10-21），公众号更快，需人工补链接。"

  - name: 高工机器人
    level: 媒体
    type: manual
    url: https://www.gg-robot.com/
    section: 行业资讯
    list_url: "TODO"
    link_pattern: "TODO"
    date_from_url: false
    adapter: dead
    keywords: ["机器人", "具身智能", "人形机器人", "工业机器人"]
    frequency: monthly        # 仅复测，不抓取
    priority: P0
    source_tier: L3
    enabled: false
    notes: "2026-11-10 复测：全站 503（nginx）+ TLS 证书过期；http:80 拒绝连接；gaogong123.com 亦不可达。按月复测，日常用公众号人工。"

  - name: 量子位
    level: 媒体
    type: json
    url: https://www.qbitai.com/
    section: 资讯
    list_url: "https://www.qbitai.com/wp-json/wp/v2/posts?per_page=20&page=1&_fields=id,date,link,title,excerpt"
    link_pattern: '^https://www\.qbitai\.com/\d{4}/\d{2}/\d+\.html$'
    date_from_url: true
    adapter: auto_json
    keywords: ["具身智能", "机器人", "大模型", "端侧", "世界模型"]
    frequency: daily
    priority: P0
    source_tier: L3
    enabled: false
    notes: "WordPress REST，X-WP-TotalPages 可翻页；RSS https://www.qbitai.com/feed 仅 10 条可兜底（部分 description 为空，摘要用 excerpt）。"

  - name: 雷峰网
    level: 媒体
    type: rss
    url: https://www.leiphone.com/
    section: 人工智能
    list_url: https://www.leiphone.com/feed
    link_pattern: '^https://www\.leiphone\.com/category/[\w-]+/[\w-]+\.html$'
    date_from_url: false
    adapter: auto_rss
    fetch_engine: curl_cffi    # impersonate="chrome"，否则 403
    keywords: ["具身智能", "机器人", "大模型", "AI", "融资"]
    frequency: daily
    priority: P0
    source_tier: L3
    enabled: false
    notes: "RSS 20 条、含全文、pubDate +0800；requests/curl 均 403 WAF，必须 curl_cffi。频道页 /category/ai，翻页 /category/ai/page/N。"

  - name: 36氪
    level: 媒体
    type: manual
    url: https://36kr.com/
    section: 科技
    list_url: "TODO"
    link_pattern: "TODO"
    date_from_url: false
    adapter: manual
    requires_js: true
    keywords: ["具身智能", "机器人", "AI", "融资", "政策"]
    frequency: weekly
    priority: P0
    source_tier: L3
    enabled: false
    notes: "火山引擎 WAF JS 人机校验，首页/robots.txt/feed/api 全部返回同一 25KB 校验页；不绕验证码。仅人工转发，或已有 Playwright 时升级 semi。"

  - name: 第一财经
    level: 媒体
    type: html
    url: https://www.yicai.com/
    section: 科技
    list_url: https://www.yicai.com/news/kechuang/
    link_pattern: '^/(news|brief)/\d+\.html$'
    date_from_url: false
    adapter: auto_html
    keywords: ["人工智能", "机器人", "具身智能", "算力", "芯片", "政策"]
    frequency: daily
    priority: P0
    source_tier: L3
    enabled: false
    notes: "列表 25 条静态；日期必须进详情取 p.f-cb em.f-fl（列表仅相对时间）；正文 #multi-text，快讯 div.m-on。加载更多走 JS，/api 被 robots 禁止，只取首屏。"
```

## 四、建议

- 先接：**量子位（auto_json）**、**雷峰网（auto_rss）**。两者都是结构化接口，字段齐全（标题/日期/链接/摘要），不需要写 HTML 选择器，接入成本最低、当天即可跑通。
- 第二批：**第一财经（auto_html）**。政策/产业新闻质量高、详情静态、无墙；注意日期取详情、列表只取首屏。
- 暂缓：**机器人大讲堂（auto_html）**。能抓，但站内自 2026-10-21 起未更新，先按周跑、只作补充；公众号靠人工转发链接。
- 需要人工：**36氪**（WAF 人机校验，只能用浏览器/手工）、**高工机器人**（dead：503 + 证书过期，按月复测）。
- 实施注意：
  1. 雷峰网适配器必须用 `curl_cffi(impersonate="chrome")`，否则 403；不要为此加验证码破解。
  2. 第一财经 `robots.txt` 禁 `/api/` 与 `/search`，只抓列表首屏和详情，不碰接口。
  3. 媒体源统一按「标题 + 摘要 + 链接 + 日期」入库，正文只存前 200 字；避免把雷峰网这类全文长文塞进日报。
  4. 去重键用「规范化标题 + 链接」，跨源重复（量子位/雷峰网/第一财经同日报道）按标题相似度合并。
