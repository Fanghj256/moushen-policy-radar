# 信源审计 · B-徐汇/杨浦/园区/协会

> 审计日期：2026-11-10
> 审计人：subagent（信源审计员）
> 口径：只验证公开页面；不登录、不绕验证码；每站控制在 20 次请求左右，间隔 0.5–1 秒。
> 说明：本文件只做验证与取证，不含完整爬虫；所有 URL 均为实测可访问地址。

## 一、结论总表

| # | 信源 | 最终 URL | 可达性 | 列表页 | 详情页方案 | 日期来源 | 文章链接正则/API | RSS/API | 附件 | 建议 adapter | 结论 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 徐汇区人民政府 | https://www.xuhui.gov.cn/ | 200 / UTF-8 / 静态 HTML + 前端 JSON | 区政府文件：https://www.xuhui.gov.cn/zhengwu/jcgk/zfwj/qzfwj/index.html<br>公示公告：https://www.xuhui.gov.cn/zhengwu/gsgg/<br>区科委：https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/qtzcwj/index.html<br>区商务委：https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqsww/zhzw/zcwj/bmwj/index.html | `div#ivs_content`（兼容 `xxgk/portal/article/detail` 模板） | JSON `display_date`（毫秒时间戳）；详情 `meta[name=PubDate]`；文号在 `.info_box span`（“发文字号”） | POST `https://www.xuhui.gov.cn/zwgk-search-front/api/data/affair`<br>POST `.../api/data/search`<br>body 顶层 JSON：`{"channelList":["8"],"pageNo":1,"pageSize":100}` | 无 RSS；有公开 JSON；公众号“上海徐汇” | PDF/DOC/XLS；JSON `attaches[]`、`pdf_file_url`；正文可提取 | `auto_json` | 可自动，P0 首接 |
| 2 | 杨浦区人民政府 | https://www.shyp.gov.cn/shypq/index.html（根域会 meta refresh 到此） | 200 / UTF-8 / 静态 HTML + 前端 JSON | 政府文件：https://www.shyp.gov.cn/zhengwu/zwgk-zfwj/<br>区科经委：https://www.shyp.gov.cn/zhengwu/kw-zcwj/<br>区数据局：https://www.shyp.gov.cn/zhengwu/ypsjj-zcwj/<br>特别公告：https://www.shyp.gov.cn/shypq/xwzx-tbgg/ | `div#ivs_content.Article_content` | JSON `display_date`；详情 `meta[name=PubDate]`；文号在 `.article-info-bz`（“发文字号”） | POST `https://www.shyp.gov.cn/front/api/data/search`<br>body 顶层 JSON：`{"channelList":["1899"],"pageNo":1,"pageSize":100,"orderFields":["display_date","id"],"orderTypes":["desc","desc"]}` | 无 RSS；有公开 JSON；公众号“上海杨浦” | PDF/图片；正文可提取 | `auto_json` | 可自动，P0 首接 |
| 3 | 漕河泾开发区 | https://chj.shlingang.com/chj/home/（原 www.caohejing.com 301 到此） | 200 / UTF-8 / 静态首页 + JS 无限滚动 | 园区公告：https://chj.shlingang.com/chj/news/yqgg/<br>新闻走廊：https://chj.shlingang.com/chj/news/xwzl/ | 详情在微信公众号：`#js_content`；标题 `#activity-name`；账号 `#js_name` | 新闻走廊 `.news-time`；公告列表无日期，首页轮播 `.news-time` 有日期（或微信 `create_time`） | `https://mp\.weixin\.qq\.com/s/[\w-]+` | 无 RSS/API；站内搜索 `/chj/search/?keyword=`；公众号“科创漕河泾” | 微信图文/图片；正文可提取；无结构化附件 | `semi` | 半自动；翻页需 Playwright/抓包 |
| 4 | 杨浦科创集团 | https://www.ypbase.com/（集团原站 ypsti.com 连接超时，判 dead） | 200 / UTF-8 / WordPress 静态 HTML（requests 需强制 UTF-8） | 集团动态：https://www.ypbase.com/archives/category/jtdt/<br>新闻中心：https://www.ypbase.com/archives/category/new/ | `.elementor-widget-theme-post-content`；标题 `h1` | 列表中文日期 `2026年10月16日`；详情无 `<time>` | `https://www\.ypbase\.com/archives/\d+` | 无 RSS（`/feed/` 500）；WP REST `/wp-json/wp/v2/posts` 401；公众号“杨浦科创” | 图片/链接；正文可提取（部分文章较短） | `auto_html` | 可自动（替代入口）；集团原站 dead |
| 5 | 上海市人工智能行业协会 | https://www.sh-aia.com/ | 200 / UTF-8 / Vue SPA（首页仅 722 B 壳） | 无静态列表；SPA 路由 `/zhuan/dynamics`、`/zhuan/news`、`/zhuan/policy` | 无 SSR；正文数据打包在 `/assets/index-*.js`，requests 取不到 | JS 数据内 `date:` 字段；最新 2024-07-04 | `/article/\d+`（SPA 路由，返回同一壳，不是静态详情） | 无 RSS/API；公众号“上海市人工智能行业协会” | 无 | `manual` | 官网停更，只能人工/公众号 |
| 6 | 中国机器人产业联盟 | https://cria.mei.net.cn/ | 200 / UTF-8 / 老式 ASP 静态 HTML | 公告：https://cria.mei.net.cn/ggtz.asp<br>新闻：https://cria.mei.net.cn/lmzx.asp<br>活动：https://cria.mei.net.cn/lmhd.asp<br>标准：https://cria.mei.net.cn/gzpt.asp?lm=/1315（2019 后停更） | `div.content h1` + `div.txt`（正文常为图片） | 列表 `<LI><SPAN>YYYY-MM-DD</SPAN>`；详情 `.author`“发布时间：” | `news\.asp\?vid=\d+` | 无 RSS/API；公众号“中国机器人产业联盟” | PDF（`a.ke-insertfile`）+ 内嵌图片；正文多为图片，需 OCR | `semi` | 半自动；列表稳定、正文需 OCR/PDF |
| 7 | 国地中心（国家地方共建人形机器人创新中心） | https://www.openloong.net/（人形机器人（上海）有限公司官网） | 200 / UTF-8 / 凡科模板静态 HTML | https://www.openloong.net/nr.jsp | 详情 `/nd.jsp?id=N`；正文容器未验证（manual，不接） | 列表 `.news_result_item_date`；最新 2024-08-20 | `/nd\.jsp\?id=\d+` | 无 RSS/API；公众号“国地中心”；OpenLoong 社区为 Next.js 客户端渲染 | 图片/链接 | `manual` | 官网停更；人工/公众号 |

结论口径：`auto_json` 2 个、`auto_html` 1 个、`semi` 2 个、`manual` 2 个、`dead` 0 个（按 7 个信源计；杨浦科创集团原域名 `ypsti.com` 单独判 dead，已用 `ypbase.com` 替代）。

## 二、逐源详情

### 1. 徐汇区人民政府

- 最终 URL：`https://www.xuhui.gov.cn/`（HTTPS 可用；未发现强制跳转）。
- HTTP 状态：200，`text/html; charset=utf-8`。无登录、无验证码。
  - 备注：PowerShell `Invoke-WebRequest -Method Head` 会报 “CR 不跟随 LF” 的协议错误，Python `requests` / `curl.exe` 正常；实现时不要用 PowerShell 的 HEAD 做健康检查。
- 列表页：
  - 区政府文件（全量）：`https://www.xuhui.gov.cn/zhengwu/jcgk/zfwj/qzfwj/index.html`
  - 行政规范性文件：`https://www.xuhui.gov.cn/zhengwu/jcgk/zfwj/xzgfxwj/index.html`（栏目 id 18）
  - 区政府办公室文件：`https://www.xuhui.gov.cn/zhengwu/jcgk/zfwj/qzbgswj/index.html`（栏目 id 21）
  - 公示公告：`https://www.xuhui.gov.cn/zhengwu/gsgg/`（栏目 id 470）
  - 区科委·其他政策文件：`https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/qtzcwj/index.html`（栏目 id 798）
  - 区科委·规范性文件：`https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/gfxwj/index.html`（栏目 id 未取，TODO）
  - 区商务委·部门文件：`https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqsww/zhzw/zcwj/bmwj/index.html`（栏目 id 678）
  - 政务消息（静态新闻）：`https://www.xuhui.gov.cn/xwzx_zwxx/`（分页 `index_2.html`…，共 944 页）
- 列表结构/选择器：
  - 首选 JSON，不用解析 HTML。两个接口都要求 **顶层 JSON**，不要再包一层 `{"data": ...}`；包了会忽略 `channelList`，返回全站列表（totalCount 显示 20000，疑似接口上限）。
  - `affair` 接口用于公文类栏目（区政府文件、规范性文件、公示公告）；`search` 接口用于部门栏目（科委 798、商务委 678）。
  - 静态兜底：政务消息 `.xxgk_list3 li a`，日期在 `span`（`YYYY-MM-DD`）；政策文件页是 Vue 模板，静态 HTML 里没有条目，必须走 API。
- 文章链接样例（3 条，含日期）：
  1. 2026-11-09｜上海市徐汇区人民政府关于张健慈等同志职务任免的通知｜https://www.xuhui.gov.cn/zhengwu/jcgk/zfwj/qzfwj/2026/313/543442.html
  2. 2026-08-14｜关于印发《徐汇区关于加快推进量子计算产业发展的若干措施》的通知｜https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/qtzcwj/2026/255/8a4c0c069a97abda01a055810f803ac1.html
  3. 2026-11-06｜2026年第四季度上海市养老护理员激励补贴发放名单公示｜https://www.xuhui.gov.cn/zhengwu/gsgg/2026/310/543420.html
- 详情页正文选择器：
  - 正文：`div#ivs_content`（静态模板里是 `div.article_part#ivs_content`；`xxgk/portal/article/detail?id=...` 模板同样是 `#ivs_content`）。
  - 标题：`h5#ivs_title`，或 `meta[name=ArticleTitle]`。
  - 元信息：`.info_box span`，逐段取“索引号 / 发布机构 / 发文字号 / 公开属性”。
- 日期/文号提取：
  - 日期：JSON `display_date`（毫秒时间戳，需 `/1000`）；详情 `meta[name=PubDate]`；正文上方“发布时间：YYYY-MM-DD”。
  - 文号：JSON `doc_num_type` + `doc_num_year` + `doc_num_no`（如 `徐科委〔2026〕16号`）；详情 `.info_box` 的“发文字号”整段。
  - 索引号：JSON `index_no`；详情“索引号”。
- 分页：
  - `POST` body 增加 `pageNo`；`affair` 与 `search` 接口 `pageSize` 均实测 100 可用（科委栏目 41 条一次取完）。
  - 返回 `data.totalPage`、`data.totalCount`，可用于健康检查。
- 附件：
  - JSON `attaches[]`（`name`/`url`）与 `pdf_file_url`；详情 `div.attachment_part a`。
  - 类型：PDF、DOC、XLS；正文 HTML 可直接提取，PDF 可 `pypdf`，Word 可 `python-docx`。
- 反爬/JS：无验证码、无登录；API 无 token；`robots.txt` 返回 404（无限制声明）。注意接口参数是顶层 JSON，且栏目 id 写死在前端模板里。
- 更新频率（最近 5–10 条）：
  - 区政府文件：2026-11-09、11-02、09-28、09-28、09-28、08-26、08-18、08-11、08-11、07-28（不定期，月末/月初较多）。
  - 区科委其他政策文件：2026-08-14、07-23、01-05、2025-11-23、2025-11-09（偏慢）。
  - 公示公告：2026-11-06、11-06、10-27（多条）、10-23（多条），更新较频繁（近一周多条）。
- 替代方案：接口若变更，退回 `qzfwj/index.html` + Playwright；或使用站内搜索框（`#keyword`，接口未验证）。
- RSS/API/公众号：无 RSS；有上述两个 JSON 接口；公众号“上海徐汇”。
- 结论：`auto_json`。这是本组最优质的信源：字段全（标题、日期、文号、索引号、附件、PDF）、更新稳定、无鉴权。
**可复现请求（已验证）：**

```http
POST https://www.xuhui.gov.cn/zwgk-search-front/api/data/affair
Content-Type: application/json

{"channelList":["8"],"pageNo":1,"pageSize":100}
```

```http
POST https://www.xuhui.gov.cn/zwgk-search-front/api/data/search
Content-Type: application/json

{"channelList":["798"],"pageNo":1,"pageSize":100}
```

### 2. 杨浦区人民政府

- 最终 URL：`https://www.shyp.gov.cn/shypq/index.html`。根域 `https://www.shyp.gov.cn/` 返回 342 B 的 meta refresh 页，`requests` 不会自动跟这个 refresh，必须直接请求 `/shypq/index.html`。
- HTTP 状态：200，`text/html; charset=utf-8`。无登录、无验证码。
- 列表页：
  - 政府文件（区政府/区府办/规范性文件等）：`https://www.shyp.gov.cn/zhengwu/zwgk-zfwj/`（聚合栏目 id 1899，1457 条）
  - 区科经委·政策文件：`https://www.shyp.gov.cn/zhengwu/kw-zcwj/`（栏目 id 256，179 条）
  - 区数据局·政策文件：`https://www.shyp.gov.cn/zhengwu/ypsjj-zcwj/`（栏目 id 2721，仅 1 条）
  - 特别公告（静态）：`https://www.shyp.gov.cn/shypq/xwzx-tbgg/`（分页 `index_2.html`…，共 43 页）
  - 部门动态：`https://www.shyp.gov.cn/shypq/xwzx-bmdt/`
- 列表结构/选择器：
  - 首选 JSON；`POST https://www.shyp.gov.cn/front/api/data/search`，body 顶层 JSON，需带排序字段。
  - 静态兜底：特别公告 `.message-list`/`ul li` 内 `a` + `span.time`（`YYYY.MM.DD`）；部门动态同样是静态列表。
- 文章链接样例（3 条，含日期）：
  1. 2026-11-02｜关于印发《杨浦区推动游戏电竞产业高质量发展支持政策》的通知｜https://www.shyp.gov.cn/zhengwu/zwgk-qzfbgswj/2026/307/5718.html
  2. 2026-10-16｜关于公布2026年度杨浦区企业技术中心评价结果的通知｜https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/292/5529.html
  3. 2026-09-04｜关于申请2026年度杨浦区“双新券”的通知｜https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/250/4671.html
- 详情页正文选择器：
  - 正文：`div#ivs_content.Article_content`。
  - 标题/日期：`meta[name=ArticleTitle]`、`meta[name=PubDate]`（比解析 DOM 稳）。
  - 元信息：`.article-info-bz`，含“索引号 / 发文字号 / 发布机构 / 信息分类”。
- 日期/文号提取：
  - 日期：JSON `display_date`（毫秒）；`meta[name=PubDate]`；列表 `span.time`。
  - 文号：详情 `.article-info-bz` 的“发文字号”（如 `杨科经〔2026〕18号`）；索引号同处。
- 分页：
  - JSON `pageNo`/`pageSize`（实测 100 可用）；返回 `totalPage`/`totalCount`。
  - 特别公告用 `index_N.html` 静态分页，已验证 `index_2.html`。
- 附件：详情正文内 PDF/图片链接；正文 HTML 可直接提取。附件没有统一字段，需在 `#ivs_content a[href$=".pdf"]` 里收。
- 反爬/JS：无登录、无验证码；`robots.txt` 只禁 `/_maya/`、`/upload/`、`/shypq/shypq/`、`/zhengwu/assets-zwgk/` 等静态目录，不封内容页。首页 meta refresh 是唯一坑。
- 更新频率（最近 5–10 条）：
  - 政府文件：2026-11-02、09-16、09-16、09-15、09-11（周/双周级）。
  - 区科经委：2026-10-16、10-16、09-11、09-04、08-31（月 2–5 条）。
  - 区数据局：2025-11-17（仅 1 条，低频）。
- 替代方案：API 失效时用 `/zhengwu/zwgk-zfwj/` + Playwright；特别公告可直接静态抓。
- RSS/API/公众号：无 RSS；有上述 JSON API；公众号“上海杨浦”。
- 结论：`auto_json`。区科经委栏目质量高（企业技术中心、双新券、小巨人），是杨浦最该先接的频道；“场景”没有独立栏目，需在科经委/数据局政策里用关键词过滤。

**可复现请求（已验证）：**

```http
POST https://www.shyp.gov.cn/front/api/data/search
Content-Type: application/json

{"channelList":["256"],"pageNo":1,"pageSize":100,"orderFields":["display_date","id"],"orderTypes":["desc","desc"]}
```

### 3. 漕河泾开发区

- 最终 URL：`https://chj.shlingang.com/chj/home/`。老域名 `http://www.caohejing.com/` 会 301 到 `https://chj.shlingang.com/`，再进 `/chj/home/`。
- HTTP 状态：200，`text/html; charset=utf-8`。无登录、无验证码。
- 列表页：
  - 园区公告：`https://chj.shlingang.com/chj/news/yqgg/`
  - 新闻走廊：`https://chj.shlingang.com/chj/news/xwzl/`
  - 园区服务：`https://chj.shlingang.com/chj/yqfw/`（服务入口，不是文章列表）
- 列表结构/选择器：
  - 公告：`.yqgg-item .news-title` 取标题，`.yqgg-item a.news-look` 取微信链接；**公告列表没有日期节点**。
  - 新闻：`.news-title` + `.news-time`（`YYYY-MM-DD`）+ `a.news-look`/`a.xwzl-link`。
  - 列表条目全部指向 `mp.weixin.qq.com`，官网只做聚合。
- 文章链接样例（3 条，含日期）：
  1. 2026-08-24（官网首页标注）｜关于上海漕河泾新兴技术开发区建立人才企业年金计划的通知｜https://mp.weixin.qq.com/s/GLmaFLBNNn4Y6PnWiptrGA
  2. 2026-08-05（官网首页标注）｜科技政策直通车开讲！闵行区政府开放日政策宣讲活动邀企业参会｜https://mp.weixin.qq.com/s/NXOoTc52VEUmOQhzZF0sfA
  3. 2026-11-09｜进博会“显眼包”来了！漕河泾·Hitch Open物理智能联创中心全球首发｜https://mp.weixin.qq.com/s/eVq5Zh4mWa_6R72sVglocA
- 详情页正文选择器：
  - 微信文章：正文 `#js_content`；标题 `#activity-name`；公众号 `#js_name`（实测为“科创漕河泾”）。
  - 日期：页面脚本 `var create_time = 'YYYY-MM-DD HH:MM'`；`#publish_time` 为空，不能依赖。
- 日期/文号提取：
  - 新闻走廊：列表 `.news-time`。
  - 园区公告：列表无日期；官网首页 `https://chj.shlingang.com/chj/home/` 的轮播 `.news-time` 有日期（2026-08-24、2026-08-05 已验证）；也可从微信详情 `create_time` 取。
  - 文号：没有。
- 分页：
  - 第一页 10 条是静态的；`window.pageTotal = 14`。
  - `?page=2` 返回同一页（35659 B，完全一致）；`index_2.html` 返回 404；实际是 `jpaginate` 无限滚动，需 Playwright 或抓 XHR（未定位到公开 API）。
  - 周频监测只取第一页 10 条通常够用；要全量再上 Playwright。
- 附件：微信图文内的图片/文件；正文文字可提取（`#js_content`），但没有结构化附件字段；图片型通知需 OCR。
- 反爬/JS：官网列表静态，翻页 JS；微信详情公开可抓（3.5 MB/篇），但高频访问可能触发“环境异常”，建议只抓官网列出的链接、每周一次、串行 1 请求/秒。
- 更新频率（最近 10 条，新闻走廊）：2026-11-09、11-04、11-03、10-30、10-29、10-28、10-28、10-26、10-23、10-23。公告约每月 1–2 条。
- 替代方案：Playwright 滚动加载；或人工把公众号链接转发到 `manual_urls.txt`；也可用 WeRSS/RSSHub 订阅“科创漕河泾”。
- RSS/API/公众号：无 RSS/API；站内搜索 `https://chj.shlingang.com/chj/search/?keyword=`；公众号“科创漕河泾”。
- 结论：`semi`。列表可自动，详情在微信、公告无日期、翻页需 JS；作为“园区活动/服务/名单”补充源够用，不适合作为政策原文主源。

### 4. 杨浦科创集团

- 最终 URL：`https://www.ypbase.com/`（杨浦科技创业中心 / 杨创集团官网）。
  - 集团原站 `http://www.ypsti.com/`、`https://www.ypsti.com/` 均 TCP 连接超时；DNS 解析到华为云 WAF（`1.94.79.148` / `123.60.194.187`），80/443 都不通，判 `dead`。
  - `ypbase.com` 是杨浦园区运营主体（湾谷、长阳创谷等）的官网，内容与“杨浦科创集团”高度相关，建议作为替代入口；但接入前需业务确认“集团”口径。
- HTTP 状态：200，HTML meta 为 UTF-8；`requests` 会误判 `ISO-8859-1`，必须 `r.encoding = "utf-8"`，否则标题乱码。
- 列表页：
  - 集团动态：`https://www.ypbase.com/archives/category/jtdt/`
  - 新闻中心：`https://www.ypbase.com/archives/category/new/`
  - 子公司动态：`https://www.ypbase.com/archives/category/zzdt/`
- 列表结构/选择器：
  - 文章标题：`h2 a` / `article h2 a`；详情链接 `https://www.ypbase.com/archives/\d+`。
  - 日期：列表正文里的中文日期 `2026年10月16日`（没有 `<time>` 标签）。
  - 列表页有重复的“Read More »”链接，去重时按 URL 去重。
- 文章链接样例（3 条，含日期）：
  1. 2026-10-16｜湾谷具身智能创新示范场启动全球最大规模真机数据交付｜https://www.ypbase.com/archives/8909
  2. 2026-10-16｜“青春出征·协同共生”三大业务协同中心工作专班启动仪式圆满完成｜https://www.ypbase.com/archives/8904
  3. 2026-09-24｜上技所联合北京绿技所等7家单位共同发布《绿色技术创新成果转化与推广应用倡议书》｜https://www.ypbase.com/archives/8892
- 详情页正文选择器：
  - 正文：`.elementor-widget-theme-post-content`（Elementor 模板；有的文章正文较短，只有摘要）。
  - 标题：`h1`。
  - 日期：详情页没有 `<time>`/meta，取列表日期。
- 日期/文号提取：列表中文日期；文号无。
- 分页：`/archives/category/jtdt/page/2`、`/page/3`…（已验证分页链接）。
- 附件：正文内图片/外链；无统一附件字段；正文 HTML 可提取。
- 反爬/JS：WordPress；`/wp-json/wp/v2/posts` 返回 401，`/feed/` 返回 500；HTML 页面正常。无登录/验证码。
- 更新频率（最近 10 条）：2026-10-16、10-16、09-24、09-24、09-11、08-28、08-05、07-21、07-18、07-07（周/双周级）。
- 替代方案：WP REST 需授权，放弃；直接解析 HTML。若集团口径必须用 `ypsti.com`，则只能 `manual`。
- RSS/API/公众号：无可用 RSS/API；公众号“杨浦科创”。
- 结论：`auto_html`（替代入口）。园区动态/载体/活动可自动；**园区政策不在这个站**，政策仍看杨浦区科经委/区政府。

### 5. 上海市人工智能行业协会

- 最终 URL：`https://www.sh-aia.com/`（HTTP 也可，HTTPS 正常）。
- HTTP 状态：200，`text/html`，首页仅 722 B；`<div id="app"></div>` + `/assets/index-BcinbjN5.js`（约 230 KB）。Vue SPA，无 SSR。
- 列表页：没有静态列表。SPA 路由包括 `/zhuan/dynamics`、`/zhuan/news`、`/zhuan/policy`、`/zhuan/activity`、`/zhuan/cooperation`；直接请求这些路径仍返回同一个 722 B 壳。
- 列表结构/选择器：无 DOM 可解析；文章数据打包在 JS 的 `ju=[{id,title,desc,date,slug},...]` 数组里。
- 文章链接样例（3 条，含日期；URL 为 SPA 路由，requests 只能拿到壳）：
  1. 2021-09-15｜关于《2021中国人工智能产业年度成果榜单》评选及案例征集通知｜https://www.sh-aia.com/article/377
  2. 2022-03-10｜上海市人工智能标准化技术委员会召开年度工作会议｜https://www.sh-aia.com/article/385
  3. 2024-07-04｜WAIC 2024：人形机器人与具身智能创新论坛｜https://www.sh-aia.com/article/392
- 详情页正文选择器：无 SSR；`/article/:id` 由前端渲染，`requests + BeautifulSoup` 取不到正文。JS 里有 `title/desc/date`，但没有稳定的详情正文接口。
- 日期/文号提取：JS 数据 `date:`；文号无。
- 分页：SPA 内部状态，无 URL 分页。
- 附件：无。
- 反爬/JS：无登录/验证码，但纯 SPA；要抓只能 Playwright 或解析 JS bundle（不稳定，且站点内容像模板占位）。
- 更新频率：JS 数据可解析到 17 条，日期从 2020-07-09 到 2024-07-04；**2024-07 之后没有更新**。这说明官网已停更，实际信息走公众号。
- 替代方案：人工转发公众号文章到 `manual_urls.txt`；或用 WeRSS/RSSHub 订阅“上海市人工智能行业协会”。不建议为这个站写爬虫。
- RSS/API/公众号：无 RSS/API；公众号“上海市人工智能行业协会”。
- 结论：`manual`。官网不可作为监测源；协会活动/标准/政策解读以公众号为准。

### 6. 中国机器人产业联盟

- 最终 URL：`https://cria.mei.net.cn/`（`http://` 会 301 到 HTTPS）。
- 站点身份：页面标题是“中国机械工业联合会机器人分会”，与“中国机器人产业联盟（CRIA）”合署办公；内容即联盟内容，可作为一个源维护。
- HTTP 状态：200，`text/html; Charset=utf-8`。无登录/验证码；SSL 证书链对 Python 不友好，需 `verify=False` 或装 CA。
- 列表页：
  - 分会公告：`https://cria.mei.net.cn/ggtz.asp`
  - 分会新闻：`https://cria.mei.net.cn/lmzx.asp`
  - 分会活动：`https://cria.mei.net.cn/lmhd.asp`
  - 标准工作：`https://cria.mei.net.cn/gzpt.asp?lm=/1315`
  - 行业信息：`https://cria.mei.net.cn/hyxx.asp`
  - 注意：标准工作页实测最新一条是 2019-11-12（2019 年第三批团体标准制修订计划），该栏目基本停更，不能当“标准动态”源；标准信息优先看新闻/公告里的标准通知。
- 列表结构/选择器：
  - 老 ASP 页面，HTML 不规范：`<form>` 直接套在 `<ul>` 里，`<LI>` 大写；用 `lxml` 解析时 `.wzlb ul` 可能丢日期。
  - 推荐正则：`<LI><SPAN>(\d{4}-\d{2}-\d{2})</SPAN><A\s+href="(news\.asp\?vid=\d+)"\s+title="([^"]*)"`。
- 文章链接样例（3 条，含日期）：
  1. 2026-06-25｜关于做好《中国机器人工业年鉴2026》编辑出版工作的通知｜https://cria.mei.net.cn/news.asp?vid=4244
  2. 2026-03-16｜关于开展2025年度数据信息填报的通知｜https://cria.mei.net.cn/news.asp?vid=4243
  3. 2026-01-16｜2026年中国机械联与政府部门工作座谈会在京召开｜https://cria.mei.net.cn/news.asp?vid=4241
- 详情页正文选择器：
  - 标题：`div.content h1`。
  - 日期：`.author` 文本“发布时间：YYYY-MM-DD”。
  - 正文：`div.txt`；但很多通知正文是整页图片（实测一篇 6 张图，文本仅 31 字）。
- 日期/文号提取：列表 `<SPAN>`；详情 `.author`；文号通常没有，PDF 内可能有。
- 分页：`https://cria.mei.net.cn/lmzx.asp?PG=2&lm=/1110`（已验证第 2 页，10 条/页）。其他栏目同理，`POST` 表单字段 `lm` 固定。
- 附件：正文内 `a.ke-insertfile`（PDF），以及 `/admin/news/keditor/attached/image/...` 图片；PDF 可 `pypdf`，图片通知需 OCR。
- 反爬/JS：无 JS 渲染、无登录；页面老、编码正常；主要坑是 HTML 结构和图片正文。
- 更新频率（最近 10 条）：2026-06-25、03-16、03-13、01-16、01-09、01-09、01-09、01-09、2025-12-16、2025-11-04。更新偏慢，近 4 个月无新文。
- 替代方案：正文 OCR（PaddleOCR/Tesseract）；或只入库标题+日期+PDF 链接，正文留给人工。
- RSS/API/公众号：无 RSS/API；公众号“中国机器人产业联盟”。
- 结论：`semi`。新闻/公告列表和日期稳定可抓，正文多为图片/PDF，属于“可半自动、需 OCR”的典型；标准工作栏目已停更，标准监测应看公告/新闻中的标准通知，而不是标准栏目。

### 7. 国地中心（国家地方共建人形机器人创新中心）

- 最终 URL：`https://www.openloong.net/`（主体：人形机器人（上海）有限公司）。
- HTTP 状态：200，UTF-8；凡科（Faisco）模板，页面 400–500 KB。无登录/验证码。
- 列表页：`https://www.openloong.net/nr.jsp`（“文章筛选”列表，9 条）。
  - 官网导航里的“新闻资讯”是 `/nr.jsp?groupId=1&jpt=4`，但该页没有日期、内容也不全；实际有日期的是 `/nr.jsp`。
- 列表结构/选择器：`.news_result_item_title` + `.news_result_item_date` + `a.news_result_item_link`；链接形如 `/nd.jsp?id=5&fromMid=3&groupId=-1`。
- 文章链接样例（3 条，含日期）：
  1. 2024-08-20｜深度洞察 | 人形机器人如何更有温度？离成为人类伴侣还有多远？｜https://www.openloong.net/nd.jsp?id=5
  2. 2024-08-01｜潜龙在源 | 人形机器人项目openloong-dyn-control阅读笔记2｜https://www.openloong.net/nd.jsp?id=6
  3. 2024-06-14｜从工业产线到人形智能，上海抢占机器人产业新高地｜https://www.openloong.net/nd.jsp?id=7
- 详情页正文选择器：凡科模板，正文容器未验证（manual，不接）；标题可从 `meta[name=keywords]`/`<title>` 取。
- 日期/文号提取：列表 `.news_result_item_date`；文号无。
- 分页：无分页，全部 9 条。
- 附件：图片/链接；无结构化附件。
- 反爬/JS：无登录/验证码；但站点是模板站，内容停更，且有 2019 年的占位文章（如“公交将启动ApplePay”），不能当新闻源。
- 更新频率：真实文章仅 5 条，2024-04-03 至 2024-08-20；**2024-08 之后无更新**。最新动态实际发布在微信公众号“国地中心”和 OpenLoong 社区。
- 替代方案：
  - 公众号“国地中心”人工转发到 `manual_urls.txt`；
  - OpenLoong 社区 `https://www.openloong.org.cn/cn/news`、`/cn/activities` 是 Next.js 客户端渲染，`requests` 取不到列表日期（已验证 HTML 中无日期），需要 Playwright/抓 XHR；
  - 若只盯“标准/场景/联合项目”，建议人工每周扫一次公众号 + 社区活动页。
- RSS/API/公众号：无 RSS/API；公众号“国地中心”；OpenLoong 社区无公开 RSS。
- 结论：`manual`。官网已停更，不能作为自动源；社区页可后续用 Playwright 半自动，但优先级低于公众号人工。

## 三、可用的 sources.yaml 片段

> 说明：以下字段名是按现有 `sources.yaml` 的扁平风格提出的接入建议；`api_*`、`channel_ids` 为新增字段，接入 `fetch.py` 时按实际 schema 映射。URL 来自实测页面或页面内已验证链接，栏目 id 与选择器均已实测；`frequency`/`priority` 是监测建议值，不是站点属性。

```yaml
# ---------- 徐汇 / 杨浦（P0，已验证） ----------
- name: 徐汇区人民政府·政策文件
  level: 徐汇区
  type: json
  adapter: auto_json
  url: "https://www.xuhui.gov.cn/"
  section: 政策文件/公示公告
  list_url: "https://www.xuhui.gov.cn/zhengwu/jcgk/zfwj/qzfwj/index.html"
  api_url: "https://www.xuhui.gov.cn/zwgk-search-front/api/data/affair"
  api_method: POST
  api_body: '{"channelList":["8"],"pageNo":1,"pageSize":100}'
  channel_ids:
    区政府文件: "8"
    行政规范性文件: "18"
    区政府办公室文件: "21"
    公示公告: "470"
  # 区科委/区商务委走另一个接口：
  api_url_dept: "https://www.xuhui.gov.cn/zwgk-search-front/api/data/search"
  channel_ids_dept:
    区科委·其他政策文件: "798"
    区商务委·部门文件: "678"
  link_pattern: "https?://www\\.xuhui\\.gov\\.cn/(zhengwu|xxgk)/.+\\.html"
  detail_selector: "div#ivs_content"
  date_field: "display_date"
  date_from_url: null
  keywords: ["人工智能", "机器人", "具身智能", "量子计算", "产业", "申报", "高企", "园区", "商务"]
  frequency: daily
  priority: P0
  source_tier: L1
  enabled: false
  notes: "body 必须顶层 JSON，不要再包 data；channelList 被忽略时会返回全站列表（totalCount 20000，疑似上限），需用 totalCount 做健康检查。"

- name: 杨浦区人民政府·政策文件
  level: 杨浦区
  type: json
  adapter: auto_json
  url: "https://www.shyp.gov.cn/shypq/index.html"
  section: 政策文件/特别公告
  list_url: "https://www.shyp.gov.cn/zhengwu/zwgk-zfwj/"
  api_url: "https://www.shyp.gov.cn/front/api/data/search"
  api_method: POST
  api_body: '{"channelList":["1899"],"pageNo":1,"pageSize":100,"orderFields":["display_date","id"],"orderTypes":["desc","desc"]}'
  channel_ids:
    政府文件: "1899"
    区科经委·政策文件: "256"
    区数据局·政策文件: "2721"
  link_pattern: "https?://www\\.shyp\\.gov\\.cn/zhengwu/[a-z0-9-]+/\\d{4}/\\d+/\\d+\\.html"
  detail_selector: "div#ivs_content.Article_content"
  date_field: "display_date"
  date_from_url: null
  keywords: ["人工智能", "机器人", "具身智能", "场景", "企业技术中心", "双新券", "小巨人", "数据"]
  frequency: daily
  priority: P0
  source_tier: L1
  enabled: false
  notes: "根域是 meta refresh，必须直接请求 /shypq/index.html；区数据局栏目仅 1 条，别误判为抓取失败。"

- name: 漕河泾开发区·园区公告/新闻
  level: 园区
  type: html
  adapter: semi
  url: "https://chj.shlingang.com/chj/home/"
  section: 园区公告/新闻走廊
  list_url: "https://chj.shlingang.com/chj/news/yqgg/"
  list_url_news: "https://chj.shlingang.com/chj/news/xwzl/"
  link_pattern: "https://mp\\.weixin\\.qq\\.com/s/[\\w-]+"
  list_selector: ".yqgg-item .news-title, .news-title"
  date_selector_news: ".news-time"
  detail_selector: "#js_content"
  date_field: "官网首页轮播 .news-time（公告）/ 列表 .news-time（新闻）；微信 create_time 兜底"
  keywords: ["政策", "申报", "活动", "服务", "企业", "人才", "具身智能", "人工智能"]
  frequency: weekly
  priority: P1
  source_tier: L2
  enabled: false
  notes: "公告列表无日期，详情在微信；翻页是 JS 无限滚动，第一页 10 条静态可用；不要高频抓微信。"

- name: 杨浦科创（杨创集团）·集团动态
  level: 园区
  type: html
  adapter: auto_html
  url: "https://www.ypbase.com/"
  section: 集团动态/新闻中心
  list_url: "https://www.ypbase.com/archives/category/jtdt/"
  list_url_news: "https://www.ypbase.com/archives/category/new/"
  link_pattern: "https://www\\.ypbase\\.com/archives/\\d+"
  detail_selector: ".elementor-widget-theme-post-content"
  date_selector: "列表中文日期 YYYY年M月D日"
  date_from_url: null
  keywords: ["具身智能", "人工智能", "园区", "载体", "活动", "孵化", "湾谷", "长阳创谷"]
  frequency: weekly
  priority: P1
  source_tier: L2
  enabled: false
  notes: "集团原站 ypsti.com 连接超时（dead）；本项为杨创集团官网替代入口，接入前需确认集团口径。requests 需强制 r.encoding='utf-8'。"

- name: 上海市人工智能行业协会
  level: 协会
  type: manual
  adapter: manual
  url: "https://www.sh-aia.com/"
  section: 活动/标准/政策解读
  list_url: "TODO"
  link_pattern: "TODO"
  keywords: ["活动", "标准", "政策解读", "名单", "人工智能", "人形机器人"]
  frequency: weekly
  priority: P1
  source_tier: L2
  enabled: false
  notes: "官网是 Vue SPA，内容打包在 JS，最新数据 2024-07-04；实际信息走公众号，人工转发到 manual_urls.txt。"

- name: 中国机器人产业联盟
  level: 协会
  type: html
  adapter: semi
  url: "https://cria.mei.net.cn/"
  section: 公告/新闻/活动/标准
  list_url: "https://cria.mei.net.cn/ggtz.asp"
  list_url_news: "https://cria.mei.net.cn/lmzx.asp"
  link_pattern: "news\\.asp\\?vid=\\d+"
  list_selector: "正则：<LI><SPAN>(date)</SPAN><A href=\"news.asp?vid=...\">"
  detail_selector: "div.txt"
  date_selector: ".author（发布时间：）"
  keywords: ["标准", "活动", "行业数据", "机器人", "人形机器人", "具身智能", "白皮书"]
  frequency: weekly
  priority: P1
  source_tier: L2
  enabled: false
  notes: "HTML 不规范，lxml 可能丢日期，建议正则；正文常为图片，需 OCR 或只入库 PDF 链接。"

- name: 国地中心
  level: 协会/平台
  type: manual
  adapter: manual
  url: "https://www.openloong.net/"
  section: 标准/场景/联合项目
  list_url: "https://www.openloong.net/nr.jsp"
  link_pattern: "/nd\\.jsp\\?id=\\d+"
  keywords: ["标准", "场景", "联合项目", "训练场", "数据集", "人形机器人", "具身智能"]
  frequency: weekly
  priority: P1
  source_tier: L2
  enabled: false
  notes: "官网 2024-08 后停更；实际信息走公众号“国地中心”和 OpenLoong 社区（客户端渲染），先人工。"
```

## 四、建议

- **先接**：
  1. **徐汇区人民政府**：`auto_json`，两个接口都无鉴权，字段最全（日期、文号、索引号、附件、PDF），且区科委（其他政策文件）/商务委/公示公告都有独立栏目 id；先接“区政府文件 + 区科委 + 公示公告”三条线。
  2. **杨浦区人民政府**：`auto_json`，先接“区科经委 256”这一条（企业技术中心、双新券、小巨人，和具身智能/产业政策最相关），再接“政府文件 1899”；区数据局 2721 低频，可顺带。
- **次接**：
  - **杨浦科创（ypbase）**：`auto_html`，园区动态/载体/活动，周频足够；政策仍以杨浦区科经委为准。
  - **中国机器人产业联盟**：`semi`，列表稳定、更新慢；先只入库标题+日期+PDF 链接，正文 OCR 放第二版。
  - **漕河泾**：`semi`，第一页 10 条静态可抓；要翻页再上 Playwright。公告列表无日期，用首页轮播 `.news-time` 或微信详情补。
- **暂缓**：
  - 漕河泾的 JS 翻页（`jpaginate`）和微信全量抓取；不建议为它写复杂爬虫。
  - CRIA 的图片正文 OCR；等确认“标准/白皮书”确有监测价值再做。
- **需要人工**：
  - **上海市人工智能行业协会**：官网停更（最新 2024-07-04），只能人工转发公众号文章到 `manual_urls.txt`，每周 1 次；如要自动化，优先评估 WeRSS/RSSHub，而不是解析 SPA。
  - **国地中心**：官网停更（最新 2024-08-20），公众号“国地中心”+ OpenLoong 社区活动页人工扫；社区页如要自动，需 Playwright。
- **实施注意**：
  - 两个区级 API 都要求 **顶层 JSON**；不要按常见习惯包 `{"data": ...}`。包了会静默退化为全站列表（徐汇 totalCount 显示 20000，疑似上限），必须用 `totalCount`、首条标题和日期做断言。
  - 栏目 id 写死在前端模板里，站点改版会静默失效；健康检查要校验“返回条数 > 0、标题非空、日期在近 90 天”。
  - 日期统一：徐汇/杨浦 `display_date` 是毫秒时间戳；漕河泾新闻走廊/首页轮播 `.news-time` 是 `YYYY-MM-DD`，微信 `create_time` 是 `YYYY-MM-DD HH:MM`；ypbase 是中文日期；CRIA 是 `YYYY-MM-DD`。
  - 去重：标题 + 文号 + URL；同一政策常在区政府、区科委、市府站重复发布。
  - 微信只抓官网列出的详情链接，串行、低频（≤1 请求/秒、每周一次），不要做公众号历史列表抓取。
  - 所有请求带常规浏览器 UA；间隔 0.5–1 秒；遇到 403/验证码立即停，转人工。

**最大障碍**：园区/协会的高价值信息大量沉淀在微信公众号，官网要么停更（SAIA、国地）、要么只做微信聚合（漕河泾）、要么是 SPA（SAIA、OpenLoong 社区）；区级政府站虽有 JSON，但接口无文档、参数（顶层 JSON、栏目 id）靠逆向，改版后容易静默失败。因此第一版应把资源压在徐汇/杨浦两个 `auto_json` 源，园区/协会先人工，不要为公众号写全量爬虫。
