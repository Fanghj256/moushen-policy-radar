import { connectHost } from '@openchamber/sdk';
import MarkdownIt from 'markdown-it';
import FALLBACK_INDEX from '../../../政策库/00_索引/index.json';

const LIB_ROOT = '政府事务/2026-11-政策监测工作台/政策库';
const INDEX_PATH = `${LIB_ROOT}/00_索引/index.json`;
const ANNOTATIONS_PATH = `${LIB_ROOT}/00_索引/annotations.json`;
const NOTES_PATH = '政府事务/2026-11-政策监测工作台/extension/data/notes.json';
const LOCAL_BASE = 'http://127.0.0.1:17865/';

// 静态预览时，从扩展页面相对路径读取同一份文件
const PREVIEW_INDEX = '../../政策库/00_索引/index.json';
const PREVIEW_ANNOTATIONS = '../../政策库/00_索引/annotations.json';
const PREVIEW_NOTES = '../data/notes.json';

const host = connectHost();
const md = new MarkdownIt({ html: false, linkify: true, breaks: false });

const TABS = [
  { id: 'today', label: '今日' },
  { id: 'library', label: '政策库' },
  { id: 'reports', label: '报告' },
  { id: 'settings', label: '设置' },
];

const LEVELS = [
  { id: 'all', label: '全部' },
  { id: '国家', label: '国家' },
  { id: '部委', label: '部委' },
  { id: '上海', label: '上海' },
  { id: '区级园区', label: '区级园区' },
  { id: '研究', label: '研究' },
];

const TYPES = [
  { id: 'all', label: '全部' },
  { id: '原文', label: '原文' },
  { id: '新闻', label: '新闻' },
  { id: '解读', label: '解读' },
  { id: '数据', label: '数据' },
  { id: '申报', label: '申报' },
  { id: '竞品', label: '竞品' },
];

const STATUSES = ['全部', '待研判', '可申报', '跟进中', '已读', '已归档', '草稿'];
const TIMES = [
  { id: 'all', label: '全部时间' },
  { id: '7d', label: '近 7 天' },
  { id: '30d', label: '近 30 天' },
  { id: 'year', label: '今年' },
];
const REPORT_TYPES = [
  { id: 'all', label: '全部报告' },
  { id: '周报', label: '周报' },
  { id: '月报', label: '月报' },
  { id: '专题', label: '专题' },
  { id: '向上简报', label: '向上简报' },
];

const state = {
  tab: 'today',
  level: 'all',
  type: 'all',
  status: '全部',
  time: 'all',
  reportType: 'all',
  search: '',
  selectedId: '',
  editing: false,
  draft: { summary: '', judgment: '', status: '待研判' },
  docs: [],
  annotations: {},
  notes: [],
  generatedAt: '',
  loaded: false,
  preview: true,
  statusMessage: '正在连接 OpenChamber…',
  contentCache: new Map(),
  currentContent: '',
  contentLoading: false,
  contentError: '',
  directory: '',
  session: null,
  surface: 'panel',
};

const root = document.querySelector('#root');
root.innerHTML = `
  <div class="app">
    <header class="top">
      <div class="brand">
        <span class="mark">▦</span>
        <span class="brand-name">工作台</span>
        <span class="preview-badge" id="preview-badge" hidden>预览</span>
      </div>
      <input id="search" class="search" type="search" placeholder="搜索标题、文号、发文机关、关键词…" aria-label="搜索政策库" title="搜索（按 /）" />
      <button id="refresh" class="btn ghost" type="button" title="重新读取政策库索引">刷新</button>
      <button id="close" class="btn ghost close" type="button" title="关闭">✕</button>
    </header>
    <nav id="tabs" class="tabs" role="tablist" aria-label="工作台视图"></nav>
    <div id="filters" class="filters"></div>
    <main id="main" class="main"></main>
    <footer class="foot">
      <span id="status"></span>
      <span id="meta"></span>
    </footer>
  </div>
  <div id="toast" class="toast" hidden></div>
`;

const els = {
  tabs: document.querySelector('#tabs'),
  filters: document.querySelector('#filters'),
  main: document.querySelector('#main'),
  search: document.querySelector('#search'),
  refresh: document.querySelector('#refresh'),
  close: document.querySelector('#close'),
  status: document.querySelector('#status'),
  meta: document.querySelector('#meta'),
  previewBadge: document.querySelector('#preview-badge'),
  toast: document.querySelector('#toast'),
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function today() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function parseDate(value) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function daysAgo(value) {
  const date = parseDate(value);
  if (!date) return 9999;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((now.getTime() - date.getTime()) / 86400000);
}

function daysUntil(value) {
  const date = parseDate(value);
  if (!date) return 9999;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((date.getTime() - now.getTime()) / 86400000);
}

function annotationFor(doc) {
  return state.annotations[doc.doc_id] || {};
}

function docSummary(doc) {
  return annotationFor(doc).summary || doc.summary || '（暂无摘要）';
}

function docJudgment(doc) {
  return annotationFor(doc).judgment || '';
}

function docStatus(doc) {
  return annotationFor(doc).status || doc.status || '待研判';
}

function statusTone(status) {
  if (status === '待研判' || status === '草稿') return 'warn';
  if (status === '可申报' || status === '跟进中') return 'info';
  if (status === '已读') return 'ok';
  if (status === '已归档') return 'muted';
  return 'muted';
}

function policyDocs() {
  return state.docs.filter((doc) => doc.type !== '报告');
}

function reportDocs() {
  return state.docs.filter((doc) => doc.type === '报告');
}

function matchesTime(doc) {
  if (state.time === 'all') return true;
  const age = daysAgo(doc.publish_date);
  if (state.time === '7d') return age <= 7;
  if (state.time === '30d') return age <= 30;
  if (state.time === 'year') return String(doc.publish_date || '').startsWith(String(new Date().getFullYear()));
  return true;
}

function filteredDocs(docs) {
  const query = state.search.trim().toLowerCase();
  return docs.filter((doc) => {
    if (state.level !== 'all' && doc.level !== state.level) return false;
    if (state.type !== 'all' && doc.type !== state.type) return false;
    if (state.status !== '全部' && docStatus(doc) !== state.status) return false;
    if (!matchesTime(doc)) return false;
    if (query) {
      const haystack = `${doc.title} ${doc.issuer} ${doc.doc_number} ${(doc.theme || []).join(' ')} ${(doc.business_line || []).join(' ')} ${docSummary(doc)}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

function recentDocs() {
  const docs = policyDocs().filter((doc) => daysAgo(doc.first_seen || doc.imported_at || doc.publish_date) <= 14);
  return (docs.length ? docs : policyDocs().slice(0, 8)).slice().sort((a, b) => {
    return (b.priority || 0) - (a.priority || 0) || String(b.publish_date).localeCompare(String(a.publish_date));
  });
}

function clearFilters() {
  state.level = 'all';
  state.type = 'all';
  state.status = '全部';
  state.time = 'all';
  state.search = '';
  els.search.value = '';
  render();
}

function chip(label, active, onClick) {
  const button = el('button', `chip${active ? ' active' : ''}`, label);
  button.type = 'button';
  button.setAttribute('aria-pressed', active ? 'true' : 'false');
  button.addEventListener('click', onClick);
  return button;
}

function badge(label, tone = 'muted') {
  return el('span', `badge badge-${tone}`, label);
}

function renderTabs() {
  els.tabs.replaceChildren();
  const counts = {
    today: recentDocs().length,
    library: policyDocs().length,
  };
  for (const tab of TABS) {
    const button = el('button', `tab${state.tab === tab.id ? ' active' : ''}`);
    button.type = 'button';
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', state.tab === tab.id ? 'true' : 'false');
    button.append(el('span', 'tab-label', tab.label));
    if (counts[tab.id]) button.append(el('span', 'tab-count', counts[tab.id]));
    button.addEventListener('click', () => {
      state.tab = tab.id;
      state.selectedId = '';
      state.editing = false;
      render();
    });
    els.tabs.append(button);
  }
}

function selectControl(label, options, value, onChange) {
  const wrap = el('label', 'select-wrap');
  wrap.append(el('span', 'select-label', label));
  const select = el('select', 'select');
  for (const option of options) {
    const item = typeof option === 'string' ? { id: option, label: option } : option;
    const node = el('option', '', item.label);
    node.value = item.id;
    select.append(node);
  }
  select.value = value;
  select.addEventListener('change', () => onChange(select.value));
  wrap.append(select);
  return wrap;
}

function renderFilters() {
  els.filters.replaceChildren();
  if (state.tab === 'settings' || state.selectedId) {
    els.filters.hidden = true;
    return;
  }
  els.filters.hidden = false;

  if (state.tab === 'reports') {
    const row = el('div', 'filter-row');
    row.append(el('span', 'filter-label', '报告'));
    for (const type of REPORT_TYPES) {
      row.append(chip(type.label, state.reportType === type.id, () => {
        state.reportType = type.id;
        renderFilters();
        renderMain();
      }));
    }
    els.filters.append(row);
    return;
  }

  const levelRow = el('div', 'filter-row');
  levelRow.append(el('span', 'filter-label', '层级'));
  for (const level of LEVELS) {
    levelRow.append(chip(level.label, state.level === level.id, () => {
      state.level = level.id;
      renderFilters();
      renderMain();
    }));
  }

  const typeRow = el('div', 'filter-row');
  typeRow.append(el('span', 'filter-label', '类型'));
  for (const type of TYPES) {
    typeRow.append(chip(type.label, state.type === type.id, () => {
      state.type = type.id;
      renderFilters();
      renderMain();
    }));
  }

  const right = el('div', 'filter-right');
  right.append(
    selectControl('状态', STATUSES, state.status, (value) => {
      state.status = value;
      renderFilters();
      renderMain();
    }),
    selectControl('时间', TIMES, state.time, (value) => {
      state.time = value;
      renderFilters();
      renderMain();
    }),
    el('span', 'filter-count', `共 ${filteredDocs(policyDocs()).length} 条`),
  );
  typeRow.append(right);
  els.filters.append(levelRow, typeRow);
}

function docList(docs, emptyTitle = '没有匹配的政策') {
  if (!docs.length) {
    const empty = el('div', 'empty');
    empty.append(el('div', 'empty-title', emptyTitle), el('div', 'empty-sub', '调整层级、类型、状态，或清空搜索。'));
    const button = el('button', 'btn small', '清空筛选');
    button.type = 'button';
    button.addEventListener('click', clearFilters);
    empty.append(button);
    return empty;
  }

  const list = el('div', 'doc-list');
  const head = el('div', 'doc-head');
  for (const label of ['日期', '层级', '类型', '标题与摘要', '状态', '机关']) {
    head.append(el('span', '', label));
  }
  list.append(head);

  for (const doc of docs) {
    const row = el('button', 'doc-row');
    row.type = 'button';
    row.append(
      el('span', 'doc-date', doc.publish_date || '—'),
      el('span', 'doc-level', doc.level || '—'),
      el('span', 'doc-type', doc.type || '—'),
    );
    const main = el('span', 'doc-main');
    main.append(
      el('span', 'doc-title', doc.title),
      el('span', 'doc-summary', docSummary(doc)),
      el('span', 'doc-mobile-meta', `${doc.publish_date || '—'} · ${doc.level || '—'} · ${doc.type || '—'} · ${doc.issuer || '—'}`),
    );
    row.append(main, badge(docStatus(doc), statusTone(docStatus(doc))), el('span', 'doc-issuer', doc.issuer || '—'));
    row.addEventListener('click', () => openDoc(doc.doc_id));
    list.append(row);
  }
  return list;
}

function statBlock(label, value) {
  const block = el('div', 'stat');
  block.append(el('span', 'stat-num', String(value)), el('span', 'stat-label', label));
  return block;
}

function renderToday() {
  const recent = recentDocs();
  const pending = policyDocs().filter((doc) => docStatus(doc) === '待研判');
  const deadlines = policyDocs().filter((doc) => {
    const days = daysUntil(doc.deadline);
    return days >= 0 && days <= 7;
  });
  const highlights = recent.slice(0, 3);
  const filtered = filteredDocs(recent);

  const wrap = el('div', 'page');
  const stats = el('div', 'stats');
  stats.append(
    statBlock('近 14 天入库', recent.length),
    statBlock('待研判', pending.length),
    statBlock('本周截止', deadlines.length),
  );
  wrap.append(stats);

  if (highlights.length) {
    const section = el('section', 'section');
    const head = el('div', 'section-head');
    head.append(el('h2', 'section-title', '今日重点'), el('span', 'section-note', '按层级、类型和日期自动挑选，可点开编辑摘要'));
    section.append(head);
    const grid = el('div', 'highlights');
    for (const doc of highlights) {
      const card = el('button', 'highlight');
      card.type = 'button';
      const top = el('span', 'highlight-top');
      top.append(el('span', 'highlight-meta', `${doc.level} · ${doc.type} · ${doc.publish_date || ''}`), badge(docStatus(doc), statusTone(docStatus(doc))));
      card.append(top, el('span', 'highlight-title', doc.title), el('span', 'highlight-summary', docSummary(doc)));
      card.addEventListener('click', () => openDoc(doc.doc_id));
      grid.append(card);
    }
    section.append(grid);
    wrap.append(section);
  }

  const feed = el('section', 'section');
  const feedHead = el('div', 'section-head');
  feedHead.append(el('h2', 'section-title', '信息流'), el('span', 'section-note', `${filtered.length} 条`));
  feed.append(feedHead, docList(filtered, '近 14 天没有匹配的政策'));
  wrap.append(feed);
  return wrap;
}

function renderLibrary() {
  const docs = filteredDocs(policyDocs());
  const wrap = el('div', 'page');
  const head = el('div', 'page-head');
  head.append(el('h1', 'page-title', '政策库'), el('span', 'page-note', `共 ${docs.length} 条 · 索引 ${state.generatedAt || '—'}`));
  wrap.append(head, docList(docs));
  return wrap;
}

function renderReports() {
  const docs = reportDocs().filter((doc) => state.reportType === 'all' || doc.subtype === state.reportType);
  const wrap = el('div', 'page');
  const head = el('div', 'page-head');
  head.append(el('h1', 'page-title', '报告'), el('span', 'page-note', `${docs.length} 份 · 存在 ${LIB_ROOT}/06_报告输出`));
  wrap.append(head);
  if (!docs.length) {
    const empty = el('div', 'empty');
    empty.append(el('div', 'empty-title', '还没有报告'), el('div', 'empty-sub', '周报、月报、专题和向上简报放在政策库的 06_报告输出 里，生成后会自动进入索引。'));
    wrap.append(empty);
  } else {
    wrap.append(docList(docs, '还没有报告'));
  }
  return wrap;
}

function settingCard(title, rows, actions = []) {
  const card = el('div', 'setting-card');
  card.append(el('h3', '', title));
  for (const [label, value] of rows) {
    const row = el('div', 'setting-row');
    row.append(el('span', 'setting-key', label), el('span', 'setting-value', value));
    card.append(row);
  }
  if (actions.length) {
    const bar = el('div', 'setting-actions');
    for (const action of actions) bar.append(action);
    card.append(bar);
  }
  return card;
}

function renderSettings() {
  const directory = state.directory || 'D:\\moushen';
  const libraryPath = `${directory}\\${LIB_ROOT.replaceAll('/', '\\')}`;
  const indexCount = policyDocs().length;
  const reportCount = reportDocs().length;
  const wrap = el('div', 'page settings');
  const head = el('div', 'page-head');
  head.append(el('h1', 'page-title', '设置'), el('span', 'page-note', '政策库路径、索引、本地原件和快捷键'));
  wrap.append(head);

  const reload = el('button', 'btn small', '重新读取索引');
  reload.type = 'button';
  reload.addEventListener('click', () => void loadData());
  const copyPath = el('button', 'btn small', '复制库路径');
  copyPath.type = 'button';
  copyPath.addEventListener('click', () => void copyText(libraryPath));

  wrap.append(settingCard('政策库', [
    ['路径', libraryPath],
    ['索引', `${indexCount} 条政策 / 资料 · ${reportCount} 份报告`],
    ['索引时间', state.generatedAt || '—'],
    ['索引文件', `${LIB_ROOT}/00_索引/index.json`],
  ], [reload, copyPath]));

  const copyServer = el('button', 'btn small', '复制服务地址');
  copyServer.type = 'button';
  copyServer.addEventListener('click', () => void copyText(LOCAL_BASE));
  wrap.append(settingCard('本地原件', [
    ['服务地址', LOCAL_BASE],
    ['启动方式', '在政策库根目录双击“启动政策库服务.cmd”，或运行 node 政策库/00_工具/serve-library.mjs'],
    ['说明', 'PDF/HTML 通过本机 127.0.0.1 打开；服务未启动时，浏览器会提示无法连接。'],
  ], [copyServer]));

  const copyCommand = el('button', 'btn small', '复制索引命令');
  copyCommand.type = 'button';
  copyCommand.addEventListener('click', () => void copyText('python 政策库/00_工具/import_existing.py'));
  wrap.append(settingCard('采集与索引', [
    ['信源配置', `${LIB_ROOT}/00_索引/sources.yaml`],
    ['定时采集', `${LIB_ROOT}/00_采集/collect.py`],
    ['采集节奏', `${LIB_ROOT}/00_采集/schedule.yaml（每天 21:00）`],
    ['计划任务', 'MoushenPolicyCollector（每天 21:00 全量跑）'],
    ['首次导入', `${LIB_ROOT}/00_工具/import_existing.py`],
    ['增量日志', `${LIB_ROOT}/00_索引/changes.csv`],
    ['编辑保存', `${LIB_ROOT}/00_索引/annotations.json · _工作台/<doc_id>.md`],
  ], [copyCommand]));

  wrap.append(settingCard('快捷操作', [
    ['搜索', '/'],
    ['清空搜索 / 返回', 'Esc'],
    ['保存编辑', 'Ctrl / Cmd + S'],
  ]));

  wrap.append(settingCard('开发者', [
    ['工作台工具', 'workbench_list / read / write'],
    ['政策库工具', 'library_search / library_read（OpenCode 插件）'],
    ['索引 schema', 'policy-library-index/v1'],
  ]));
  return wrap;
}

function renderMain() {
  els.main.replaceChildren();
  if (state.selectedId) {
    const doc = state.docs.find((item) => item.doc_id === state.selectedId);
    if (doc) {
      els.main.append(renderDetail(doc));
      return;
    }
    state.selectedId = '';
  }
  if (state.tab === 'today') els.main.append(renderToday());
  else if (state.tab === 'library') els.main.append(renderLibrary());
  else if (state.tab === 'reports') els.main.append(renderReports());
  else els.main.append(renderSettings());
}

function metaChip(text, mono = false) {
  return el('span', `meta-chip${mono ? ' mono' : ''}`, text);
}

function actionButton(label, className, onClick, disabled = false) {
  const button = el('button', `btn ${className}`, label);
  button.type = 'button';
  button.disabled = disabled;
  button.addEventListener('click', onClick);
  return button;
}

function renderDetail(doc) {
  const wrap = el('div', 'detail-wrap');
  const detail = el('div', 'detail');

  const back = el('button', 'back-link', '← 返回');
  back.type = 'button';
  back.addEventListener('click', closeDoc);
  detail.append(back);

  detail.append(el('h1', 'detail-title', doc.title));

  const meta = el('div', 'meta');
  meta.append(
    metaChip(doc.level || '—'),
    metaChip(doc.type || '—'),
    metaChip(doc.publish_date || '—', true),
  );
  if (doc.doc_number) meta.append(metaChip(doc.doc_number, true));
  meta.append(badge(docStatus(doc), statusTone(docStatus(doc))));
  detail.append(meta);

  const links = el('div', 'detail-links');
  if (doc.source_url) links.append(actionButton('原文网页', 'link-btn', () => void openUrl(doc.source_url)));
  if (doc.original_path) links.append(actionButton('本地原件', 'link-btn', () => void openUrl(LOCAL_BASE + encodeURI(doc.original_path))));
  links.append(actionButton('复制 doc_id', 'link-btn', () => void copyText(doc.doc_id)));
  detail.append(links);

  const note = el('section', 'note-block');
  const noteHead = el('div', 'note-head');
  noteHead.append(el('h2', 'note-title', '摘要 / 判断'));
  if (!state.editing) {
    const edit = el('button', 'link-btn', '编辑');
    edit.type = 'button';
    edit.addEventListener('click', enterEdit);
    noteHead.append(edit);
  }
  note.append(noteHead);

  if (state.editing) {
    const summaryLabel = el('label', 'edit-label', '摘要');
    const summary = el('textarea', 'edit-area');
    summary.value = state.draft.summary;
    summary.rows = 4;
    summary.placeholder = '一句话说清楚：发了什么、跟我们哪条业务线有关。';
    summary.addEventListener('input', () => { state.draft.summary = summary.value; });

    const judgmentLabel = el('label', 'edit-label', '判断 / 下一步');
    const judgment = el('textarea', 'edit-area');
    judgment.value = state.draft.judgment;
    judgment.rows = 3;
    judgment.placeholder = '机会、风险、动作、截止时间、谁来做。';
    judgment.addEventListener('input', () => { state.draft.judgment = judgment.value; });

    const status = selectControl('状态', STATUSES.filter((item) => item !== '全部'), state.draft.status, (value) => {
      state.draft.status = value;
    });
    note.append(summaryLabel, summary, judgmentLabel, judgment, status);
  } else {
    const summary = el('div', 'prose');
    summary.innerHTML = md.render(docSummary(doc));
    note.append(summary);
    if (docJudgment(doc)) {
      note.append(el('h3', 'note-sub', '判断'));
      const judgment = el('div', 'prose');
      judgment.innerHTML = md.render(docJudgment(doc));
      note.append(judgment);
    } else {
      note.append(el('div', 'note-empty', '还没有判断。点“编辑”补充。'));
    }
  }
  detail.append(note);

  const original = el('section', 'original-block');
  const originalHead = el('div', 'section-head');
  originalHead.append(el('h2', 'section-title', doc.type === '报告' ? '报告正文' : '原文'), el('span', 'section-note', '只读'));
  original.append(originalHead);

  if (state.contentLoading) {
    original.append(el('div', 'loading', '正在读取正文…'));
  } else if (state.contentError) {
    const notice = el('div', 'notice');
    notice.append(el('span', 'notice-text', state.contentError));
    if (doc.original_path) {
      const open = actionButton('打开本地原件', 'btn small', () => void openUrl(LOCAL_BASE + encodeURI(doc.original_path)));
      notice.append(open);
    }
    original.append(notice);
  } else {
    const body = el('div', 'prose doc-body');
    body.innerHTML = md.render(state.currentContent || '');
    original.append(body);
  }
  detail.append(original);
  wrap.append(detail);

  const bar = el('div', 'action-bar');
  const edit = actionButton(state.editing ? '取消' : '编辑', 'btn', () => {
    if (state.editing) cancelEdit();
    else enterEdit();
  });
  const save = actionButton('保存', 'btn primary', () => void saveAnnotation(), !state.editing);
  const analyze = actionButton('让 Agent 分析', 'btn', () => void sendDoc(doc, true, '请从政府事务角度分析这条政策：机会、风险、下一步动作。'));
  const compose = actionButton('放入对话', 'btn ghost', () => void sendDoc(doc, false));
  const send = actionButton('发送', 'btn ghost', () => void sendDoc(doc, true));
  bar.append(edit, save, analyze, compose, send);
  wrap.append(bar);
  return wrap;
}

async function readProjectFile(path, previewPath) {
  try {
    const result = await host.readFile(path);
    return { content: result.content, viaHost: true };
  } catch (error) {
    if (previewPath) {
      const response = await fetch(previewPath, { cache: 'no-store' });
      if (response.ok) return { content: await response.text(), viaHost: false };
    }
    throw error;
  }
}

async function loadJson(path, previewPath) {
  const result = await readProjectFile(path, previewPath);
  return { value: JSON.parse(result.content), viaHost: result.viaHost };
}

function openDoc(id) {
  state.selectedId = id;
  state.editing = false;
  state.currentContent = '';
  state.contentError = '';
  state.contentLoading = true;
  render();
  const doc = state.docs.find((item) => item.doc_id === id);
  if (doc) void loadDocContent(doc);
}

function closeDoc() {
  state.selectedId = '';
  state.editing = false;
  state.currentContent = '';
  state.contentError = '';
  state.contentLoading = false;
  render();
}

async function loadDocContent(doc) {
  if (state.contentCache.has(doc.doc_id)) {
    state.currentContent = state.contentCache.get(doc.doc_id);
    state.contentLoading = false;
    renderMain();
    return;
  }
  try {
    const result = await readProjectFile(`${LIB_ROOT}/${doc.path}`, `../../政策库/${doc.path}`);
    state.contentCache.set(doc.doc_id, result.content);
    state.currentContent = result.content;
    state.contentError = '';
  } catch (error) {
    state.currentContent = '';
    state.contentError = `正文读取失败：${error?.message || error}`;
  } finally {
    state.contentLoading = false;
    renderMain();
  }
}

function enterEdit() {
  const doc = state.docs.find((item) => item.doc_id === state.selectedId);
  if (!doc) return;
  const annotation = annotationFor(doc);
  state.draft = {
    summary: annotation.summary || doc.summary || '',
    judgment: annotation.judgment || '',
    status: annotation.status || doc.status || '待研判',
  };
  state.editing = true;
  renderMain();
}

function cancelEdit() {
  state.editing = false;
  renderMain();
}

function annotationMarkdown(doc, annotation) {
  return [
    '---',
    `doc_id: ${doc.doc_id}`,
    `title: ${doc.title}`,
    `status: ${annotation.status}`,
    `updated_at: ${annotation.updated_at}`,
    '---',
    '',
    `# ${doc.title}`,
    '',
    '## 摘要',
    '',
    annotation.summary || '',
    '',
    '## 判断 / 下一步',
    '',
    annotation.judgment || '',
    '',
    `原文：${doc.source_url || doc.path}`,
    '',
  ].join('\n');
}

async function saveAnnotation() {
  const doc = state.docs.find((item) => item.doc_id === state.selectedId);
  if (!doc || !state.editing) return;
  const updatedAt = new Date().toISOString();
  const annotation = {
    summary: state.draft.summary.trim(),
    judgment: state.draft.judgment.trim(),
    status: state.draft.status,
    updated_at: updatedAt,
  };
  state.annotations[doc.doc_id] = annotation;

  if (state.preview) {
    state.editing = false;
    toast('预览模式：已更新本地视图（未写盘）');
    renderMain();
    return;
  }

  try {
    const payload = { schema: 1, updated_at: today(), items: state.annotations };
    await host.writeFile(ANNOTATIONS_PATH, JSON.stringify(payload, null, 2));
    await host.writeFile(`${LIB_ROOT}/00_索引/_工作台/${doc.doc_id}.md`, annotationMarkdown(doc, annotation));
    state.editing = false;
    state.statusMessage = `已保存 ${doc.doc_id}`;
    toast('摘要/判断已保存到政策库');
    renderMain();
    renderStatus();
  } catch (error) {
    toast(`保存失败：${error?.message || error}`);
  }
}

async function sendDoc(doc, send, prefix = '') {
  const parts = [
    `【政策库】${doc.title}`,
    `doc_id：${doc.doc_id}`,
    `${doc.level} · ${doc.type} · ${doc.publish_date || ''} · ${doc.issuer || ''}`,
    `摘要：${docSummary(doc)}`,
  ];
  if (docJudgment(doc)) parts.push(`判断：${docJudgment(doc)}`);
  if (doc.source_url) parts.push(`原文：${doc.source_url}`);
  else if (doc.path) parts.push(`本地：${LIB_ROOT}/${doc.path}`);
  const text = prefix ? `${prefix}\n\n${parts.join('\n')}` : parts.join('\n');
  try {
    await host.prompt({ text, send });
    toast(send ? '已发送到当前会话' : '已放入输入框');
  } catch (error) {
    toast(`发送失败：${error?.message || error}`);
  }
}

async function openUrl(url) {
  try {
    await host.openUrl(url);
  } catch (error) {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

async function copyText(text) {
  try {
    await host.writeClipboard(text);
    toast('已复制');
  } catch (error) {
    try {
      await navigator.clipboard.writeText(text);
      toast('已复制');
    } catch (copyError) {
      toast('复制失败，请手动选择文本');
    }
  }
}

function renderStatus() {
  els.status.textContent = state.statusMessage;
  const policyCount = policyDocs().length;
  const reportCount = reportDocs().length;
  els.meta.textContent = `${policyCount} 条政策 / 资料 · ${reportCount} 份报告 · ${state.generatedAt || '索引未生成'}`;
  els.previewBadge.hidden = !state.preview;
  els.close.hidden = state.surface !== 'dialog';
}

function render() {
  renderTabs();
  renderFilters();
  renderMain();
  renderStatus();
}

let toastTimer = 0;
function toast(message) {
  els.toast.textContent = message;
  els.toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    els.toast.hidden = true;
  }, 2600);
}

async function loadData() {
  state.statusMessage = '正在读取政策库…';
  renderStatus();
  const [indexResult, annotationResult, notesResult] = await Promise.allSettled([
    loadJson(INDEX_PATH, PREVIEW_INDEX),
    loadJson(ANNOTATIONS_PATH, PREVIEW_ANNOTATIONS),
    loadJson(NOTES_PATH, PREVIEW_NOTES),
  ]);

  let indexOk = false;
  let viaHost = false;
  if (indexResult.status === 'fulfilled' && Array.isArray(indexResult.value?.value?.documents)) {
    state.docs = indexResult.value.value.documents;
    state.generatedAt = indexResult.value.value.generated_at || '';
    indexOk = true;
    viaHost = indexResult.value.viaHost;
  } else {
    state.docs = Array.isArray(FALLBACK_INDEX.documents) ? FALLBACK_INDEX.documents : [];
    state.generatedAt = FALLBACK_INDEX.generated_at || '';
  }

  state.annotations = annotationResult.status === 'fulfilled' && annotationResult.value?.value?.items
    ? annotationResult.value.value.items
    : {};
  state.notes = notesResult.status === 'fulfilled' && Array.isArray(notesResult.value?.value?.notes)
    ? notesResult.value.value.notes
    : [];
  state.preview = !viaHost;
  state.loaded = true;
  state.statusMessage = indexOk
    ? `已读取 ${state.docs.length} 条`
    : `预览模式：${indexResult.status === 'rejected' ? indexResult.reason?.message || '未连接 OpenChamber' : '索引为空'}`;

  if (state.selectedId && !state.docs.some((doc) => doc.doc_id === state.selectedId)) {
    state.selectedId = '';
  }
  render();
}

els.search.addEventListener('input', () => {
  state.search = els.search.value;
  renderFilters();
  renderMain();
});

els.refresh.addEventListener('click', () => void loadData());

els.close.addEventListener('click', () => {
  void host.close().catch(() => undefined);
});

document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
    event.preventDefault();
    if (state.editing) void saveAnnotation();
    return;
  }

  if (event.key === 'Escape') {
    if (document.activeElement === els.search) {
      state.search = '';
      els.search.value = '';
      renderFilters();
      renderMain();
      els.search.blur();
      return;
    }
    if (state.editing) {
      cancelEdit();
      return;
    }
    if (state.selectedId) {
      closeDoc();
    }
    return;
  }

  const target = event.target;
  const typing = target instanceof HTMLElement
    && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
  if (event.key === '/' && !typing) {
    event.preventDefault();
    els.search.focus();
  }
});

els.main.addEventListener('click', (event) => {
  const anchor = event.target.closest('a[href]');
  if (!anchor) return;
  const href = anchor.getAttribute('href');
  if (!href) return;
  event.preventDefault();
  if (/^https?:/i.test(href) || href.startsWith(LOCAL_BASE)) {
    void openUrl(href);
  } else {
    toast(`链接：${href}`);
  }
});

host.onReady((ctx) => {
  state.surface = ctx.surface || 'panel';
  state.directory = ctx.directory || '';
  state.session = ctx.session || null;
  document.body.dataset.theme = ctx.theme?.mode === 'dark' ? 'dark' : 'light';
  document.body.dataset.surface = state.surface;
  renderStatus();
  if (state.preview) void loadData();
});

host.onSession((session) => {
  state.session = session;
  renderStatus();
});

render();
void loadData();

