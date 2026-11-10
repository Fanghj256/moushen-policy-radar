# 信源审计 · 上海市级

> 审计日期：2026-11-10
> 审计人：subagent（信源审计员）
> 口径：只验证公开页面；不登录、不绕验证码；串行请求，间隔 0.6–1s；单站 ≤ 14 次请求；不抓全站，只取首页 + 列表 + 1–2 篇详情取证。
> 环境：Python 3.12 `requests 2.34` + `BeautifulSoup 4.15`，UA 为桌面 Chrome；`curl.exe -I/-L` 复核状态与跳转。

## 一、结论总表

| # | 信源 | 最终 URL | 可达性 | 列表页 | 详情页方案 | 日期来源 | 文章链接正则/API | RSS/API | 附件 | 建议 adapter | 结论 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 上海市经信委 | https://sheitc.sh.gov.cn/ | 200 · UTF-8 · 静态 SSR | `/zxgkxx/index.html`（+`/sjxwxgwj/`） | `.text-main`（内层 `#ivs_content`） | 列表 `span` / meta `PubDate` | `^/(gg\|cyfz\|sjxwxgwj\|sjxwxgzcjd)/\d{8}/[0-9a-f]{32}\.html$` | 无 RSS；未发现 JSON | doc / pdf | auto_html | `auto_html` |
| 2 | 上海市科委 | https://stcsm.sh.gov.cn/ | 200 · UTF-8 · 静态 SSR | `/zwgk/zxgk/`（+`/zwgk/tzgg/`、`/zwgk/kyjhxm/xmsb/`） | `#ivs_content` | `span.xxgktime` / meta `PubDate` | `^/zwgk/.+/\d{8}/[0-9a-f]{32}\.html$` | 无 RSS；未发现 JSON | pdf 为主 | auto_html | `auto_html` |
| 3 | 上海市数据局 | https://sdb.sh.gov.cn/ | 200 · UTF-8 · 静态 SSR | `/gsgg/`（+`/zcwj/zcwj/`） | `#ivs_content` | `.date-month`+`.date-day` / meta `PubDate` | `^/(gsgg\|zcwj/(zcwj\|gfxwj\|zcjd))/\d{8}/[0-9a-f]{32}\.html$` | 无 RSS；未发现 JSON | doc | auto_html | `auto_html` |
| 4 | 上海市委网信办 | 无独立官网（发布在微信公众号「网信上海」） | 官网不存在；镜像列表 200 · UTF-8 | https://www.jswx.gov.cn/csj/sh/ | 正文在 mp.weixin.qq.com，实测被“环境异常”拦截 | 列表 `.time`（分钟级） | 列表项 `.box`；正文链接 `^https://mp\.weixin\.qq\.com/s/` | 无 | 无（微信图文） | semi | `semi` |
| 5 | 上海市市监局 | https://scjgj.sh.gov.cn/ | 200 · UTF-8 · 静态 SSR | `/912/`（标准化） | `#ivs_content` | `td[align=center]` / meta `PubDate` | `^/912/\d{8}/[0-9a-f]{32}\.html$` | 无 RSS；未发现 JSON | pdf（标准目录） | auto_html | `auto_html` |
| 6 | 上海市知识产权局 | https://sipa.sh.gov.cn/ | 200 · UTF-8 · 静态 SSR | `/tzgg/index.html` | `#ivs_content` | `span.time` / meta `PubDate`（点分隔） | `^/tzgg/\d{8}/[0-9a-f]{32}\.html$` | 无 RSS；未发现 JSON | pdf | auto_html | `auto_html` |

**统计：auto_html 5 · semi 1 · manual 0 · dead 0。**

结论枚举说明见模板。所有站点均无需登录、无验证码、列表与详情均为服务端渲染，**不需要 Playwright**（唯一例外：网信办的微信正文与市政府政策平台 SPA）。

## 二、逐源详情

### 1. 上海市经济和信息化委员会

- **最终 URL**：`https://sheitc.sh.gov.cn/`（200）。`https://www.sheitc.sh.gov.cn/` 同样 200（站内链接 www 与非 www 混用）；`http://sheitc.sh.gov.cn/` 302 → https。两种写法都可访问。
- **HTTP 状态**：200；`content-type: text/html; charset=utf-8`；`server` 头为空；仅下发 `Path=/; HttpOnly; Secure; SameSite=Lax` 会话 cookie，无登录门槛。
- **编码**：UTF-8（meta charset 与 HTTP 头一致，`utf-8 decode errors = 0`）。
- **列表页**（推荐组合）：
  - 主列表：`https://sheitc.sh.gov.cn/zxgkxx/index.html` —— “最新信息公开”，**聚合 `/gg/` 公示公告与 `/cyfz/` 产业发展（政策文件/申报通知）**，是性价比最高的单页。
  - 政策文件：`https://sheitc.sh.gov.cn/sjxwxgwj/index.html` —— 规范性文件，带文号，11 页。
  - 备用：`https://sheitc.sh.gov.cn/gg/index.html`（公示公告，69 页）。
- **列表结构/选择器**：`ul.j-list-ul > li > a`；标题 `a h2`，日期 `a span`，摘要 `a p`。实测 `ul.j-list-ul li a h2` 命中 10 条（每页 10 条）。
- **文章链接样例（3 条，含日期）**：
  1. `2026-10-28` 关于2026年度市级和储备级中试平台名单的公示 — https://sheitc.sh.gov.cn/gg/20261028/fc5820cef3b9455eb9d3a1b8ef8184f2.html
  2. `2026-10-27` 上海市经济信息化委关于征集制造业高质量数据集应用案例的通知 — https://sheitc.sh.gov.cn/cyfz/20261027/d3edbf233ecb4324bd008b9393c71d90.html
  3. `2026-10-23` 上海市经济和信息化委员会关于印发《上海市加快推动人工智能赋能工业服务业高质量发展行动方案（2027-2028年）》的通知（文号 沪经信生〔2026〕640号）— https://sheitc.sh.gov.cn/cyfz/20261023/60be152d6aa74cc7a4f91ce0504c4d82.html
- **详情页正文选择器**：`.text-main`（正文，实测 3998 字）；内层 `#ivs_content` 亦可（3945 字，去掉播放器壳）。标题 `#ivs_title`；发布日期 `#ivs_date`（“发布日期：2026-10-23”）。
- **日期/文号提取**：日期三处一致 —— URL `/YYYYMMDD/`、列表 `span`、详情 `meta[name=PubDate]`（格式 `2026-11-03 17∶11`，注意是 U+2236 不是冒号）。**文号只在详情**：`.documentNum`（如 `沪经信规范〔2026〕3号`、`沪经信生〔2026〕640号`），列表页不展示。
- **分页**：`index.html` → `index_2.html` … `index_N.html`；`/zxgkxx/` totalPage 66，`/gg/` 69，`/sjxwxgwj/` 11。已实测 `index_2.html` 200 且返回新文章，非空壳。
- **附件**：正文内 `.doc` / `.pdf`，统一走 `/cmsres/<2位>/<uuid>/<hash>.<ext>`（例：`.../a9f0504418b3885e1e28d3b634645dad.doc`）。正文可提取；附件需单独下载（.doc 用 `antiword`/`python-docx`，.pdf 用 `pdfplumber`）。
- **反爬/JS**：无 JS 渲染、无验证码；列表与详情直接出现在 HTML 源码中。
- **RSS/API/站内搜索**：`/rss.xml`、`/rss/`、`/feed` 均 404；未发现公开 JSON 接口；有站内搜索表单，未验证出公开 API。
- **更新频率**：`/zxgkxx/` 最近 10 条覆盖 10-22 → 10-28（约 1–2 条/天，含转载与公示）；`/gg/` 最近 10 条覆盖 08-31 → 10-28（约 5 条/月）。建议日频。
- **替代方案**：`/zcfg/index.html` 是“政策法规及解读”聚合页（同时挂 `/sjxwxgwj/`、`/sjxwxgzcjd/`、`/sxwjql/`），适合做政策专题，不适合当增量列表。
- **结论**：`auto_html`。列表稳定、日期可靠、正文完整，文号可另取；唯一注意点是“同一文件会在 `/gg/`、`/cyfz/`、`/sjxwxgwj/` 多路径出现”，需按 URL 规范化 + 标题去重。

### 2. 上海市科学技术委员会

- **最终 URL**：`https://stcsm.sh.gov.cn/`（200）。`www.stcsm.sh.gov.cn` **DNS 不解析**（curl 000）；`http://stcsm.sh.gov.cn/` 302 → https。
- **HTTP 状态**：200；`text/html; charset=utf-8`；无 server 头；无 cookie 门槛。
- **编码**：UTF-8（HTTP 头声明，页面 `meta charset` 缺失但解码零错误）。
- **列表页**：
  - 主列表：`https://stcsm.sh.gov.cn/zwgk/zxgk/` —— “最新公开”，282 页 × 20 条，**同时覆盖通知告示与项目申报**，且每条带索引号。
  - 通知告示：`https://stcsm.sh.gov.cn/zwgk/tzgg/`（196 页 × 16 条，含“办事通知告示/其他通知告示”两个子栏目）。
  - 项目申报：`https://stcsm.sh.gov.cn/zwgk/kyjhxm/xmsb/` —— **额外带申报截止时间**，做“申报窗口”提醒时应单抓这一页。
- **列表结构/选择器**：`a.zxgklist`（标题）+ `span.xxgktime`（日期）+ 索引号 `span`（如 `002429003L/2026-00220`）+ 发文机关 `span[title]`。实测两选择器各命中 20 条。子栏目页则是 `ul.yjsnews > li`，含 `span.date` 与 `a[title]`（`/xmsb/` 另有 `span.xxgk_jztime` 截止时间）。
- **文章链接样例（3 条，含日期）**：
  1. `2026-11-10` 关于公示上海市2026年第四批拟更名高新技术企业名单的通知（文号 沪高企认办〔2026〕10号）— https://stcsm.sh.gov.cn/zwgk/tzgs/gsgg/zhgsgg/20261110/ca95ef085b6047e8af5b6fecdc5b9063.html
  2. `2026-11-06` 关于2026年度上海市科技服务业重大投资项目拟支持项目的公示 — https://stcsm.sh.gov.cn/zwgk/tzgs/gsgg/zhgsgg/20261106/6e08f64037f642d4898ba0b6ea46ae6b.html
  3. `2026-11-04` 关于上海市2026年第六批入库科技型中小企业的公告 — https://stcsm.sh.gov.cn/zwgk/tzgs/gsgg/zhgsgg/20261104/4ed90c3b912d42599c6c930f6d4363a8.html
- **详情页正文选择器**：`#ivs_content`（class `xxgk_content_nr`，实测 428 字）。标题 `#ivs_title`（class `xxgk_content_title`）；日期 `#ivs_date`（“发布日期：2026-11-10”）。
- **日期/文号提取**：列表 `span.xxgktime`（`2026-11-10`）与 `meta[name=PubDate]`（`2026-11-10 16∶11`）一致；**文号在详情 `.xxgk_content_time` 内、`#ivs_date` 之后的兄弟 `span`**（“文号：沪高企认办〔2026〕10号”），正则 `文号：\s*([^\s<]+)` 即可。
- **分页**：`index.html` → `index_2.html` …；`/zwgk/zxgk/` totalPage 282。已实测 `/zwgk/tzgg/index_2.html` 200 且有 9 月旧文。
- **附件**：PDF 为主，位于 `.xgfj_wrap li a`（例：`2026年上海市第四批拟更名高新技术企业名单.pdf`）。正文常只写“见附件”，**名单类信息必须解析 PDF**。
- **反爬/JS**：无 JS、无验证码；纯静态。
- **RSS/API/站内搜索**：RSS 三条常见路径均 404；未发现 JSON；站内搜索为表单。
- **更新频率**：`/zwgk/zxgk/` 最近 10 条覆盖 11-02 → 11-10（约 1 条/天）；`/tzgg/` 16 条覆盖 09-08 → 11-10（约 2–3 条/周）。建议日频。
- **替代方案**：`/zwgk/kjzc/`（科技政策）与 `/zwgk/zfxxgkbzjd/` 属专题/公开制度，不适合增量监测。市科委的项目申报在“一网通办”还有入口，但信息不高于本站。
- **结论**：`auto_html`。元数据最全（索引号 + 文号 + 截止时间），是 6 个源里最适合先接的。

### 3. 上海市数据局

- **最终 URL**：`https://sdb.sh.gov.cn/`（200），确认是**官方独立门户**，标题“上海市数据局”。`www.sdb.sh.gov.cn` 不解析；`http://sdb.sh.gov.cn/` 200 **不跳 https**（http/https 均可）。
- **HTTP 状态**：200；`text/html; charset=UTF-8`；无 server 头。
- **编码**：UTF-8（meta 与 HTTP 头一致，零解码错误）。
- **列表页**：
  - 主列表：`https://sdb.sh.gov.cn/gsgg/` —— 公示公告，totalPage 2（约 20 条存量）。
  - 政策文件：`https://sdb.sh.gov.cn/zcwj/zcwj/` —— totalPage 1，仅 13 条（2025-06 起）。
  - 行政规范性文件：`https://sdb.sh.gov.cn/zcwj/gfxwj/index.html` —— 仅 1 条。
  - ⚠️ `https://sdb.sh.gov.cn/tzgg/` 返回 200 但**是空栏目**：正文仅 72 字符，`last-modified: 2025-06-12`，无任何条目，不要用。
- **列表结构/选择器**：`ul.news-list > li.news-item`；标题 `h3.news-title`；链接 `a.news-content`；摘要 `p.news-summary`；日期被拆成两段 —— `.date-box .date-month`（`2026-08`）+ `.date-day`（`25`），需拼接。政策文件页则是 `.document-item > a.document-title` + `span.document-date`。
- **文章链接样例（3 条，含日期）**：
  1. `2026-08-25` 2026年第一批算力生态合作伙伴名单公示 — https://sdb.sh.gov.cn/gsgg/20260825/cd1a719b889b4d8584e6cb2d5d0fbbc4.html
  2. `2026-08-24` 2026年第一批上海市城市数字化转型（区块链创新应用）申请类项目拟支持情况公示 — https://sdb.sh.gov.cn/gsgg/20260824/148702e0f0f74443a81b259f4582ce21.html
  3. `2026-10-26` 上海市密码管理局 上海市数据局关于印发《上海市电子印章管理实施细则》的通知 — https://sdb.sh.gov.cn/zcwj/zcwj/20261026/7795e413ab67420486343e5c741d6447.html
- **详情页正文选择器**：`#ivs_content`（同时带 class `article-content trout-region-content`；实测 231 字）。标题 `#ivs_title`；发布日期 `#ivs_date`（“发布日期：2026-08-25”）。
- **日期/文号提取**：列表日期 = `.date-month` + `-` + `.date-day`；详情 `meta[name=PubDate]`（`2026-08-25`）。**文号在 `.article-meta .meta-item`**（例：`沪数规〔2025〕1号`，另有“印发日期/发布日期”两个 meta-item）。
- **分页**：`index.html` / `index_N.html`；`/gsgg/` 2 页、`/zcwj/zcwj/` 1 页。存量极浅，第 2 页之后没有历史。
- **附件**：`.doc` 为主（如“2026年第一批算力生态合作伙伴企业名单.doc”），正文常写“详见附件”。
- **反爬/JS**：无。
- **RSS/API**：RSS 404；未发现 JSON。
- **更新频率**：`/gsgg/` 最近 10 条：08-25、08-24、06-17、05-26、04-04、03-24、2025-12-25、12-22、12-05、11-30 —— 约 1–2 条/月，且 2026 年 2–6 月明显稀疏。`/zcwj/` 13 条覆盖 2025-06 → 2026-10。
- **替代方案**：市政府“统一政策发布平台”为前端渲染（SPA），不适合做增量入口；本站结构更直接，优先本站。局里部分文件同时发在“上海发布”，不作为主源。
- **结论**：`auto_html`。站点小、结构清晰，周频足够；主要风险是**存量只有 1–2 页**，首次接入无法回溯太久，需要从接入日起持续累积。

### 4. 上海市委网信办

- **最终 URL**：**没有可用的独立官网**。核实过程与证据：
  - `https://www.shxc.gov.cn/` → 200，但标题是“**上海宣传系统信息化平台入口**”，全站只有“短信传真/基层党建/信息交互/电子邮箱”等内网入口，无任何政策或公告（正文 203 字符）。这是最容易被误当成“网信办官网”的坑。
  - `https://wxb.sh.gov.cn/`、`https://www.shwxb.gov.cn/`、`https://shwxb.gov.cn/` → DNS 不解析（curl 000）。
  - `https://sww.sh.gov.cn/` → 200，但那是**上海市商务委员会**（谐音/缩写易混），不要用。
- **官方发布渠道**：微信公众号「**网信上海**」。生成式 AI 备案/登记公告、算法备案、数据出境、App 个人信息通报均首发于此。
- **HTTP 状态（可用镜像）**：`https://www.jswx.gov.cn/csj/sh/` → 200，`text/html`，UTF-8（HTTP 头 `ISO-8859-1`，需按 apparent/UTF-8 解码，否则乱码）。
- **列表页**：`https://www.jswx.gov.cn/csj/sh/` —— 江苏网信网「上海网信」频道，整页转载“网信上海”。**单页 500 条，无分页**（实测 `.box` 命中 500，`/csj/` 链接 463 个）。
- **列表结构/选择器**：`.box`；标题与链接 `.box .tit a`；日期 `.box .time`（格式 `2026-11-09 14:22`，分钟级）。实测 `.box .tit a` 与 `.box .time` 各 500 条，一一对应。
- **文章链接样例（3 条，含日期）**：
  1. `2026-11-09 14:22` 上海市生成式人工智能服务登记信息公告（11月9日）— https://mp.weixin.qq.com/s/V6EInpbiAPdxxV4EJoaq_w
  2. `2026-11-09 15:58` 上海市网信办关于属地App个人信息收集使用问题的通报（2026年第七批-智能设备专项）— https://mp.weixin.qq.com/s/jQ1IoaQP5sgeyDdhpDZrgg
  3. `2026-10-16`（文号 沪网信办〔2026〕6号）上海市网信办、上海市数据局关于印发《上海市推动高水平对外开放 促进数据跨境流动便利化的若干举措》的通知 — https://www.shanghai.gov.cn/zhengce/detail?businessId=5e82f27873954d6ebe0663d772d3cbc4&siteId=0114
- **详情页正文选择器**：**无本地详情页**。列表项直接外链 `mp.weixin.qq.com`。实测直接请求微信文章：HTTP 200、18KB，但**无 `js_content`**，页面含“环境异常/需验证”字样 —— 即正文不可稳定抓取。
- **日期/文号提取**：列表 `.time` 可取到分钟级日期，可靠；文号只在市政府政策平台页面展示（`发文单位 / 发布日期 / 文号`），但该页是 SPA。
- **分页**：无；500 条疑为频道上限。增量靠“按 `.time` 取最新 N 条 + 按链接去重”，不要依赖翻页。
- **附件**：无（微信图文，名单以图片/表格形式嵌入正文）。
- **反爬/JS**：微信侧有环境校验（非验证码，但会拦数据中心 IP）；市政府政策平台详情页请求只得到 24 字符的挂载壳（正文由前端渲染），需 Playwright。
- **更新频率**：与生成式 AI / 备案 / 登记 / 数据出境 / 人工智能相关的条目在 500 条中占 99 条；备案/登记公告最近节奏：08-03、08-24、08-31、09-09、09-17、09-22、09-23、10-15、10-27、11-09 —— **约 4–5 条/月**，另有通报/沙龙等杂项。
- **替代方案**：
  1. 列表仍用 jswx 镜像（可自动拿到标题+日期+链接）；
  2. 正文：人工打开微信链接复制，或用已登录微信客户端/公众号导出工具，**不要**在服务器上硬抓微信；
  3. 正式文件（带文号）走“上海市统一政策发布平台”，用 Playwright 按 `businessId` 取全文。
- **结论**：`semi`。**列表可自动、正文必须人工/半自动**；这也是本组唯一不能全自动的源。

### 5. 上海市市场监督管理局（标准）

- **最终 URL**：`https://scjgj.sh.gov.cn/`（200）。`www.scjgj.sh.gov.cn` 不解析；`http://scjgj.sh.gov.cn/` 200 且**不跳 https**（http/https 都行）。
- **HTTP 状态**：200；`text/html; charset=utf-8`；无 server 头；首页有 7 个 iframe（栏目块），但目标栏目 `/912/` 本身是独立静态页，无需跟进 iframe。
- **编码**：UTF-8（页面无 meta charset，靠 HTTP 头；零解码错误）。
- **列表页**：
  - 主列表：`https://scjgj.sh.gov.cn/912/` —— **标准化栏目**：地方标准发布公告、地方标准制修订计划、标委会批复、标准化技术组织，正是“标准/地方标准”监测目标。
  - 备用：`https://scjgj.sh.gov.cn/056/` —— 公告公示，但混入大量“询问通知书/行政处罚决定书”，噪声高，只在需要“公告”时用。
  - 首页导航：`/600/`（新闻动态）、`/1170/`（政务公开）。`/1170/` 里的“市场监管规则和标准”指向 `fw.scjgj.sh.gov.cn/.../gzhbz.html`，实测只有 51 字符、是 iframe 壳，**不可用**。
- **列表结构/选择器**：**无 class 的老式 table**。每行 `table tr` 内 `td a[title]` 为标题与链接，日期在 `td[align=center]`（`2026-10-09`）。实测 `table tr td a` 10 条、`table tr td[align=center]` 10 个日期，一一对应。建议按“行”解析：`for tr in soup.select("table tr"): a=tr.select_one("td a[title]"); d=tr.select_one("td[align=center]")`。
- **文章链接样例（3 条，含日期）**：
  1. `2026-10-09` 上海市市场监督管理局关于发布《人形机器人数据集管理规范》等10项地方标准的公告 — https://scjgj.sh.gov.cn/912/20261009/2c984ad6a0c9d61b01a11e32d65e09a0.html
  2. `2026-10-28` 上海市市场监督管理局关于命名2026年上海市新型标准化技术组织的通知 — https://scjgj.sh.gov.cn/912/20261028/2c984ad6a1202ab601a1818811f35327.html
  3. `2026-08-27` 上海市市场监督管理局关于下达2026年度第三批上海市地方标准制修订项目计划的通知 — https://scjgj.sh.gov.cn/912/20260827/2c984ad6a00f69ea01a041fdaf3a1962.html
- **详情页正文选择器**：`#ivs_content`（实测 109 字，位于 `table.layui-table` 的单元格内）。标题 `#ivs_title`（`h1` 内 `div`）。无 `.documentNum`。
- **日期/文号提取**：列表 `td[align=center]` 与 `meta[name=PubDate]`（`2026-10-09 09∶10`）一致；URL 也是 `/YYYYMMDD/`，三处可交叉校验。**文号通常不单列**，若文件有“沪市监标〔2026〕X号”只出现在正文首段，需正则兜底。
- **分页**：`index.html` → `index_2.html` …；`/912/` totalPage 131（约 1310 条）。已实测 `index_2.html` 200。
- **附件**：**关键信息在 PDF**。标准发布公告正文只有一句导语（“批准《人形机器人数据集管理规范》等10项…详见附件”），标准名称/编号在 `附件：…pdf`（`/cmsres/...pdf`）。只抓正文会丢掉最有价值的部分，必须配 PDF 解析。
- **反爬/JS**：无。
- **RSS/API**：RSS 404；未发现 JSON；另有 `https://scjgj.sh.gov.cn/zfxxgkml/?channelId=162`（现行有效规范性文件）为目录页，本次未验证。
- **更新频率**：`/912/` 最近 10 条：10-28、10-09、09-11、09-08、08-27、08-04、07-31、07-22、07-22、07-09 —— 约 4–5 条/月。周频足够。
- **替代方案**：国家层面“地方标准信息服务平台”可查标准文本，但“上海发布/立项/废止”的行政公告仍以本站为准。
- **结论**：`auto_html`。列表是 table 但结构稳定；**价值高度依赖 PDF 附件解析**，建议接入时同时落地附件下载。

### 6. 上海市知识产权局

- **最终 URL**：`https://sipa.sh.gov.cn/`（200）。`www.sipa.sh.gov.cn` 不解析；`http://` 直接 200（无跳转，http/https 均可）。
- **HTTP 状态**：200；`text/html; charset=utf-8`；无 server 头。
- **编码**：UTF-8。
- **列表页**：
  - 主列表：`https://sipa.sh.gov.cn/tzgg/index.html` —— 通知公告（专利优先审查、代理机构、鉴定、导航项目等），44 页 × 20 条。
  - 辅列表：`https://sipa.sh.gov.cn/zwgk_zxxxgk/index.html` —— 最新信息公开（政策/项目/名单），与 `/tzgg/` 有部分交叉但不完全重合（例：专利优先审查办事指南只在 `/tzgg/`）。
- **列表结构/选择器**：`ul.uli14.list-date > li > a`（标题+链接）+ `li span.time`（日期 `2026-11-02`）。实测各 20 条。部分 `li` 带 `list-ban` 类，不影响解析。
- **文章链接样例（3 条，含日期）**：
  1. `2026-09-22` 关于发布《上海市专利优先审查推荐服务办事指南》的通知 — https://sipa.sh.gov.cn/tzgg/20260922/1785451d56c7411f8444bb725ae479d1.html
  2. `2026-09-09` 关于组织申报2026年度上海市专利代理机构高质量发展项目的通知 — https://sipa.sh.gov.cn/tzgg/20260909/cf288af2fa7b4adfa1c23dd8121d8f54.html
  3. `2026-11-02` 2026年度上海市经济系列知识产权专业高级职称评审委员会评审通过人员名单公示 — https://sipa.sh.gov.cn/tzgg/20261105/ae12355fda1645ff9bf567d07cc3f704.html
- **详情页正文选择器**：`#ivs_content`（class `Article_content`，实测 2728 字）。标题 `#ivs_title`（class `Article-title`）；日期 `#ivs_date`（“时间：2026-09-22”）。
- **日期/文号提取**：**注意 URL 日期 ≠ 发布日期**。样例 3 的 URL 是 `/20261105/`，但列表 `span.time`、`#ivs_date`、`meta[name=PubDate]` 全是 `2026-11-02`（URL 更像审核/上架日）。且 `meta PubDate` 用**点分隔**（`2026.11.02`），需 normalize。→ **不要用 `date_from_url`**，以详情 meta 为准、列表 `span.time` 兜底。文号本站基本不单列，如有只在正文。
- **分页**：`index.html` → `index_N.html`；44 页。已实测 `index_2.html` 200。
- **附件**：正文末尾“PDF下载”链接（`/cmsres/...pdf`），与网页正文同源，可只存 PDF、正文用 HTML 提取。
- **反爬/JS**：无。
- **RSS/API**：RSS 404；未发现 JSON。
- **更新频率**：`/tzgg/` 前 10 条覆盖 2026-11-02 → 2026-03-24，约 **1–2 条/月**，是 6 个源里最低频的。
- **替代方案**：专利优先审查/代理机构等业务也可在“一网通办”查，但公告仍以本站为准；“知识产权转化”类政策会同时上市政府政策平台，可作补充。
- **结论**：`auto_html`。低维护成本；务必修正日期口径。

## 三、可用的 sources.yaml 片段

```yaml
# 上海市级 · 已实测片段（2026-11-10）
# 用法：粘到 sources.yaml 的 sources: 下；enabled 保持 false，跑通后再开。
# 所有站点均为静态 SSR，UTF-8；正文用 requests + BeautifulSoup 即可。

sources:
  # adapter: auto_html —— 列表聚合“公示公告 + 产业发展政策”，文号在详情 .documentNum
  - name: 上海市经信委·最新信息公开
    level: 上海市
    type: html
    url: https://sheitc.sh.gov.cn/
    section: 通知公告/政策文件
    list_url: "https://sheitc.sh.gov.cn/zxgkxx/index.html"
    link_pattern: "^/(gg|cyfz|sjxwxgwj|sjxwxgzcjd)/\\d{8}/[0-9a-f]{32}\\.html$"
    date_from_url: "/(\\d{4})(\\d{2})(\\d{2})/"
    keywords: ["人工智能", "机器人", "具身智能", "智能制造", "技术改造", "专精特新", "产业"]
    frequency: daily
    priority: P0
    source_tier: L1
    enabled: false
    notes: "10 条/页, totalPage=66, index_N.html; 详情 .text-main; 日期 meta[name=PubDate]; 文号 .documentNum; 补充列表 /sjxwxgwj/index.html(11页)"

  # adapter: auto_html —— 元数据最全, 项目申报页另带截止时间
  - name: 上海市科委·最新公开
    level: 上海市
    type: html
    url: https://stcsm.sh.gov.cn/
    section: 通知公告/项目申报
    list_url: "https://stcsm.sh.gov.cn/zwgk/zxgk/"
    link_pattern: "^/zwgk/.+/\\d{8}/[0-9a-f]{32}\\.html$"
    date_from_url: "/(\\d{4})(\\d{2})(\\d{2})/"
    keywords: ["高新技术企业", "科技计划", "重点研发", "成果转化", "创新平台", "人工智能", "机器人"]
    frequency: daily
    priority: P0
    source_tier: L1
    enabled: false
    notes: "20 条/页, totalPage=282; 列表 a.zxgklist + span.xxgktime + 索引号; 详情 #ivs_content; 文号在 .xxgk_content_time; 截止时间见 /zwgk/kyjhxm/xmsb/ 的 span.xxgk_jztime"

  # adapter: auto_html —— 存量浅(gsgg 2页/zcwj 1页), 需从接入日起累积
  - name: 上海市数据局·公示公告
    level: 上海市
    type: html
    url: https://sdb.sh.gov.cn/
    section: 通知公告
    list_url: "https://sdb.sh.gov.cn/gsgg/"
    link_pattern: "^/(gsgg|zcwj/(zcwj|gfxwj|zcjd))/\\d{8}/[0-9a-f]{32}\\.html$"
    date_from_url: "/(\\d{4})(\\d{2})(\\d{2})/"
    keywords: ["数据要素", "算力", "公共数据", "语料", "智算", "数据跨境"]
    frequency: weekly
    priority: P0
    source_tier: L1
    enabled: false
    notes: "列表 ul.news-list li.news-item, 日期=.date-month + '-' + .date-day; 详情 #ivs_content; 文号 .article-meta .meta-item; 政策文件补 /zcwj/zcwj/; /tzgg/ 为空栏目勿用"

  # adapter: semi —— 仅列表可自动, 正文在微信公众号, 实测被环境校验拦截
  - name: 上海市委网信办·网信上海
    level: 上海市
    type: manual
    url: https://www.jswx.gov.cn/csj/sh/
    section: 通知公告
    list_url: "https://www.jswx.gov.cn/csj/sh/"
    link_pattern: "^https://mp\\.weixin\\.qq\\.com/s/[A-Za-z0-9_-]+$"
    date_from_url: ""
    keywords: ["生成式人工智能", "算法备案", "数据出境", "数据安全", "个人信息", "登记信息"]
    frequency: weekly
    priority: P0
    source_tier: L1
    enabled: false
    notes: "无独立官网; 官方渠道=微信公众号「网信上海」; 镜像列表单页 500 条无分页, .box .tit a + .box .time; 正文需人工/微信导出; 正式文件(带文号)走市政府政策平台(SPA)"

  # adapter: auto_html —— 标准化栏目, 正文极短, 关键在 PDF 附件
  - name: 上海市市监局·标准化
    level: 上海市
    type: html
    url: https://scjgj.sh.gov.cn/
    section: 标准/地方标准
    list_url: "https://scjgj.sh.gov.cn/912/"
    link_pattern: "^/912/\\d{8}/[0-9a-f]{32}\\.html$"
    date_from_url: "/(\\d{4})(\\d{2})(\\d{2})/"
    keywords: ["标准", "标准化", "地方标准", "团体标准", "认证"]
    frequency: weekly
    priority: P0
    source_tier: L1
    enabled: false
    notes: "table 列表: tr 内 td a[title] + td[align=center] 日期; 10 条/页 totalPage=131; 详情 #ivs_content; 必须下载 PDF 才能拿到标准名称/编号"

  # adapter: auto_html —— 低频, 注意 URL 日期≠发布日期
  - name: 上海市知识产权局·通知公告
    level: 上海市
    type: html
    url: https://sipa.sh.gov.cn/
    section: 通知公告
    list_url: "https://sipa.sh.gov.cn/tzgg/index.html"
    link_pattern: "^/tzgg/\\d{8}/[0-9a-f]{32}\\.html$"
    date_from_url: "TODO"   # 实测 URL 日期滞后于发布日期(20261105 vs 2026-11-02), 勿用
    keywords: ["专利", "优先审查", "知识产权", "转化", "商标"]
    frequency: weekly
    priority: P0
    source_tier: L1
    enabled: false
    notes: "20 条/页 totalPage=44; 列表 ul.uli14.list-date > li > a + span.time; 详情 #ivs_content; meta PubDate 用点分隔(2026.11.02), 以详情为准"
```

## 四、建议

- **先接**：**上海市科委** 与 **上海市经信委**。
  - 科委：元数据最完整（标题/日期/索引号/文号/截止时间），单页 20 条、282 页，`/zwgk/zxgk/` 一个 URL 就覆盖通知 + 申报；高企、科技计划、成果转化全在其中。
  - 经信委：业务最贴（AI/机器人/具身智能/技改/专精特新），`/zxgkxx/` 聚合了 `/gg/` 与 `/cyfz/`，产业政策一网打尽；再补 `/sjxwxgwj/` 拿带文号的规范性文件。
  - 两者都是纯静态 UTF-8、零反爬、日期三处可交叉校验，一天内可跑通。
- **第三顺位**：**市监局 `/912/`**。`《人形机器人数据集管理规范》等10项地方标准`（2026-10-09）说明这个栏目对具身智能是刚需；但必须连带做 PDF 解析，否则只剩一句导语。
- **暂缓**：**数据局**。结构最干净，但存量只有 1–2 页、月更 1–2 条，早接也攒不出历史，等有专项申报季再开也不迟（或先周频空跑）。
- **需要人工**：**网信办**。列表可用 jswx 镜像自动入库（标题/日期/链接），**正文一律人工**：微信链接在服务器侧会被环境校验拦截，不要写自动抓微信的代码。建议流程 = 自动生成“本周网信办新增”清单 → 人工补正文/摘要 → 入 `manual_urls.txt` 同级的待处理队列。
- **本组最大障碍（按影响排序）**：
  1. **关键信息在附件**：科委的高企名单、市监局的地方标准目录、数据局的算力名单，正文都只有一句“见附件”。只抓 HTML 会得到“有公告、没内容”。→ 接入时必须同时落地附件下载 + PDF/DOC 解析，否则监测价值损失一半。
  2. **同一文件多路径重复**：经信委（`/gg/`、`/cyfz/`、`/sjxwxgwj/`）、科委（`/tzgg/`、`/xmsb/`、`/zxgk/`）、知产局（`/tzgg/`、`/zwgk_zxxxgk/`）都会重复收录，需按“规范化 URL + 标题 + 文号”三重去重。
  3. **网信办无官网**：唯一权威正文在微信，这是结构性限制，不是技术能绕过的；接受 semi，别在这上面耗工期。
  4. **日期口径不统一**：知产局 URL 日期滞后、经信委/科委/市监局 meta 时间用 `∶`（U+2236）、知产局 meta 用 `.` 分隔、数据局列表日期拆两段 —— 建议统一以“详情 `meta[name=PubDate]` 为主、列表日期兜底、URL 日期仅作辅助”，并写一个日期 normalize 函数。
