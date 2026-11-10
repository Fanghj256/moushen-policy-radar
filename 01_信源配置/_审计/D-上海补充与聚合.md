# 信源审计 · D-上海补充与聚合

> 审计日期：2026-11-10
> 审计人：subagent（信源审计员）
> 口径：只验证公开页面；不登录、不绕验证码；每站约 5–12 次请求，间隔 0.5–1 秒。
> 结论统计：`auto` 5 个 / `semi` 0 个 / `manual` 0 个 / `dead` 0 个。

## 一、结论总表

| # | 信源 | 最终 URL | 可达性 | 列表页 | 详情页方案 | 日期来源 | 文章链接正则/API | RSS/API | 附件 | 建议 adapter | 结论 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 上海市人力资源和社会保障局 | https://rsj.sh.gov.cn/ | 200，UTF-8，静态 HTML，无登录/验证码 | https://rsj.sh.gov.cn/tgwgfx_17726/index.html（规范性文件）<br>https://rsj.sh.gov.cn/tgwqt_17736/index.html（其他文件） | `#ivs_content .TRS_Editor`（回退 `.Article_content`） | 列表 `td[3]`；详情 `#ivs_date`；文号 `td[2]` 或详情文号 span | `^/t[a-z]+_\d+/\d{8}/(t\d{5}_\d+ 或 [0-9a-f]{32})\.html$` | 无 RSS；未发现公开 JSON；有站内搜索入口（未作为主方案） | PDF（点击下载）；正文 HTML 可提取 | `auto_html` | 可用；政策文件 + 职称专家/公示公告组合监控 |
| 2 | 上海市财政局 | https://czj.sh.gov.cn/ | 200，UTF-8，静态 HTML + JSONP，无登录/验证码 | https://czj.sh.gov.cn/zss/zfxx/zcfg/（政策检索）<br>https://czj.sh.gov.cn/zss/zfxx/xxgk/gkml/zcfg/gfxwj/（规范性文件） | `#ivs_content`（回退 `.article_content`） | API `date` + `attrs.fileNum`；详情 `#ivs_date` | JSONP `searchJquerysg`；HTML `^/zys_\d+/zcfg_\d+/zcfb_\d+/.*?/\d{8}/[0-9a-z]+\.html` | 无 RSS；有 JSONP 搜索接口 | 正文 HTML；部分 PDF/DOC；样例无附件 | `auto_json` | 可用；专项资金/补贴/政府采购优先用“政策检索”接口 |
| 3 | 上海市企业服务云 | https://www.ssme.sh.gov.cn/ | 302→200，UTF-8，React SPA；裸域 `ssme.sh.gov.cn` 为 404；API 公开 | https://shpolicy.ssme.sh.gov.cn/knowledge/#/home（政策知识库） | JSON `content`（HTML）+ `attachments[]`；申报通知用 `policyInfo` | `publishTime`；无独立文号字段 | API `policyDoc`；id `^ZZ\d+$`；前端 `#/detail2/{id}` | 无 RSS；有 JSON API | PDF/DOCX（`attachments[].filePath`）；正文 HTML 可提取 | `auto_json` | 可用；**覆盖国家部委+上海市+区级，聚合首选** |
| 4 | 中国政府网政策库 | https://sousuo.www.gov.cn/zcwjk/policyDocumentLibrary?q=&t=zhengcelibrary&orpro= | 200，UTF-8，Vue SPA；API 公开 | `GET https://sousuo.www.gov.cn/search-gov/data` | `#UCAP-CONTENT`（回退 `.pages_content`） | API `pubtimeStr` + `pcode`；详情元数据表 | `^https://www\.gov\.cn/zhengce/(zhengceku/)?\d{6}/content_\d+\.htm$` | 无 RSS；有 JSON API；另有 `zuixin/ZUIXINZHENGCE.json` | 正文 HTML；部分 PDF/DOC 附件 | `auto_json` | 可用；国家原文权威，适合做国家层基线 |
| 5 | 上海市政府政策发布 | https://www.shanghai.gov.cn/zhengce/list | 200，UTF-8，Vue SPA；API 公开 | `POST https://www.shanghai.gov.cn/gwk/policy/page`<br>`POST https://find.shanghai.gov.cn/search` | `POST https://www.shanghai.gov.cn/gwk/policy/detail` → `data.txt` | `publishDate`；`docType`+`docYear`+`docNo`；`indexNo` | 列表 `data.records[]`；详情 `?siteId=...&businessId=...` | 无 RSS；有 JSON 列表/搜索/详情接口 | `txt` HTML；`attaches[]`；`attrs.zwPDFUrl` | `auto_json` | 可用；**市级官方聚合最权威，首选** |

**一句话结论：**

- 5 个源全部可自动获取，`auto 5 / semi 0 / manual 0 / dead 0`。
- 三个聚合平台都可用：**企业服务云覆盖最广**（69,139 条政策文档 + 12,996 条申报通知，含国家部委/上海/区级），**上海政策发布最权威**（10,807 条，含市级/委办局/区级），**中国政府网政策库国家原文最权威**（合计 42,752 条）。
- 最推荐先接：**上海市政府政策发布** + **上海市企业服务云政策知识库**；前者保证官方口径，后者补足国家/区级广度。

## 二、逐源详情

### 1. 上海市人力资源和社会保障局

- 最终 URL：https://rsj.sh.gov.cn/
- HTTP 状态：200；`text/html; charset=utf-8`；静态 HTML；无登录、无验证码、未发现反爬。
- 列表页：
  - 规范性文件：https://rsj.sh.gov.cn/tgwgfx_17726/index.html
  - 其他文件：https://rsj.sh.gov.cn/tgwqt_17736/index.html
  - 职称专家：https://rsj.sh.gov.cn/tzczj_17410/index.html
  - 公示公告：https://rsj.sh.gov.cn/tgsgg_17341/index.html
  - 说明：主站“政策文件”入口 `/tzcwj_17653/index.html` 本身是空壳，实际内容在上述子栏目；只抓主入口会漏。
- 列表结构/选择器：
  - `table.control-table tbody tr`
  - `td:nth-child(1) a` → 标题、相对链接
  - `td:nth-child(2)` → 文号（如 `沪人社规〔2026〕23号`）
  - `td:nth-child(3)` → 生成/发布日期（`YYYY-MM-DD`）
  - `td:nth-child(4)` → 有效性截止日期
- 文章链接样例（3 条，含日期）：
  1. **上海市人力资源和社会保障局关于印发《中国（上海）自由贸易试验区及临港新片区实行劳务派遣经营许可告知承诺的试点办法》的通知**，2026-11-05，沪人社规〔2026〕23号 — https://rsj.sh.gov.cn/tldgx_17731/20261109/t0035_1444580.html
  2. **上海市人力资源和社会保障局 上海市财政局 上海市教育委员会关于延续实施一次性扩岗补助政策的通知**，2026-07-30，沪人社规〔2026〕17号 — https://rsj.sh.gov.cn/tjypx_17728/20261009/t0035_1444077.html
  3. **关于2026年度上海市正高级统计师职称评审工作的通知**，2026-10-27 — https://rsj.sh.gov.cn/tgjjszwpstz_17412/20261027/t0035_1444339.html
- 详情页正文选择器：
  - 标题：`#ivs_title`
  - 日期：`#ivs_date`（文本形如“发布时间：2026-11-05”）
  - 正文：`#ivs_content .TRS_Editor`（回退 `#ivs_content` / `.Article_content`）
  - 文号：详情页正文上方的独立 `span`（可正则 `沪人社规〔\d{4}〕\d+号`，或直接用列表 `td[2]`）
- 日期/文号提取：
  - 列表页最稳：`td[3]` 日期、`td[2]` 文号。
  - 详情页：`#ivs_date` 取日期；文号用 `沪人社规〔YYYY〕N号` 正则兜底。
- 分页：
  - `index.html` → `index_2.html` → … → `index_29.html`（规范性文件，29 页）
  - 其他文件 25 页；职称专家 52 页。
  - 页码写在页面内 `totalPage: N` 和 `index_'+i+'.html`，可直接构造，不依赖 JS。
- 附件：
  - 详情页有“点击下载”PDF，如 `https://rsj.sh.gov.cn/cmsres/...pdf`；同时正文已是 HTML，PDF 是重复件。
  - 正文可提取；PDF 可下载后抽文本，但不是必需。
- 反爬/JS：无 JS 渲染；无登录；无验证码。建议带普通浏览器 UA，控制频率。
- 更新频率：工作日更新；审计时规范性文件最新日期 2026-11-05（页面路径更新到 2026-11-09）、其他文件最新 2026-10-30、职称专家最新 2026-11-03。
- RSS/API/站内搜索：无 RSS；未发现公开 JSON API；页面含 `/search1/web/searchsuggest` 检索建议脚本，未作为主方案。
- 替代方案：
  - 人才/职称：`/tczj_17410/index.html`（职称专家）
  - 补贴公示：`/tgsgg_17341/index.html`（公示公告）
  - 落户/人才认定等个人事项多在“一网通办”，不在政策文件列表；需要另设关键词监控或人工。
- 结论：`auto_html`，可用。建议“规范性文件 + 其他文件 + 职称专家 + 公示公告”四列表组合，按关键词过滤，避免只抓政策文件漏掉职称/补贴公示。

**真实请求样例（已验证）：**

```text
GET https://rsj.sh.gov.cn/tgwgfx_17726/index.html
→ 200, text/html; charset=utf-8
→ 列表行：table.control-table tbody tr
→ 分页：index_2.html ... index_29.html
→ 详情：GET /tldgx_17731/20261109/t0035_1444580.html
→ 正文：#ivs_content .TRS_Editor；日期：#ivs_date；文号：沪人社规〔2026〕23号
```

### 2. 上海市财政局

- 最终 URL：https://czj.sh.gov.cn/
- HTTP 状态：200；`text/html; charset=utf-8`；静态 HTML；搜索接口为 JSONP；无登录、无验证码。
- 列表页：
  - 政策检索（最全）：https://czj.sh.gov.cn/zss/zfxx/zcfg/
  - 规范性文件：https://czj.sh.gov.cn/zss/zfxx/xxgk/gkml/zcfg/gfxwj/
  - 政策类文件：https://czj.sh.gov.cn/zss/zfxx/xxgk/gkml/zcfg/zclwj/
  - 政策解读：https://czj.sh.gov.cn/zss/zfxx/xxgk/gkml/zcfg/zcjd/
  - 注意：`/zys_8908/zcfg_8983/zcfb_8985/` 根路径返回模板错误（`Template not found ... json://`），不要把它当列表入口。
- 列表结构/选择器：
  - JSONP：`result[]`，每条 `{title, url, date, attrs.fileNum}`
  - HTML：`ul.uli14.pageList li a` + `span.listTime`（含“有效/日期”）
  - 政策检索 HTML 表：`table.table tbody tr`，列为信息名称/文号/发文日期
- 文章链接样例（3 条，含日期/文号）：
  1. **关于我市做好居民购房贷款贴息政策有关工作的通知**，2026-11-04，沪财金〔2026〕031号 — https://czj.sh.gov.cn/zys_8908/zcfg_8983/zcfb_8985/swjj_9034/20261104/78cae9dc2d794beb8593685b06ae445a.html
  2. **关于聘用沈元科等1492人为本市政府采购评审专家的通知**，2026-10-14，沪财采〔2026〕23号 — https://czj.sh.gov.cn/zys_8908/zcfg_8983/zcfb_8985/zfcg_9033/20261014/xxfboswf0000003850.html
  3. **关于印发《上海市采购人履行政府采购主体责任指导规范》的通知**，2026-10-08，沪财采〔2026〕22号 — https://czj.sh.gov.cn/zys_8908/zcfg_8983/zcfb_8985/zfcg_9033/20261008/xxfboswf0000003844.html
- 详情页正文选择器：
  - 标题：`#ivs_title`
  - 日期/文号/发文机关：`#ivs_date`，文本形如“印发日期：2026-07-31 | 文号：沪财发〔2026〕5号 | 发文机关：…”
  - 正文：`#ivs_content`（回退 `.article_content`）
  - 有效性/索取号/内容描述：`#neirong`
- 日期/文号提取：
  - 首选 JSONP：`date` 字段 + `attrs.fileNum`。
  - 详情兜底：`#ivs_date` 文本正则 `印发日期：(\d{4}-\d{2}-\d{2}).*?文号：([^|]+)`。
- 分页：
  - JSONP：`page` / `size`；返回 `pagination.total/totalPages/current/size`。
  - 政策检索 HTML：`index_2.html` … `index_1156.html`（1156 页）。
  - 规范性文件 HTML：14 页；政策类文件：134 页。
  - **注意**：JSONP 的 `pagination.total` 为 `10000`（1000 页），而 HTML 政策检索有 1156 页，说明 API 总数被截断在 10000；历史全量优先用 HTML 分页或按日期分段。
- 附件：
  - 正文多数为 HTML，可直接提取。
  - 部分文件正文内有 PDF/DOC 附件链接；样例（契税延期通知）无附件。附件不是主要载体。
- 反爬/JS：无 JS 渲染；搜索接口是 `text/javascript;charset=utf-8` 的 JSONP，需去掉外层 `(...)` 再 `json.loads`；无 token。
- 更新频率：日更；审计时最新政策日期 2026-11-05（政策检索首页）。
- RSS/API/站内搜索：无 RSS；有 JSONP 搜索接口；站内搜索即“政策检索”页面。
- 替代方案：
  - JSONP 失效时，用 `政策检索` 的 `index_N.html` 或 `规范性文件/政策类文件` 的 `index_N.html` 直接解析 HTML。
  - 政府采购可单独盯 `zfcg_9033` 子栏目。
- 结论：`auto_json`，可用。优先用“政策检索”JSONP（一次覆盖规范性文件/政策类文件/采购/债券等），比逐栏目 HTML 更全；注意 10000 条上限和 JSONP 解析。

**真实请求样例（已验证）：**

```text
GET https://ss.shanghai.gov.cn/shczjs/searchJquerysg
    ?firstGroup=政策法规&contentScope=1&page=1&size=10
→ 200, text/javascript;charset=utf-8
→ 响应：( {"result":[{"title":"...","url":"https://czj.sh.gov.cn/...","date":"2026-11-05","attrs":{"fileNum":"沪财库〔2026〕35号"}},...],
          "pagination":{"total":10000,"totalPages":1000,"current":1,"size":10}} )
→ 解析：去首尾括号 → json.loads
```

### 3. 上海市企业服务云

- 最终 URL：https://www.ssme.sh.gov.cn/（`http://` 会 302 到 `https://`；裸域 `https://ssme.sh.gov.cn/` 返回 404，必须带 `www`）
- HTTP 状态：302→200；`text/html;charset=UTF-8`；React SPA；API 公开；无登录、无验证码。
- 列表页：
  - 政策知识库（人看）：https://shpolicy.ssme.sh.gov.cn/knowledge/#/home
  - 政策文档 API（程序）：`POST https://shpolicy.ssme.sh.gov.cn/governmentCloudApi/chatSNet/policyDoc`
  - 申报通知 API：`POST https://shpolicy.ssme.sh.gov.cn/governmentCloudApi/chatSNet/policy`
  - 说明：旧入口 `https://www.ssme.sh.gov.cn/policy/knowledge!knowledgeBase.do` 已 404；不要用旧 Action。
- 列表结构/选择器：
  - JSON：`data.respData.dataList[]`
  - 政策文档字段：`name`、`publishTime`、`department`、`area`、`newsCategory`、`originalURL`、`content`、`attachments`、`id`、`policyEffectiveness`
  - 申报通知字段：`name`、`policyType`、`informationSource`、`startDate`、`endDate`、`applicationStatus`、`industryType`、`projectType`、`announcements`、`condition`、`material`、`id`
- 文章链接样例（3 条，含日期）：
  1. **关于农业领域机器人典型应用场景名单的公示**，2026-10-14，工业和信息化部 — https://shpolicy.ssme.sh.gov.cn/knowledge/#/detail2/ZZ47214858（原文：https://www.miit.gov.cn/zwgk/wjgs/art/2026/art_34d83176aedd4c29a096b5ff7e181962.html）
  2. **关于发布2026年度国家自然科学基金深圳机器人联合基金重大专项项目指南的通告**，2026-09-29，国家自然科学基金委员会 — https://shpolicy.ssme.sh.gov.cn/knowledge/#/detail2/ZZ47102099（原文：https://www.nsfc.gov.cn/p1/3381/2824/143111.html）
  3. **上海市经济信息化委关于组织开展农业领域机器人典型应用场景遴选工作的通知**，2026-07-08，上海市经济和信息化委员会 — https://shpolicy.ssme.sh.gov.cn/knowledge/#/detail2/ZZ46615115（原文：https://www.sheitc.sh.gov.cn/cyfz/20260708/5e6e9bcf1c424726bd27df30e6d88e54.html）
- 详情页正文选择器：
  - 程序：直接用列表返回的 `content`（HTML）；附件用 `attachments[]`。
  - 申报通知详情：`GET /governmentCloudApi/chatSNet/policyInfo?policyId={id}&type=申报通知` → `data.respData.dataList[0]`，含 `content`、`originalURL`、`publishTime`。
  - 人看页面：`https://shpolicy.ssme.sh.gov.cn/knowledge/#/detail2/{id}`（SPA，正文以 API 为准）。
- 日期/文号提取：
  - 日期：`publishTime`（`YYYY-MM-DD HH:mm:ss`）。
  - 文号：**无独立字段**；需从 `name`/`content` 正则提取（如 `沪经信规〔2026〕N号`），或回源 `originalURL`。
- 分页：
  - `pageNum` / `pageSize`；`data.respData.total` 为总数。
  - 政策文档：69,139 条（审计时）；申报通知：12,996 条。
  - 支持 `name`、`area`、`department` 等过滤参数（`name=机器人` 返回 140 条）。
- 附件：
  - `attachments[]`，字段 `fileName`、`filePath`、`mobileFilePath`；类型见 PDF/DOCX。
  - 正文 `content` 为 HTML，可直接提取；附件可下载后抽文本。
- 反爬/JS：页面是 React SPA，但接口无 token、无登录即可读；政策匹配/申报等业务入口需要“一网通办”登录，政策知识库列表/正文不需要。
- 更新频率：日更；审计时列表首条 `publishTime` 为 2026-11-22（疑未来日期，需清洗），正常最新约 2026-11-06。
- RSS/API/站内搜索：无 RSS；有 JSON API；站内搜索由政策知识库自身提供。
- 替代方案：
  - 只盯申报通知时用 `/chatSNet/policy`（含申报开始/截止、条件、材料、政策原文链接）。
  - 旧 HTML 入口已死，不要回退到 `knowledge!knowledgeBase.do`。
- 结论：`auto_json`，可用，**本组最强聚合源**。它同时覆盖国家部委、上海市、区级，且列表直接带正文和附件；缺点是内容来源含“查策网”聚合，需回源校验，且存在个别未来日期（如 2026-11-22）。

**真实请求样例（已验证）：**

```text
POST https://shpolicy.ssme.sh.gov.cn/governmentCloudApi/chatSNet/policyDoc
Content-Type: application/json
{"pageNum":1,"pageSize":5}

→ 200 application/json
→ data.respData.total = "69139"
→ data.respData.dataList[0]:
   {
     "name": "关于2026年度奉贤区企业技术改造专项验收（第二批）的通知",
     "publishTime": "2026-11-22 00:00:00",
     "department": "奉贤区经济委员会",
     "area": "上海市",
     "newsCategory": "政策法规",
     "originalURL": "https://...",
     "content": "<p>...</p>",
     "attachments": [{"fileName":"...pdf","filePath":"http://single.ssme.sh.gov.cn/..."}],
     "id": "ZZ47269567"
   }
```

```text
POST https://shpolicy.ssme.sh.gov.cn/governmentCloudApi/chatSNet/policy
{"pageNum":1,"pageSize":3,"area":"上海市"}

→ total = "1532"（上海市申报通知）
→ 记录含 name/policyType/informationSource/startDate/endDate/applicationStatus/announcements
```

### 4. 中国政府网政策库

- 最终 URL：https://sousuo.www.gov.cn/zcwjk/policyDocumentLibrary?q=&t=zhengcelibrary&orpro=
- HTTP 状态：200；`text/html; charset=utf-8`；Vue SPA；API 公开；无登录、无验证码。
- 列表页：
  - 人看：上述政策文件库页面。
  - 程序：`GET https://sousuo.www.gov.cn/search-gov/data`
  - 备选（最新政策滚动 JSON）：`https://www.gov.cn/zhengce/zuixin/ZUIXINZHENGCE.json`（1,116 条，字段 `TITLE/SUB_TITLE/URL/DOCRELPUBTIME`，无文号）。
- 列表结构/选择器：
  - JSON：`searchVO.catMap.gongwen.listVO[]`（国务院文件）
  - `searchVO.catMap.bumenfile.listVO[]`（部门文件）
  - `searchVO.catMap.otherfile.listVO[]`（其他）
  - `searchVO.catMap.gongbao.listVO[]`（公报）
  - **注意**：顶层 `searchVO.totalCount` 为 0，实际总数看各 `catMap.*.totalCount`。
- 文章链接样例（3 条，含日期/文号）：
  1. **国务院办公厅关于适应人工智能技术发展助力构建就业友好型发展方式的意见**，2026-10-23，国办发〔2026〕29号 — https://www.gov.cn/zhengce/zhengceku/202610/content_7084108.htm
  2. **国务院关于深入实施“人工智能+”行动的意见**，2025-08-26，国发〔2025〕11号 — https://www.gov.cn/zhengce/zhengceku/202508/content_7037862.htm
  3. **工业和信息化部关于印发《“人工智能+软件”专项行动实施方案》的通知**，2026-09-11，工信部信发〔2026〕209号 — https://www.gov.cn/zhengce/zhengceku/202609/content_7080773.htm
- 详情页正文选择器：
  - 正文：`#UCAP-CONTENT`（回退 `.pages_content`）
  - 标题：`<title>` 去掉 `_国务院文件_中国政府网` 后缀
  - 元数据表：`发文机关：` / `成文日期：` / `发文字号：` / `发布日期：` 对应的 `<td>`
- 日期/文号提取：
  - 列表 API：`pubtimeStr`（`YYYY.MM.DD`）+ `pcode`（文号）+ `puborg`（发文机关）。
  - 详情：元数据表取“发文字号/发布日期/成文日期”。
- 分页：
  - `p`（从 1 开始）/ `n`（每页条数）；响应各 `catMap` 分页。
  - 审计时总量：国务院文件 6,229；部门文件 12,820；其他 8,637；公报 15,066。
- 附件：
  - 正文 HTML 可提取；部分文件在 `#UCAP-CONTENT` 内有 PDF/DOC 附件链接。
  - 附件不是主载体，正文通常完整。
- 反爬/JS：SPA 页面需要 JS；API 不需要。无 token、无登录。
- 更新频率：日更；审计时最新发布日期 2026-11-10。
- RSS/API/站内搜索：无 RSS；有 JSON API；站内搜索由 `search-gov/data` 提供；另有最新政策静态 JSON。
- 替代方案：
  - 只要“最新政策”时用 `ZUIXINZHENGCE.json`，轻量、稳定，但无文号和部门分类。
  - 需要按部委筛选时，先抓取后用 `puborg` 客户端过滤；`bmfl` 参数虽出现在前端查询对象中，本次未单独验证，先不作为必选方案。
- 结论：`auto_json`，可用。国家层原文最权威，适合做“国家政策基线”；搜索参数已验证可检索“人工智能”，返回国务院/部门/其他/公报四类。

**真实请求样例（已验证）：**

```text
GET https://sousuo.www.gov.cn/search-gov/data
    ?t=zhengcelibrary
    &q=人工智能
    &timetype=&mintime=&maxtime=
    &sort=score&sortType=1&searchfield=title
    &pcodeJiguan=&childtype=&subchildtype=&tsbq=&pubtimeyear=
    &puborg=&pcodeYear=&pcodeNum=&filetype=
    &p=1&n=3&inpro=&bmfl=&dup=&orpro=

→ 200 application/json
→ code=200
→ searchVO.catMap.gongwen.totalCount=3
→ listVO[0] = {
     "title":"国务院办公厅关于适应<em>人工智能</em>技术发展助力构建就业友好型发展方式的意见",
     "pubtimeStr":"2026.10.23",
     "pcode":"国办发〔2026〕29号",
     "puborg":"国务院办公厅",
     "url":"https://www.gov.cn/zhengce/zhengceku/202610/content_7084108.htm"
   }
```

### 5. 上海市政府政策发布

- 最终 URL：https://www.shanghai.gov.cn/zhengce/list
- HTTP 状态：200；`text/html; charset=utf-8`；Vue SPA；API 公开；无登录、无验证码。
- 列表页/搜索页：
  - 列表 API：`POST https://www.shanghai.gov.cn/gwk/policy/page`，JSON `{"pageNo":1,"pageSize":10}`
  - 搜索 API：`POST https://find.shanghai.gov.cn/search`，`Content-Type: text/plain`，body `{"q":"人工智能","page":1,"size":10}`
  - 详情 API：`POST https://www.shanghai.gov.cn/gwk/policy/detail`，JSON `{"siteId":"...","businessId":"..."}`
- 列表结构/选择器：
  - 列表：`data.records[]`，字段 `title`、`publishDate`、`siteId`、`businessId`、`docType`、`docYear`、`docNo`、`indexNo`、`attrs.agency`、`attrs.zwPDFUrl`
  - 搜索：`data.resultList[]`，字段同上，另有 `summary`、`titleHl`、`contentHl`
  - **搜索参数坑**：`/gwk/policy/page` 的 `q`、`siteCategories` 参数会被忽略（返回总数不变）；关键词检索必须走 `find.shanghai.gov.cn/search`。
- 文章链接样例（3 条，含日期）：
  1. **上海市经济和信息化委员会关于印发《上海市加快推动人工智能赋能工业服务业高质量发展行动方案（2027-2028年）》的通知**，2026-10-16 — https://www.shanghai.gov.cn/zhengce/detail?siteId=0020&businessId=60be152d6aa74cc7a4f91ce0504c4d82
  2. **上海市经济信息化委关于组织开展人工智能应用服务商征集工作的通知**，2026-09-11 — https://www.shanghai.gov.cn/zhengce/detail?siteId=0020&businessId=efa1c634559c44d7a61e9400a63acdb8
  3. **上海市市场监督管理局 上海市经济和信息化委员会 上海市科学技术委员会关于印发《上海市人工智能标准体系建设指南（2026—2028年）》的通知**，2026-07-15 — https://www.shanghai.gov.cn/zhengce/detail?siteId=0019&businessId=2c984a729eef30f0019f88d8454e5589
  - 说明：以上为前端 SPA 路由，抽样验证 200；正文以 `detail` API 返回的 `data.txt` 为准。
- 详情页正文选择器：
  - JSON：`data.txt`（HTML 正文）
  - 附件：`data.attaches[]`（`name`/`path`）
  - PDF：`data.attrs.zwPDFUrl`
  - 元数据：`data.title`、`data.publishDate`、`data.docType`、`data.docYear`、`data.docNo`、`data.indexNo`、`data.effectiveFlag`、`data.attrs.agency`
- 日期/文号提取：
  - 日期：`publishDate`（`YYYY-MM-DD HH:mm:ss`）。
  - 文号：`docType` + `docYear` + `docNo`（如 `沪经信生` + `2026` + `640` → `沪经信生〔2026〕640号`）。
  - 索引号：`indexNo`。
- 分页：
  - `pageNo` / `pageSize`；响应 `data.totalCount`、`data.totalPage`。
  - 审计时：`pageSize=5` → `totalPage=2163`，`totalCount=10807`（约 1.08 万条）。
  - 搜索 API：`page` / `size`；`q=人工智能` → `totalHits=1195`。
- 附件：
  - `attaches[]` 给出附件名和路径；`attrs.zwPDFUrl` 是正文 PDF。
  - `txt` 为 HTML 正文，可直接提取；PDF 可下载后抽文本。
- 反爬/JS：SPA 页面需要 JS；三个 API 不需要。搜索接口用 `text/plain` 发 JSON，不是常规 `application/json`，不要发错 Content-Type。
- 更新频率：日更；审计时最新 `publishDate` 为 2026-11-05（列表 `displayDate` 到 2026-11-10）。
- RSS/API/站内搜索：无 RSS；有列表/搜索/详情 JSON API；站内搜索由 `find.shanghai.gov.cn/search` 提供。
- 替代方案：
  - 只取最新政策：`/gwk/policy/page` 按 `pageNo=1` 拉取，按 `publishDate` 截断。
  - 关键词检索：优先 `find.shanghai.gov.cn/search`，已验证 `q=人工智能` 返回 1,195 条。
  - 注意：列表 API 的 `siteIdList`/`siteType` 过滤不稳定（`siteType=2` 仍混入其他 siteId；`siteType=3` 未严格生效），**不要依赖服务端分类过滤，抓回后按 `siteId`/`attrs.agency` 客户端过滤**。
- 结论：`auto_json`，可用，**市级官方聚合首选**。数据含市级政府、委办局、区级，字段规范，正文/PDF/附件齐全；唯一坑是列表分类过滤不可靠，需客户端过滤。

**真实请求样例（已验证）：**

```text
POST https://www.shanghai.gov.cn/gwk/policy/page
Content-Type: application/json
{"pageNo":1,"pageSize":5}

→ 200 application/json;charset=UTF-8
→ data.totalCount = 10807, data.totalPage = 2163
→ data.records[0] = {
     "title":"上海市教育考试院关于印发《2027年上海市普通高校春季考试招生实施办法》的通知",
     "publishDate":"2026-11-05 08:48:45",
     "siteId":"0113",
     "businessId":"806789172e2a45428d7f3468cd40e66f",
     "docType":"沪教考院高招",
     "docYear":"2026",
     "docNo":"24",
     "indexNo":"022026—06",
     "attrs":{"agency":"上海市教育考试院","zwPDFUrl":"/gwk/resource/file?..."}
   }
```

```text
POST https://find.shanghai.gov.cn/search
Content-Type: text/plain
{"q":"人工智能","page":1,"size":10}

→ 200 application/json
→ data.totalHits = "1195"
→ data.resultList[0] = {
     "title":"上海市经济和信息化委员会关于印发《上海市加快推动人工智能赋能工业服务业高质量发展行动方案（2027-2028年）》的通知",
     "publishDate":"2026-10-16 12:02:45",
     "siteId":"0020",
     "businessId":"60be152d6aa74cc7a4f91ce0504c4d82"
   }
```

```text
POST https://www.shanghai.gov.cn/gwk/policy/detail
Content-Type: application/json
{"siteId":"0020","businessId":"60be152d6aa74cc7a4f91ce0504c4d82"}

→ 200 application/json
→ data.title = "上海市经济和信息化委员会关于印发《上海市加快推动人工智能赋能工业服务业高质量发展行动方案（2027-2028年）》的通知"
→ data.docType = "沪经信生", data.docYear = "2026", data.docNo = "640"
→ data.publishDate = "2026-10-16 12:02:45"
→ data.txt = "<p>有关单位：</p> ..."（4,749 字符）
→ data.attaches = null
```

## 三、可用的 sources.yaml 片段

> 以下字段均已实测；`enabled: false` 保持项目“审计后再开”的约定。  
> `adapter` / `api` 为本次审计新增字段，合并时可按脚本实际 schema 调整。

```yaml
sources:
  # ---------- 上海补充（P1） ----------
  - name: 上海市人社局·政策文件
    level: 上海市
    type: html
    adapter: auto_html
    url: https://rsj.sh.gov.cn/
    section: 政策文件
    list_url: https://rsj.sh.gov.cn/tgwgfx_17726/index.html
    extra_list_urls:
      - https://rsj.sh.gov.cn/tgwqt_17736/index.html
      - https://rsj.sh.gov.cn/tzczj_17410/index.html
      - https://rsj.sh.gov.cn/tgsgg_17341/index.html
    link_pattern: '^/t[a-z]+_\d+/\d{8}/(t\d{5}_\d+|[0-9a-f]{32})\.html$'
    date_from_url: false
    keywords: ["人才", "职称", "落户", "补贴", "培训", "技能", "事业单位", "博士后"]
    frequency: daily
    priority: P1
    source_tier: L1
    enabled: false
    notes: "政策文件主入口是空壳；实际抓规范性文件/其他文件/职称专家/公示公告四个列表。列表 table.control-table，详情 #ivs_content .TRS_Editor。"

  - name: 上海市财政局·政策检索
    level: 上海市
    type: json
    adapter: auto_json
    url: https://czj.sh.gov.cn/
    section: 政策检索
    list_url: https://czj.sh.gov.cn/zss/zfxx/zcfg/
    api:
      url: https://ss.shanghai.gov.cn/shczjs/searchJquerysg
      method: GET
      params:
        firstGroup: 政策法规
        contentScope: 1
        page: 1
        size: 10
      response_format: jsonp
    link_pattern: '^https://czj\.sh\.gov\.cn/zys_\d+/zcfg_\d+/zcfb_\d+/.*?/\d{8}/[0-9a-z]+\.html'
    date_from_url: false
    keywords: ["专项资金", "补贴", "政府采购", "贴息", "产业基金", "中小微", "政府采购"]
    frequency: daily
    priority: P1
    source_tier: L1
    enabled: false
    notes: "JSONP 需去外层括号；pagination.total 疑似上限 10000，历史全量按日期分段或用栏目 HTML 分页补齐。政策发布根路径会报模板错误，勿用。"

  - name: 上海市企业服务云·政策知识库
    level: 上海市
    type: json
    adapter: auto_json
    url: https://www.ssme.sh.gov.cn/
    section: 政策知识库
    list_url: https://shpolicy.ssme.sh.gov.cn/knowledge/#/home
    api:
      url: https://shpolicy.ssme.sh.gov.cn/governmentCloudApi/chatSNet/policyDoc
      method: POST
      body:
        pageNum: 1
        pageSize: 20
    extra_api:
      declaration: https://shpolicy.ssme.sh.gov.cn/governmentCloudApi/chatSNet/policy
      detail: https://shpolicy.ssme.sh.gov.cn/governmentCloudApi/chatSNet/policyInfo
    link_pattern: '^ZZ\d+$'
    date_from_url: false
    keywords: ["人工智能", "机器人", "具身智能", "专精特新", "免申即享", "技改", "补贴", "人才"]
    frequency: daily
    priority: P1
    source_tier: L1
    enabled: false
    notes: "覆盖国家部委+上海市+区级；列表直接返回 content HTML 和 attachments，无需再请求详情。裸域 ssme.sh.gov.cn 为 404，必须用 www。聚合内容含查策网来源，需回源 originalURL 校验。"

  # ---------- 政策聚合（P1，优先接） ----------
  - name: 中国政府网·政策文件库
    level: 国家
    type: json
    adapter: auto_json
    url: https://sousuo.www.gov.cn/zcwjk/policyDocumentLibrary?q=&t=zhengcelibrary&orpro=
    section: 国务院政策文件库
    list_url: https://sousuo.www.gov.cn/search-gov/data
    api:
      url: https://sousuo.www.gov.cn/search-gov/data
      method: GET
      params:
        t: zhengcelibrary
        q: ""
        p: 1
        n: 10
        sort: score
        sortType: 1
        searchfield: title
    link_pattern: '^https://www\.gov\.cn/zhengce/(zhengceku/)?\d{6}/content_\d+\.htm$'
    date_from_url: false
    keywords: ["人工智能", "机器人", "具身智能", "智能制造", "数据要素", "专精特新", "标准"]
    frequency: daily
    priority: P1
    source_tier: L1
    enabled: false
    notes: "顶层 totalCount 为 0，实际总数看 searchVO.catMap.{gongwen,bumenfile,otherfile,gongbao}.totalCount。详情正文 #UCAP-CONTENT；最新政策可用 /zhengce/zuixin/ZUIXINZHENGCE.json 兜底。"

  - name: 上海市政府·政策发布
    level: 上海市
    type: json
    adapter: auto_json
    url: https://www.shanghai.gov.cn/zhengce/list
    section: 政策发布
    list_url: https://www.shanghai.gov.cn/gwk/policy/page
    api:
      list:
        url: https://www.shanghai.gov.cn/gwk/policy/page
        method: POST
        body:
          pageNo: 1
          pageSize: 20
      search:
        url: https://find.shanghai.gov.cn/search
        method: POST
        content_type: text/plain
        body:
          q: "人工智能"
          page: 1
          size: 10
      detail:
        url: https://www.shanghai.gov.cn/gwk/policy/detail
        method: POST
        body:
          siteId: "0020"
          businessId: "60be152d6aa74cc7a4f91ce0504c4d82"
    link_pattern: '^https://www\.shanghai\.gov\.cn/zhengce/detail\?siteId=\d+&businessId=[0-9a-zA-Z_-]+$'
    date_from_url: false
    keywords: ["人工智能", "机器人", "具身智能", "专精特新", "技术改造", "专项资金", "补贴", "人才"]
    frequency: daily
    priority: P1
    source_tier: L1
    enabled: false
    notes: "列表 siteIdList/siteType 过滤不稳定，抓回后按 siteId/attrs.agency 客户端过滤；搜索接口 Content-Type 必须 text/plain。详情 data.txt 为 HTML，attaches[]/attrs.zwPDFUrl 为附件。"
```

## 四、建议

- **先接：**
  1. **上海市政府政策发布**（`auto_json`）：官方口径、字段最规范、含市级/委办局/区级，详情有 HTML 正文 + PDF + 附件；先用 `pageNo/pageSize` 拉最新，按 `publishDate` 截断增量，再用 `find.shanghai.gov.cn/search` 做关键词补漏。
  2. **上海市企业服务云政策知识库**（`auto_json`）：69,139 条政策文档 + 12,996 条申报通知，覆盖国家部委/上海/区级，列表直接带正文和附件；适合做“广度兜底”和“申报截止提醒”。
- **第二批：**
  - **中国政府网政策库**：国家原文权威，适合给国家层政策做基线；可与 ssme 的国家部委条目互相校验。
  - **上海市财政局**：专项资金、补贴、政府采购的官方原文；JSONP 接口一次覆盖全部政策检索，注意 10000 条上限。
  - **上海市人社局**：人才、职称、补贴、公示公告；政策文件列表是静态 HTML，最稳，但要四个子列表组合，避免漏职称/公示。
- **暂缓：**
  - 没有“完全不可自动”的源；`semi/manual/dead` 均为 0。
  - 仅两类场景需人工/登录：企业服务云的“政策匹配/申报”需要一网通办登录；人社局“落户/人才认定”个人事项多在一网通办，不在公开政策列表。
- **需要人工：**
  - 无强制人工源；建议人工抽查 ssme 聚合条目的 `originalURL` 与日期（审计时发现个别 `publishTime` 为未来日期，如 2026-11-22）。
  - 财政局 JSONP 的 `pagination.total=10000` 是疑似上限，历史全量归档时需人工确认是否漏检。
- **聚合平台可用性结论：**
  - **可用，且应优先于单部门站。** 三个聚合平台各有侧重：
    - 企业服务云：覆盖最广（国家+上海+区级，69,139 条政策文档），正文/附件最全；
    - 上海政策发布：官方市级聚合最权威（10,807 条），字段规范、详情 API 稳定；
    - 中国政府网：国家原文最权威（42,752 条），适合国家层基线。
  - 建议合并策略：以“上海政策发布 + 企业服务云”为主，`gov.cn` 补国家原文，`czj/rsj` 补专项资金与人才职称；同一政策用“标题 + 文号 + 正文哈希”去重，优先保留官方原文链接。
  - 稳定性风险：上述 JSON/JSONP 接口均为前端内部接口，非公开文档承诺；虽本次实测稳定，仍建议加“状态码/字段缺失/总数突变”告警，并保留 HTML 列表页兜底。
