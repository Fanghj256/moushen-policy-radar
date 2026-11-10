# 信源审计 · 国家部委

> 审计日期：2026-11-10
> 审计人：subagent（信源审计）
> 口径：只验证公开页面；不登录、不绕验证码；每站请求不超过 20 次，间隔 0.5–1 秒。
> 范围：任务中的 6 个信源，按 7 个站点分列（市场监管总局、国家标准委分开审计）。

## 一、结论总表

| # | 信源 | 最终 URL | 可达性 | 列表页 | 详情页方案 | 日期来源 | 文章链接正则/API | RSS/API | 附件 | 建议 adapter | 结论 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 工业和信息化部 | https://www.miit.gov.cn/ | 200；UTF-8；静态+JSON | /zwgk/zcwj/wjfb/tz/index.html（通知）<br>/zwgk/zcwj/wjfb/index.html（文件发布） | 静态 HTML；`#con_con`；标题 `meta[name=ArticleTitle]` | 列表 `span.fr`；详情 `meta[name=PubDate]` + `div.cmain` | `art_[0-9a-f]{32}\.html`；jpaas `/api-gateway/jpaas-publish-server/front/page/build/unit` | 有 JSON 列表接口；无 RSS；站内搜索 `/search/wjfb.html` | PDF/DOC；正文 HTML 可提取 | `miit_jpaas` | `auto_json` |
| 2 | 科学技术部 | https://www.most.gov.cn/index.html | 200；实际 UTF-8（响应头无 charset）；静态；偶发超时 | /tztg/（通知通告）<br>/xxgk/xinxifenlei/fdzdgknr/fgzc/（法规政策）<br>https://service.most.gov.cn/kjjh_tztg/（重点研发） | 部委站 `.trs_editor_view`；service `.article-body` | 部委站 `.details`；service `.news_content_box` 的“发布时间” | `t\d{8}_\d+\.html`；service `/kjjh_tztg_all/\d{8}/\d+\.html` | 无 RSS/JSON；静态 HTML；站内搜索未验证 | DOC/PDF；正文 HTML 可提取 | `most_html` | `auto_html` |
| 3 | 国家数据局 | https://www.nda.gov.cn/sjj/index_pc.html | 200；UTF-8；静态 | /sjj/zwgk/tzgg/list/index_pc_1.html（通知公告）<br>/sjj/zwgk/zcfb/list/index_pc_1.html（政策发布） | 静态 HTML；`.detail .article` | 列表 `li span`；详情 `.detail`；URL 含 `yyyyMMdd` | `/\d{4}/20\d+_pc\.html` | 无 RSS/JSON；静态 HTML；站内搜索未验证 | PDF；正文 HTML 可提取 | `nda_html` | `auto_html` |
| 4 | 中央网信办 | https://www.cac.gov.cn/ | 200；UTF-8；静态+JSON | /wxzw/zcfg/A093703index_1.htm（政策法规）<br>/yaowen/wxyw/A093602index_1.htm（网信要闻，含备案公告） | 静态 HTML；`#BodyLabel` | 列表 `.times`；JSON `pubtime`；详情 `div.main` | `/\d{4}-\d{2}/\d{2}/c_\d+\.htm`；POST `/cms/JsonList` | 有 JSON 接口；无 RSS；站内搜索 `search.cac.gov.cn` | 少；备案明细在 beian.cac.gov.cn | `cac_json` | `auto_json` |
| 5 | 市场监管总局 | https://www.samr.gov.cn/ | 200；UTF-8；静态+JSON | /zw/zjwj/index.html（总局文件） | 静态 HTML；`.Three_xilan_07` | 列表 `li.nav04Left02_contenttime`；详情 `.cwrqcon` / `.fbrqcont` | `art_[0-9a-f]{32}\.html`；jpaas `build/unit` | 有 JSON 接口；无 RSS；法规库 `sjfg.samr.gov.cn` | PDF；正文 HTML 可提取 | `samr_jpaas` | `auto_json` |
| 6 | 国家标准化管理委员会 | https://www.sac.gov.cn/ | 200；UTF-8；静态+JSON | /xw/tzgg/index.html（通知公告）<br>/xw/zqyj/index.html（征求意见） | 静态 HTML；`#content1` | 列表 `div.lr`；详情 `.dattr .t` | `art_[0-9a-f]{32}\.html`；jpaas `build/unit` | 有 JSON 接口；无 RSS；标准公告 `std.samr.gov.cn/noc` | PDF/标准文本；正文 HTML 可提取 | `sac_jpaas` | `auto_json` |
| 7 | 国家知识产权局 | https://www.cnipa.gov.cn/ | 200；UTF-8；gzip；静态+script 内嵌 | /col/col74/index.html（公告）<br>/col/col75/index.html（通知） | 静态 HTML；`.article-content.cont` | 列表 `<span>`；详情 `.article-info`；meta `pubdate` | `/art/\d{4}/\d{1,2}/\d{1,2}/art_(74\|75)_\d+\.html` | 无 RSS/JSON；jpage `dataproxy.jsp` 分页 | PDF 为主；正文 HTML 多为摘要，PDF 可抽文本 | `cnipa_regex` | `semi` |

结论枚举：`auto_html` / `auto_json` / `auto_rss` / `semi` / `manual` / `dead`。

## 二、逐源详情

### 1. 工业和信息化部（MIIT）

- 最终 URL：`https://www.miit.gov.cn/`（200）。`/zwgk/zcwj/` 会 JS 跳转到 `/search/wjfb.html`，真正栏目页是 `https://www.miit.gov.cn/zwgk/zcwj/wjfb/tz/index.html`。
- HTTP 状态：200；`text/html; charset=utf-8`；无登录、无验证码。
- 列表页：
  - 通知：`https://www.miit.gov.cn/zwgk/zcwj/wjfb/tz/index.html`
  - 文件发布：`https://www.miit.gov.cn/zwgk/zcwj/wjfb/index.html`
  - 子站：科技司 `/jgsj/kjs/index.html`、高新技术司 `/jgsj/gxjss/index.html`、装备工业一司 `/jgsj/zbgyys/index.html`（均 200，静态 HTML）
- 列表结构/选择器：栏目页只有骨架，真实列表由 `div.pagination` 的 `queryData` 调 `GET https://www.miit.gov.cn/api-gateway/jpaas-publish-server/front/page/build/unit`，返回 `{success:true, code:"200", data:{html:"..."}}`。HTML 片段结构为 `li.cf > a.fl` + `span.fr`，24 条/页，`count="2769"`。更新频率：最近 10 条为 2026-11-08、11-06、11-03、10-23、10-21、10-19、10-16、10-15、10-14、10-13，约 2–3 条/周。
- 文章链接样例（3 条，含日期）：
  1. 2026-11-08｜关于公布2026年“服务企业在基层”典型案例的通知｜https://www.miit.gov.cn/zwgk/zcwj/wjfb/tz/art/2026/art_fbbcd7f74c6b458f979bc69fd0078993.html
  2. 2026-11-06｜工业和信息化部办公厅关于加强智能体终端设备进网管理的通知｜https://www.miit.gov.cn/zwgk/zcwj/wjfb/tz/art/2026/art_bc3e3e4c3fa84ca2a1c14ff1067ab844.html
  3. 2026-09-11｜工业和信息化部关于印发《“人工智能+软件”专项行动实施方案》的通知｜https://www.miit.gov.cn/zwgk/zcwj/wjfb/tz/art/2026/art_49783ce685f042029111c8b6e94f0f30.html
- 详情页正文选择器：`#con_con`（`div.ccontent`）；正文含文号；标题取 `meta[name=ArticleTitle]`。
- 日期/文号提取：列表取 `span.fr`；详情取 `meta[name=PubDate]`（如 `2026-11-09 09:03`）和 `div.cmain` 内的“发文字号 / 成文日期 / 发布日期”（实测：工信厅运行函〔2026〕530号 / 2026-11-03 / 2026-11-08）。
- 分页：API 的 `paramJson` 参数，格式 `{"pageNo":2,"pageSize":24}`；已实测 `pageNo=2` 返回 2026-09 之前文章，`pageNo` 生效。
- 附件：正文内的 PDF/DOC 链接；正文 HTML 完整，附件可下载后抽文本。
- 反爬/JS：列表必须走 API，详情静态；无验证码。有站内搜索 `/search/wjfb.html?websiteid=110000000000000&tpl=14&category=51`；未发现 RSS。
- 替代方案：API 失效时用 Playwright 渲染栏目页；或抓“政策文件”首页前 4 条兜底。子站（科技司/高新/装备一司）为静态 HTML，可作为补充，不必单独建 adapter。
- 结论：`auto_json`。列表是“JSON 包 HTML 片段”，解析链路为 JSON → `data.html` → BeautifulSoup；不是纯 JSON 字段。

### 2. 科学技术部（MOST）

- 最终 URL：`https://www.most.gov.cn/index.html`。`http://www.most.gov.cn/` 301 到 https；根路径是 meta refresh 到 `/index.html`。
- HTTP 状态：200；响应头 `text/html` 未声明 charset，实际 UTF-8；必须强制 `r.encoding="utf-8"`，否则会按 ISO-8859-1 解码成乱码。证书有效（GlobalSign，`*.most.gov.cn`，2027-03-29 到期）；但 2026-11-10 首次 HEAD 请求 60 秒超时，随后 GET 0.4–0.9 秒成功，属偶发连接问题，需重试。
- 列表页：
  - 通知通告：`https://www.most.gov.cn/tztg/`
  - 法规政策：`https://www.most.gov.cn/xxgk/xinxifenlei/fdzdgknr/fgzc/`
  - 其他文件：`https://www.most.gov.cn/xxgk/xinxifenlei/fdzdgknr/qtwj/`
  - 科技计划与科技金融：`https://www.most.gov.cn/zxgz/tjcw/index.html`
  - 重点研发/项目申报：`https://service.most.gov.cn/kjjh_tztg/`（国家科技管理信息系统公共服务平台）
- 列表结构/选择器：
  - 部委站：`ul.info_list2 li`，`span.date.mhide` + `a`；`/fgzc/` 是分类聚合，链接会跨 `/flfg/`、`/bmgz/`、`/gfxwj/`。
  - service：`table.cy_tools_table tr`，`td.table_gkgs_title div[onclick]` + `td.table_gkgs_date`，10 条/页。
  - 更新频率：`/tztg/` 最近 10 条为 2026-11-09、10-30、10-21、10-16、10-14、10-12、09-28、09-08、08-24、07-27（偏招聘/事务性通知）；`service` 最近 10 条为 2026-11-10、11-05、10-30×5、10-28、10-27（项目申报季很密）。
- 文章链接样例（3 条，含日期）：
  1. 2026-11-10｜国家自然科学基金委员会关于发布国家重点研发计划“重大需求导向的数学理论及应用”等重点专项2026年度项目申报指南的通知｜https://service.most.gov.cn/kjjh_tztg_all/20261110/5933.html
  2. 2026-10-21｜中共中央办公厅 国务院办公厅关于推动科技创新和产业创新深度融合的意见｜https://www.most.gov.cn/gfxwj/gfxwj2026/202610/t20261021_197540.html
  3. 2026-10-30｜科技部办公厅关于开展国家科技专家库专家征集工作的通知｜https://www.most.gov.cn/kjbgz/202610/t20261030_197621.html
- 详情页正文选择器：部委站 `.trs_editor_view`（或 `.text.wide.html-content-fun`）；service `.article-body`。
- 日期/文号提取：部委站 `.details` 的“日期：2026年10月30日 11:24”；service `.news_content_box` 的“发布时间：2026年11月10日”；文号多在正文，正则 `[\u4e00-\u9fa5]{2,15}〔20\d{2}〕\d+号`。
- 分页：两套规则，别混。
  - 部委站：`/tztg/index_N.html`，N=页码-1（第 2 页就是 `index_1.html`，共 25 页）。
  - service：`/kjjh_tztg/index_N.html`，N=页码（第 2 页就是 `index_2.html`，共 41 页 / 406 条）。
- 附件：DOC/PDF（实测 `P020261030443128547153.doc`、`P020261030443128561895.pdf`），可下载抽文本。
- 反爬/JS：静态页；无验证码；偶发连接超时，建议 3 次重试 + 退避；无 RSS/JSON API；站内搜索未验证。
- 替代方案：部委政策可用 gov.cn 政策库镜像兜底；项目申报必须以 `service.most.gov.cn/kjjh_tztg/` 为准，`www.most.gov.cn` 不发布重点研发项目指南。
- 结论：`auto_html`。科技部的“重点研发”价值主要在这个 service 子站，不在部委门户。

### 3. 国家数据局（NDA）

- 最终 URL：`https://www.nda.gov.cn/sjj/index_pc.html`。根路径 `https://www.nda.gov.cn/` 返回 200 后 JS 跳转到该地址。
- HTTP 状态：200；`text/html; charset=utf-8`；无登录、无验证码。
- 列表页：
  - 通知公告：`https://www.nda.gov.cn/sjj/zwgk/tzgg/list/index_pc_1.html`
  - 政策发布：`https://www.nda.gov.cn/sjj/zwgk/zcfb/list/index_pc_1.html`
  - 政策规划：`https://www.nda.gov.cn/sjj/ywpd/zcgh/list/index_pc_1.html`
- 列表结构/选择器：`div.list ul.u-list li`，`a` + 日期 `span`；18 条/页。更新频率：最近 10 条为 2026-10-26、10-24、10-15、10-09、09-21、09-08、09-08、09-04、09-01、08-11，约 2–4 条/月。
- 文章链接样例（3 条，含日期）：
  1. 2026-10-26｜关于发布《城市全域数字化转型标准体系研究报告》及《城市全域数字化转型 城市感知体系建设导则》等12项技术文件的通知｜https://www.nda.gov.cn/sjj/zwgk/tzgg/1026/20261026210239813554415_pc.html
  2. 2026-10-24｜关于2026年“数据要素×”大赛全国总决赛获奖项目名单的公示｜https://www.nda.gov.cn/sjj/zwgk/tzgg/1024/20261024184710828836536_pc.html
  3. 2026-10-15｜关于发布2026年第二批数据领域国家标准需求的通知｜https://www.nda.gov.cn/sjj/zwgk/tzgg/1015/20261015155821338735862_pc.html
- 详情页正文选择器：`.detail .article`；`div.detail` 含标题、日期、来源，`div.article` 是正文。
- 日期/文号提取：列表取 `li span`（`2026.10.26`）；URL 路径含 `yyyyMMdd`（`/1026/20261026...`）；详情取 `.detail` 首行“2026.10.26 来源：…”。无独立文号字段，文号需正文正则。
- 分页：`index_pc_N.html`，N=1,2,…；已实测 `index_pc_2.html` 返回 2026-06 的文章，18 条/页。
- 附件：PDF 直链（实测 13 个，如 `.../1026/ff808081-a0a4b153-01a1-784c0e18-03ae.pdf`）；正文 HTML 可提取，PDF 可抽文本。
- 反爬/JS：静态页；无验证码；无 RSS/JSON API；站内搜索未验证。
- 替代方案：政策发布列表更新慢，日常以通知公告为主；如改版，按 URL 日期段 + 详情页兜底。
- 结论：`auto_html`。结构简单，是 7 个站里最省事的之一。

### 4. 中央网信办（CAC）

- 最终 URL：`https://www.cac.gov.cn/`（200）。
- HTTP 状态：200；`text/html; charset=utf-8`；无登录、无验证码。
- 列表页：
  - 政策法规：`https://www.cac.gov.cn/wxzw/zcfg/A093703index_1.htm`
  - 网信要闻（含备案公告）：`https://www.cac.gov.cn/yaowen/wxyw/A093602index_1.htm`
  - 工作动态：`https://www.cac.gov.cn/wxzw/gdgz/A093709index_1.htm`
- 列表结构/选择器：静态列表 `#loadingInfoPage li`，`h5 a` + `div.times`；另有 JSON 接口 `POST https://www.cac.gov.cn/cms/JsonList`，参数 `channelCode=A093703`（政策法规）/`A093602`（网信要闻）/`A093709`（工作动态），`perPage=20`，`pageno=N`，返回 `{totalRec, list:[{topic,pubtime,infourl,...}]}`。`totalRec`：政策法规 461、网信要闻 2076、工作动态 540。更新频率：网信要闻日更（最近 2026-11-09、10-30、10-29、10-23…）；政策法规较慢（10-23、09-18、09-17、09-11、09-04、08-21…）。
- 文章链接样例（3 条，含日期）：
  1. 2026-11-09｜关于互联网新技术新应用信息服务备案系统上线的通告｜https://www.cac.gov.cn/2026-11/09/c_1795978604463007.htm
  2. 2026-10-30｜国家互联网信息办公室关于发布第十九批深度合成服务算法备案信息的公告｜https://www.cac.gov.cn/2026-10/30/c_1795114304542687.htm
  3. 2026-10-23｜国家信息化“十五五”规划｜https://www.cac.gov.cn/2026-10/23/c_1794509028407372.htm
- 详情页正文选择器：`#BodyLabel`；标题、日期、来源在 `div.main`。
- 日期/文号提取：列表取 `div.times`（`2026-09-04`）；JSON 取 `pubtime`；详情取 `div.main` 的“2026年10月30日 19:15”。文号多在标题（“第X批”“第X号”），无独立字段。
- 分页：必须用 JSON 的 `pageno`，20 条/页；静态页 `A093703index_1.htm` 只是第 1 页，`A093703index_2.htm` 返回 404，不能按 URL 翻页。
- 附件：多为正文 HTML；算法备案明细在 `https://beian.cac.gov.cn`（需登录/查询），公告正文只给入口，不能从公告页全量抓备案清单。
- 反爬/JS：无验证码；JSON 需带 `Referer`（建议同时带 `X-Requested-With: XMLHttpRequest`），不带 Referer 可能返回非 JSON；无 RSS；站内搜索 `https://search.cac.gov.cn/cms/cmsadmin/infopub/gjjs.jsp`。
- 替代方案：JSON 失效时抓 `A093703index_1.htm` 静态列表（仅 20 条）；备案公告从首页/网信要闻兜底。
- 结论：`auto_json`。是 AI 备案/算法治理最合适的入口，但“公告列表”和“备案明细”要分开处理。

### 5. 市场监管总局（SAMR）

- 最终 URL：`https://www.samr.gov.cn/`（200）。
- HTTP 状态：200；`text/html; charset=utf-8`；无登录、无验证码。
- 列表页：总局文件 `https://www.samr.gov.cn/zw/zjwj/index.html`；分类文件在 `/zw/zfxxgk/fdzdgknr/` 下。
- 列表结构/选择器：栏目页骨架 + jpaas 接口 `GET https://www.samr.gov.cn/api-gateway/jpaas-publish-server/front/page/build/unit`，`queryData` 为 `webId=29e9522dc89d4e088a953d8cede72f4c`、`tplSetId=5c30fb89ae5e48b9aefe3cdf49853830`、`pageId=5a1c443ecf8c471bb9577ba1ae5d2883`、`tagId=内容区域`、`parseType=bulidstatic`（原文拼写）。HTML 片段结构 `ul > li.nav04Left02_content a` + `li.nav04Left02_contenttime`；20 条/页，`count="2194"`。更新频率：最近 10 条为 2026-11-10、11-07、11-03、11-02、10-27、10-27、10-26、10-20、10-19、10-19，约 2–3 条/周。
- 文章链接样例（3 条，含日期）：
  1. 2026-11-10｜市场监管总局办公厅关于印发《自愿性认证合同汇编（示范文本）》的通知｜https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/rzjgs/art/2026/art_e9416cde4ffa46b8b2442a67b301ae98.html
  2. 2026-11-07｜市场监管总局关于发布《食品中双己酚丁等5种化合物的测定》等2项食品补充检验方法的公告｜https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/spcjs/art/2026/art_35f170019c184b60a8c8cad152f08a20.html
  3. 2026-11-03｜市场监管总局关于印发《依法设置的计量检定机构能力评价和确认工作规范》的通知｜https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/jls/art/2026/art_8ab1259339e541eb81ef1e68868189e6.html
- 详情页正文选择器：`div.Three_xilan_07`；标题/文号/成文日期/发布日期在 `ul.dw`、`.cwrqcon`、`.fbrqcont`。
- 日期/文号提取：列表取 `li.nav04Left02_contenttime`；详情取 `.cwrqcon`（成文日期，如 2026年11月02日）、`.fbrqcont`（发布日期，如 2026年11月10日）、`ul.dw` 文号（如 市监认证发〔2026〕130号）。
- 分页：jpaas 的 `paramJson`，格式 `{"pageNo":2,"pageSize":20}`；已实测第 2 页生效。
- 附件：PDF（实测 `.../attach/202611/...pdf?fileName=...`）；正文 HTML 可提取。
- 反爬/JS：无验证码；无 RSS；法律法规规章数据库 `https://sjfg.samr.gov.cn/law/pageInfo/main.main`；站内搜索未验证。
- 替代方案：API 失效时用 Playwright 渲染；标准公告改走 `https://std.samr.gov.cn/noc`（标准公告查询，表单页，未验证 API）。
- 结论：`auto_json`。与工信部同属 jpaas 模板，可复用同一个 adapter 骨架。

### 6. 国家标准化管理委员会（SAC）

- 最终 URL：`https://www.sac.gov.cn/`（200）。
- HTTP 状态：200；`text/html; charset=utf-8`；无登录、无验证码。
- 列表页：
  - 通知公告：`https://www.sac.gov.cn/xw/tzgg/index.html`
  - 征求意见：`https://www.sac.gov.cn/xw/zqyj/index.html`
  - 政策文件：`https://www.sac.gov.cn/xxgk/zcwj/index.html`
- 列表结构/选择器：jpaas 接口，`queryData` 为 `webId=f3187110e3f846379be2d3c60c38b110`、`tplSetId=35d7bf76af174a6bab69f983d72d4912`、`pageId=efa11ae185454136a324ab3c6039a9a5`、`tagId=ajax分页`、`parseType=bulidstatic`。HTML 片段结构 `div.list > div.ll a` + `div.lr`（日期）；20 条/页，`count="1532"`。更新频率：最近 10 条为 2026-10-23、10-15、10-15、10-14×4、10-09、09-30×2，约 1 批/周（标准公告常成批发布）。
- 文章链接样例（3 条，含日期）：
  1. 2026-10-23｜关于征求《镍铁分析方法 第5部分：硅含量的测定 高氯酸脱水重量法》等108项拟立项国家标准项目意见的通知｜https://www.sac.gov.cn/xw/tzgg/art/2026/art_e33c0270a4a84f31bfd020d6d35da2a5.html
  2. 2026-10-15｜国家标准委关于开展2026年世界标准日宣传活动的通知｜https://www.sac.gov.cn/xw/tzgg/art/2026/art_9b3b4ec99fdc4011a93a2773eaca0b67.html
  3. 2026-10-14｜关于批准发布《智能计算图计算参考架构》等39项国家标准化指导性技术文件的公告｜https://www.sac.gov.cn/xw/tzgg/art/2026/art_7a697628506a4d6abf7e6b0cedbc1c84.html
- 详情页正文选择器：`#content1`；标题 `.dtitle`，日期/来源 `.dattr .t`。
- 日期/文号提取：列表取 `div.lr`；详情取 `.dattr .t` 的“更新时间：2026-10-23 15:12”；文号多在标题/正文（如 国标委发〔2026〕xx号），无独立字段。
- 分页：jpaas 的 `paramJson`，格式 `{"pageNo":2,"pageSize":20}`；已实测第 2 页生效。
- 附件：PDF/标准文本；正文 HTML 可提取；标准全文另见 `https://openstd.samr.gov.cn/bzgk/gb/index`。
- 反爬/JS：无验证码；无 RSS；国家标准公告查询 `https://std.samr.gov.cn/noc`；站内搜索未验证。
- 替代方案：标准公告/全文用 `std.samr.gov.cn/noc`、`openstd.samr.gov.cn`；SAC 通知作为“立项/征求意见”的主入口。
- 结论：`auto_json`。与 SAMR 同构，建议共用 `jpaas` adapter，按 `webId/pageId/tagId` 配参。

### 7. 国家知识产权局（CNIPA）

- 最终 URL：`https://www.cnipa.gov.cn/`（200）。
- HTTP 状态：200；`text/html; charset=UTF-8`；首页/列表返回 gzip，`requests` 会自动解压；无登录、无验证码。
- 列表页：
  - 公告：`https://www.cnipa.gov.cn/col/col74/index.html`
  - 通知：`https://www.cnipa.gov.cn/col/col75/index.html`
  - 政策文件：`https://www.cnipa.gov.cn/col/col63/index.html`
- 列表结构/选择器：列表内容不在常规 DOM，而在 `<script><datastore><record><![CDATA[<li><a href="...">标题</a><span>日期</span></li>]]>` 中；BeautifulSoup 不解析 script 内的标签，必须用正则。首屏内嵌 60 条；`totalRecord=781`，`perPage=20`；更早记录由 jpage 通过 `/module/web/jpage/dataproxy.jsp` 加载（未逐页验证）。更新频率：最近 10 条为 2026-11-10、10-29、10-29、10-21、09-30、09-30、09-30、10-14、10-12、09-15；**日期非严格倒序**，按 URL/文章 ID 去重，不要按日期截断。
- 文章链接样例（3 条，含日期）：
  1. 2026-11-10｜关于受理童库拉隆亥茉莉香米等3个产品申请地理标志产品保护的公告（第701号）｜https://www.cnipa.gov.cn/art/2026/11/10/art_74_209042.html
  2. 2026-10-29｜关于专利局乌鲁木齐代办处专利费用收缴账户变更的公告（第698号）｜https://www.cnipa.gov.cn/art/2026/10/29/art_74_208830.html
  3. 2026-07-30｜专利优先审查管理办法（局令第85号）｜https://www.cnipa.gov.cn/art/2026/7/30/art_74_207457.html
- 详情页正文选择器：`.article-content.cont`；标题/日期 `.article-info`（“发布时间：2026-11-03”）；meta `pubdate` 也可用。
- 日期/文号提取：列表取 `<span>`（`2026-11-10`）；详情取 `.article-info`；文号在标题（“第701号”“局令第85号”）。
- 分页：首屏 60 条足够周度扫描；更早记录用 jpage `dataproxy.jsp`（未验证）或站内搜索。不要依赖 URL 里的 `index_N`。
- 附件：常为 PDF（如规划全文 `.../module/download/downfile.jsp?...pdf`）；正文 HTML 多为摘要/通知，PDF 可抽文本。
- 反爬/JS：无验证码；列表是 script 内嵌 XML，非标准 HTML；无 RSS/JSON API；站内搜索未验证。
- 替代方案：`col74` 公告 + `col75` 通知双列表；PDF-only 政策用 pdfminer/PyMuPDF 抽文本；仍不行转人工。
- 结论：`semi`。能程序化抓，但列表需要自定义正则、分页未完全验证、部分政策只有 PDF，维护成本高于前 6 个。

## 三、可用的 sources.yaml 片段

> 字段超出当前 `sources.yaml` schema 的部分（`api_url`、`detail_selector`、`adapter`）是给接入脚本用的；不确定的保持 TODO。

```yaml
# ---------- 国家部委（P1） ----------
- name: 工信部·政策文件（通知）
  level: 国家
  type: json
  url: https://www.miit.gov.cn/
  section: 政策文件/通知
  list_url: https://www.miit.gov.cn/zwgk/zcwj/wjfb/tz/index.html
  api_url: https://www.miit.gov.cn/api-gateway/jpaas-publish-server/front/page/build/unit
  link_pattern: 'art_[0-9a-f]{32}\.html'
  detail_selector: '#con_con'
  date_from_url: false
  keywords: ["人工智能", "机器人", "具身智能", "智能体", "揭榜挂帅", "标准", "智能制造"]
  frequency: weekly
  priority: P1
  source_tier: L1
  adapter: miit_jpaas
  enabled: false
  notes: "pageId=3e3ad1a3bec74939890a0d3e54815141; tplSetId=209741b2109044b5b7695700b2bec37e; paramJson={\"pageNo\":N,\"pageSize\":24}; 详情 meta PubDate + div.cmain 取文号。"

- name: 科技部·通知通告与政策
  level: 国家
  type: html
  url: https://www.most.gov.cn/index.html
  section: 通知通告/法规政策
  list_url: https://www.most.gov.cn/tztg/
  link_pattern: 't\d{8}_\d+\.html'
  detail_selector: '.trs_editor_view'
  date_from_url: false
  keywords: ["科技计划", "重点研发", "成果转化", "人工智能", "机器人", "科技创新"]
  frequency: weekly
  priority: P1
  source_tier: L1
  adapter: most_html
  enabled: false
  notes: "响应头无 charset，必须强制 utf-8；分页第2页=index_1.html；偶发超时重试3次；政策另抓 /xxgk/xinxifenlei/fdzdgknr/fgzc/。"

- name: 科技部·重点研发申报（公共服务平台）
  level: 国家
  type: html
  url: https://service.most.gov.cn/
  section: 项目申报指南
  list_url: https://service.most.gov.cn/kjjh_tztg/
  link_pattern: '/kjjh_tztg_all/\d{8}/\d+\.html'
  detail_selector: '.article-body'
  date_from_url: false
  keywords: ["重点研发", "揭榜挂帅", "申报指南", "人工智能", "机器人", "专项"]
  frequency: weekly
  priority: P1
  source_tier: L1
  adapter: most_service_html
  enabled: false
  notes: "10条/页，41页/406条；分页第2页=index_2.html；详情日期在 .news_content_box 的“发布时间”。"

- name: 国家数据局·通知公告
  level: 国家
  type: html
  url: https://www.nda.gov.cn/sjj/index_pc.html
  section: 通知公告
  list_url: https://www.nda.gov.cn/sjj/zwgk/tzgg/list/index_pc_1.html
  link_pattern: '/\d{4}/20\d+_pc\.html'
  detail_selector: '.detail .article'
  date_from_url: true
  keywords: ["数据要素", "公共数据", "算力", "数据产权", "高质量数据集", "标准"]
  frequency: weekly
  priority: P1
  source_tier: L1
  adapter: nda_html
  enabled: false
  notes: "18条/页；分页 index_pc_N.html；URL 路径含 yyyyMMdd；政策发布另抓 /sjj/zwgk/zcfb/list/index_pc_1.html。"

- name: 中央网信办·政策法规与网信要闻
  level: 国家
  type: json
  url: https://www.cac.gov.cn/
  section: 政策法规/网信要闻
  list_url: https://www.cac.gov.cn/wxzw/zcfg/A093703index_1.htm
  api_url: https://www.cac.gov.cn/cms/JsonList
  link_pattern: '/\d{4}-\d{2}/\d{2}/c_\d+\.htm'
  detail_selector: '#BodyLabel'
  date_from_url: true
  keywords: ["生成式人工智能", "算法备案", "深度合成", "数据安全", "数据出境", "个人信息"]
  frequency: daily
  priority: P1
  source_tier: L1
  adapter: cac_json
  enabled: false
  notes: "POST channelCode=A093703(政策法规)/A093602(网信要闻)；perPage=20；pageno=N；必须带 Referer + X-Requested-With；静态 index_2.htm 是 404。"

- name: 市场监管总局·总局文件
  level: 国家
  type: json
  url: https://www.samr.gov.cn/
  section: 总局文件
  list_url: https://www.samr.gov.cn/zw/zjwj/index.html
  api_url: https://www.samr.gov.cn/api-gateway/jpaas-publish-server/front/page/build/unit
  link_pattern: 'art_[0-9a-f]{32}\.html'
  detail_selector: '.Three_xilan_07'
  date_from_url: false
  keywords: ["标准", "认证", "计量", "检验检测", "质量", "人工智能", "机器人"]
  frequency: weekly
  priority: P1
  source_tier: L1
  adapter: samr_jpaas
  enabled: false
  notes: "webId=29e9522dc89d4e088a953d8cede72f4c; tplSetId=5c30fb89ae5e48b9aefe3cdf49853830; pageId=5a1c443ecf8c471bb9577ba1ae5d2883; tagId=内容区域; paramJson 分页20条/页。"

- name: 国家标准委·通知公告
  level: 国家
  type: json
  url: https://www.sac.gov.cn/
  section: 通知公告/征求意见
  list_url: https://www.sac.gov.cn/xw/tzgg/index.html
  api_url: https://www.sac.gov.cn/api-gateway/jpaas-publish-server/front/page/build/unit
  link_pattern: 'art_[0-9a-f]{32}\.html'
  detail_selector: '#content1'
  date_from_url: false
  keywords: ["国家标准", "标准立项", "征求意见", "强制性国家标准", "标准化"]
  frequency: weekly
  priority: P1
  source_tier: L1
  adapter: sac_jpaas
  enabled: false
  notes: "webId=f3187110e3f846379be2d3c60c38b110; tplSetId=35d7bf76af174a6bab69f983d72d4912; pageId=efa11ae185454136a324ab3c6039a9a5; tagId=ajax分页; 征求意见另抓 /xw/zqyj/。"

- name: 国家知识产权局·公告与通知
  level: 国家
  type: html
  url: https://www.cnipa.gov.cn/
  section: 公告/通知
  list_url: https://www.cnipa.gov.cn/col/col74/index.html
  link_pattern: '/art/\d{4}/\d{1,2}/\d{1,2}/art_(74|75)_\d+\.html'
  detail_selector: '.article-content.cont'
  date_from_url: true
  keywords: ["专利", "优先审查", "知识产权", "转化", "地理标志", "集成电路"]
  frequency: weekly
  priority: P1
  source_tier: L1
  adapter: cnipa_regex
  enabled: false
  notes: "列表在 script 内嵌 XML/CDATA，需正则；首屏60条；日期非严格倒序，按URL去重；部分政策只有PDF。"
```

## 四、建议

- 先接：**工信部**、**科技部（含 service.most.gov.cn 重点研发）**。前者覆盖机器人/AI/智能体/揭榜挂帅，列表 JSON 稳定、详情有文号；后者覆盖重点研发项目申报指南，是“申报窗口”刚需。两个都跑通后，再上中央网信办。
- 紧随：**中央网信办**。AI 备案/算法治理的权威入口，JSON 接口稳定；但要把“公告列表”和 `beian.cac.gov.cn` 的备案明细分开，后者不能自动全量抓。
- 暂缓：**国家知识产权局**。标 `semi`，先用“周度脚本抓列表 + PDF 抽文本 + 人工复核”，不要一上来做全自动。
- 需要人工：CAC 备案明细（需登录/查询）；MOST 部分项目申报系统（需登录）；CNIPA 仅 PDF 的政策全文；SAC/NDA/CAC 没有独立文号字段的文号补全。
- 工程建议：
  1. 三类 adapter：`jpaas`（MIIT/SAMR/SAC）、`cac_json`、`static_html`（MOST/NDA）；CNIPA 单独 `cnipa_regex`。
  2. 统一去重键：`canonical_url` + `标题` + `文号`；跨部委重复发布（MIIT/SAMR/SAC）用标题相似度合并。
  3. 日期解析顺序：列表日期 → URL 日期 → 详情 meta → 正文“成文/发布日期”正则。
  4. 监控：列表条数骤降、连续 3 天 0 新文、API 返回非 JSON，三者任一触发告警；政府站改版是最大风险。
  5. 请求策略：每站 1 req/s，MOST 重试 3 次；CAC JSON 必须带 Referer；CNIPA 允许 gzip。
