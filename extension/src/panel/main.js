import { connectHost } from '@openchamber/sdk';
import MarkdownIt from 'markdown-it';
import { renderQualificationMap } from './qualification-map.js';
import FALLBACK_INDEX from '../../../政策库/00_索引/index.json';

const LIB_ROOT = '政府事务/2026-11-政策监测工作台/政策库';
const PROJECT_ROOT = '政府事务/2026-11-政策监测工作台';
const INDEX_PATH = `${LIB_ROOT}/00_索引/index.json`;
const ANNOTATIONS_PATH = `${LIB_ROOT}/00_索引/annotations.json`;
const NOTES_PATH = '政府事务/2026-11-政策监测工作台/extension/data/notes.json';
const QUAL_PATH = '政府事务/2026-11-政策监测工作台/extension/data/qualifications.json';
const LOCAL_BASE = 'http://127.0.0.1:17865/';

// 静态预览时，从项目根或扩展页面相对路径读取同一份文件
const PREVIEW_INDEX = [
  './index.json',
  `/${LIB_ROOT}/00_索引/index.json`,
  '../../政策库/00_索引/index.json',
];
const PREVIEW_ANNOTATIONS = [
  `/${LIB_ROOT}/00_索引/annotations.json`,
  '../../政策库/00_索引/annotations.json',
];
const PREVIEW_NOTES = [
  `/${PROJECT_ROOT}/extension/data/notes.json`,
  '../data/notes.json',
];
const PREVIEW_QUAL = [
  `/${PROJECT_ROOT}/extension/data/qualifications.json`,
  '../data/qualifications.json',
];

const host = connectHost();
const md = new MarkdownIt({ html: false, linkify: true, breaks: false });

const TABS = [
  { id: 'today', label: '今日' },
  { id: 'library', label: '政策库' },
  { id: 'apply', label: '申报' },
  { id: 'reports', label: '报告' },
  { id: 'settings', label: '设置' },
];

const QUAL_LEVELS = [
  { id: 'all', label: '全部' },
  { id: '区级', label: '区级' },
  { id: '市级', label: '市级' },
  { id: '国家级', label: '国家级' },
];
const QUAL_STATUSES = ['全部', '已完成', '复核中', '申报中', '筹备', '未启动', '待核实', '已失效'];

const LEVELS = [
  { id: 'all', label: '全部' },
  { id: '国家', label: '国家' },
  { id: '部委', label: '部委' },
  { id: '上海', label: '上海' },
  { id: '区级园区', label: '区级园区' },
  { id: '国际', label: '国际' },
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
  { id: '日报', label: '日报' },
  { id: '周报', label: '周报' },
  { id: '月报', label: '月报' },
  { id: '季报', label: '季报' },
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
  qualifications: [],
  qualRevision: 0,
  qualUpdatedAt: '',
  qualXmind: null,
  qualError: '',
  qualId: '',
  qualScroll: 0,
  qualMap: '',
  qualLevel: 'all',
  qualStatus: '全部',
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
      <button id="close" class="btn ghost close" type="button" aria-label="关闭" title="关闭">✕</button>
    </header>
    <nav id="tabs" class="tabs" role="tablist" aria-label="工作台视图"></nav>
    <div id="filters" class="filters"></div>
    <main id="main" class="main" role="tabpanel" aria-labelledby="tab-today"></main>
    <footer class="foot">
      <span id="status"></span>
      <span id="meta"></span>
    </footer>
  </div>
  <div id="toast" class="toast" role="status" aria-live="polite" hidden></div>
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

function qualTone(status) {
  if (status === '已完成') return 'ok';
  if (status === '复核中' || status === '申报中') return 'info';
  if (status === '筹备' || status === '待核实') return 'warn';
  return 'muted';
}

function sourceHref(s) {
  if (s?.url) return s.url;
  if (s?.path) return LOCAL_BASE + encodeURI(s.path.replaceAll('\\', '/'));
  return '#';
}

function qualMatches(q) {
  if (state.qualLevel !== 'all' && q.level !== state.qualLevel) return false;
  if (state.qualStatus !== '全部' && q.status !== state.qualStatus) return false;
  const query = state.search.trim().toLowerCase();
  if (!query) return true;
  return [
    q.id, q.name, q.short_name, q.issuer, q.authority,
    ...(q.conditions || []).map((c) => c.text),
    ...(q.sources || []).map((s) => `${s.label} ${s.doc_number || ''}`),
  ].join(' ').toLowerCase().includes(query);
}

function sortQuals(items, bucket) {
  return items.slice().sort((a, b) => {
    if (bucket === 'held') {
      return String(a.review?.due || '9999').localeCompare(String(b.review?.due || '9999'))
        || a.name.localeCompare(b.name, 'zh-CN');
    }
    return String(a.earliest?.from || '9999').localeCompare(String(b.earliest?.from || '9999'))
      || (a.order ?? 0) - (b.order ?? 0)
      || a.name.localeCompare(b.name, 'zh-CN');
  });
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
    today: policyDocs().filter((doc) => daysAgo(doc.first_seen || doc.imported_at || doc.publish_date) === 0).length,
    library: policyDocs().length,
    apply: state.qualifications.length,
  };
  for (const tab of TABS) {
    const button = el('button', `tab${state.tab === tab.id ? ' active' : ''}`);
    button.type = 'button';
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', state.tab === tab.id ? 'true' : 'false');
    button.id = `tab-${tab.id}`;
    button.setAttribute('aria-controls', 'main');
    button.append(el('span', 'tab-label', tab.label));
    if (counts[tab.id]) button.append(el('span', 'tab-count', counts[tab.id]));
    button.addEventListener('click', () => {
      state.tab = tab.id;
      els.main.setAttribute('aria-labelledby', `tab-${tab.id}`);
      state.selectedId = '';
      state.editing = false;
      state.qualId = '';
      state.qualMap = '';
      state.search = '';
      els.search.value = '';
      syncSearchPlaceholder();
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

function syncSearchPlaceholder() {
  const apply = state.tab === 'apply';
  els.search.placeholder = apply ? '搜索资质、条件、文号…' : '搜索标题、文号、发文机关、关键词…';
  els.search.setAttribute('aria-label', apply ? '搜索资质' : '搜索政策库');
}

function renderFilters() {
  els.filters.replaceChildren();
  if (state.tab === 'settings' || state.selectedId || state.qualId || state.qualMap) {
    els.filters.hidden = true;
    return;
  }
  els.filters.hidden = false;

  if (state.tab === 'apply') {
    const row = el('div', 'filter-row');
    row.append(el('span', 'filter-label', '级别'));
    for (const level of QUAL_LEVELS) {
      row.append(chip(level.label, state.qualLevel === level.id, () => {
        state.qualLevel = level.id;
        renderFilters();
        renderMain();
      }));
    }
    const right = el('div', 'filter-right');
    right.append(
      selectControl('状态', QUAL_STATUSES, state.qualStatus, (value) => {
        state.qualStatus = value;
        renderFilters();
        renderMain();
      }),
      el('span', 'filter-count', `共 ${state.qualifications.filter(qualMatches).length} 项`),
    );
    row.append(right);
    els.filters.append(row);
    return;
  }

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
    head.append(el('h2', 'section-title', '近期重点'), el('span', 'section-note', '按层级、类型和日期自动挑选，可点开编辑摘要'));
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
    empty.append(el('div', 'empty-title', '还没有报告'), el('div', 'empty-sub', '日报、周报、月报、季报、专题和向上简报放在政策库的 06_报告输出 里，生成后会自动进入索引。'));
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
    ['资质工具', 'qualification_list / read / write（OpenCode 插件）'],
    ['资质数据', 'data/qualifications.json · qualification-registry/v1'],
    ['索引 schema', 'policy-library-index/v1'],
  ]));
  return wrap;
}

const QUAL_XMIND_SVG = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><rect x="1" y="6.5" width="3.5" height="3" rx="1"/><rect x="11" y="1.5" width="3.5" height="3" rx="1"/><rect x="11" y="6.5" width="3.5" height="3" rx="1"/><rect x="11" y="11.5" width="3.5" height="3" rx="1"/><path d="M4.5 8h2.2V3h4.3M6.7 8h4.3M6.7 8v5h4.3"/></svg>';

function xmindIcon() {
  const holder = el('span');
  holder.innerHTML = QUAL_XMIND_SVG;
  return holder.firstElementChild;
}

function absXmindPath() {
  const x = state.qualXmind;
  if (!x?.path) return '';
  const base = state.directory || 'D:\\moushen';
  return `${base}\\${x.path.replaceAll('/', '\\')}`;
}

const MAP_HTML_REL = '政府事务/2026-11-政策监测工作台/out/qualification-map.html';

function openMapHtml(id = '') {
  const base = state.directory || 'D:\\moushen';
  const abs = `${base}\\${MAP_HTML_REL.replaceAll('/', '\\')}`;
  const url = `file:///${abs.replaceAll('\\', '/')}${id ? `#${encodeURIComponent(id)}` : ''}`;
  host.openUrl(url).catch(() => copyText(abs).then(() => toast('HTML 路径已复制，用浏览器打开')));
}

function openXmind() {
  const x = state.qualXmind;
  if (!x?.path) { toast('还没有生成 Xmind'); return; }
  const abs = absXmindPath();
  const url = `file:///${abs.replaceAll('\\', '/')}`;
  host.openUrl(url).catch(() => copyText(abs).then(() => toast('路径已复制，用 XMind 打开')));
}

function updateXmindViaAgent() {
  const prompt = [
    '在 政府事务/2026-11-政策监测工作台/extension 下执行 npm run build:xmind，从 data/qualifications.json 重新生成 out/qualification-map.xmind。',
    '脚本按 6 条线重建：优质中小企业线、高企线、科技小巨人线、企业技术中心线、知识产权线、待核实与专项。',
    '17 项资质必须全部保留，条件节点与 https 依据 href 全部挂上，根标题固定「资质路线图 · 2026-11」。',
    '生成后核对节点数 = 1 + 6 + 17 + 条件总数，并确保 xmind validate 为 0 error。',
    '只写客观条件与阈值，不写差距、建议、负责人、下一步。',
    '把 xmind.generated_at 与 xmind.source_revision 回写到 qualifications.json。',
  ].join('\n');
  promptAgent(prompt, true, {
    id: 'qualification-xmind',
    title: '资质路线图',
    url: 'https://moushen.local/qualification-xmind',
  })
    .then((result) => toast(result.created ? '已新建会话并交给 Agent 重建路线图' : '已交给 Agent 重建路线图'))
    .catch((e) => toast(`发送失败：${e?.message || e}`));
}
function entryButton(label, onClick, disabled = false) {
  if (state.preview) {
    const button = el('button', 'btn small preview-off', label);
    button.type = 'button';
    button.addEventListener('click', () => toast('预览模式：不写盘'));
    return button;
  }
  return actionButton(label, 'btn small', onClick, disabled);
}

function xmindEntry() {
  const x = state.qualXmind;
  const generated = !!(x && x.generated_at);
  const bar = el('div', 'qual-entry');
  bar.append(xmindIcon());

  const main = el('div', 'qual-entry-main');
  main.append(el('div', 'qual-entry-name', x?.title || '资质路线图'));
  const meta = generated
    ? `生成 ${x.generated_at.slice(5)} · 基于 r${x.source_revision ?? '—'} · 当前 r${state.qualRevision || '—'}`
    : '尚未生成';
  main.append(el('div', 'qual-entry-meta', meta));
  bar.append(main);

  const actions = el('div', 'qual-entry-actions');
  actions.append(actionButton('关系图', 'btn small', () => { state.qualMap = 'all'; render(); }));
  if (state.preview) actions.append(el('span', 'badge badge-muted', '预览'));
  if (!generated) {
    actions.append(entryButton('生成', () => updateXmindViaAgent()));
    actions.append(entryButton('复制路径', () => void copyText(absXmindPath()), true));
  } else {
    actions.append(entryButton('打开', () => void openXmind()));
    actions.append(entryButton('复制路径', () => void copyText(absXmindPath())));
    actions.append(entryButton('让 Agent 更新', () => updateXmindViaAgent()));
  }
  bar.append(actions);
  return bar;
}

function qualRow(q, bucket) {
  const row = el('div', 'qual-row');
  const main = el('div', 'qual-main');

  const name = el('button', 'doc-title qual-name', q.name);
  name.type = 'button';
  name.addEventListener('click', () => { state.qualScroll = els.main.scrollTop; state.qualId = q.id; render(); });
  main.append(name);

  const condText = (q.conditions || []).map((c) => c.text).join('；');
  main.append(el('span', 'doc-summary qual-cond', condText || '条件未取到原文'));

  const when = bucket === 'held' ? q.validity?.text || '—' : q.earliest?.text || '—';
  const meta = el('span', 'qual-mobile-meta');
  meta.append(
    badge(q.status, qualTone(q.status)),
    el('span', '', `${q.level} · ${when}`),
  );
  main.append(meta);

  const badgeCell = el('span', 'qual-badge');
  badgeCell.append(badge(q.status, qualTone(q.status)));

  const src = el('span', 'qual-src');
  if (q.sources?.length) {
    const a = el('a', '', `依据 ${q.sources.length}`);
    a.href = sourceHref(q.sources[0]);
    src.append(a);
  } else {
    src.textContent = '—';
  }

  row.append(main, el('span', 'doc-level', q.level), badgeCell, el('span', 'doc-date', when), src);
  row.setAttribute('role', 'listitem');
  row.setAttribute('aria-label', `${q.name}，${q.level}，${q.status}，${when}`);
  return row;
}

function clearQualFilters() {
  state.qualLevel = 'all';
  state.qualStatus = '全部';
  state.search = '';
  els.search.value = '';
  syncSearchPlaceholder();
  renderFilters();
  renderMain();
}

function qualBlock(title, items, bucket) {
  const columns = bucket === 'held'
    ? ['资质与条件', '级别', '状态', '有效期至', '依据']
    : ['资质与条件', '级别', '状态', '最早可报', '依据'];
  const section = el('section', 'section qual-block');
  const head = el('div', 'qual-block-head');
  head.append(el('h2', 'section-title', title), el('span', 'qual-block-note', `${items.length} 项`));
  section.append(head);

  if (!items.length) {
    const empty = el('div', 'empty');
    empty.append(
      el('div', 'empty-title', bucket === 'held' ? '还没有已认定资质' : '没有匹配的待申报资质'),
      el('div', 'empty-sub', bucket === 'held'
        ? '认定后长期有效、作为其他申报门槛的资质放在这里。'
        : '调整级别、状态，或清空搜索。'),
    );
    const button = el('button', 'btn small', '清空筛选');
    button.type = 'button';
    button.addEventListener('click', clearQualFilters);
    empty.append(button);
    section.append(empty);
    return section;
  }

  const list = el('div', 'doc-list');
  list.setAttribute('role', 'list');
  const h = el('div', 'doc-head qual-head');
  for (const label of columns) h.append(el('span', '', label));
  list.append(h);
  for (const q of items) list.append(qualRow(q, bucket));
  section.append(list);
  return section;
}

function renderApply() {
  const wrap = el('div', 'page');
  const head = el('div', 'page-head');
  head.append(
    el('h1', 'page-title', '资质申报'),
    el('span', 'page-note', `只列条件原文与依据 · r${state.qualRevision || '—'} · ${state.qualUpdatedAt || '—'}`),
  );
  wrap.append(head, xmindEntry());

  if (state.qualError) {
    const notice = el('div', 'notice');
    notice.append(el('span', 'notice-text', state.qualError));
    notice.append(actionButton('重试', 'btn small', () => void loadData()));
    wrap.append(notice);
    return wrap;
  }

  const all = state.qualifications.filter(qualMatches);
  wrap.append(
    qualBlock('已有资质', sortQuals(all.filter((q) => q.bucket === 'held'), 'held'), 'held'),
    qualBlock('待申报资质', sortQuals(all.filter((q) => q.bucket === 'target'), 'target'), 'target'),
  );
  return wrap;
}

function isNoSessionError(error) {
  const message = String(error?.message || error || '');
  return error?.code === 'NO_SESSION' || /请先打开一个会话|NO_SESSION|no session/i.test(message);
}

async function promptAgent(text, send, meta = {}) {
  try {
    const result = await host.prompt({ text, send });
    if (result?.sent === 'no-model') throw new Error('当前没有可用模型，请先在 OpenChamber 里选择模型');
    if (result?.sent === 'failed') throw new Error('当前会话发送失败');
    return { created: false };
  } catch (error) {
    if (!isNoSessionError(error)) throw error;
    const created = await host.startSession({
      providerId: 'moushen-policy-workbench',
      id: meta.id || `workbench-${Date.now()}`,
      title: meta.title || '工作台',
      url: meta.url || 'https://moushen.local/workbench',
      navigation: 'open',
    });
    if (!created?.sessionId) throw new Error('新建会话失败');
    const result = await host.prompt({ text, send });
    if (result?.sent === 'no-model') throw new Error('当前没有可用模型，请先在 OpenChamber 里选择模型');
    if (result?.sent === 'failed') throw new Error('新会话发送失败');
    return { created: true };
  }
}

async function sendQual(q, send, prefix = '') {
  const parts = [
    `【资质申报】${q.name}`,
    `id：${q.id}`,
    `${q.level} · ${q.kind} · ${q.status} · ${q.earliest?.text || q.validity?.text || '—'}`,
    `依据：${(q.sources || []).map((s) => s.label).join('；') || '—'}`,
    `条件：${(q.conditions || []).map((c) => c.text).join('；') || '条件未取到原文'}`,
  ];
  const text = prefix ? `${prefix}\n\n${parts.join('\n')}` : parts.join('\n');
  try {
    const result = await promptAgent(text, send, {
      id: q.id,
      title: q.name,
      url: `https://moushen.local/qualification/${encodeURIComponent(q.id)}`,
    });
    toast(
      result.created
        ? (send ? '已新建会话并发送' : '已新建会话，内容已放入输入框')
        : (send ? '已发送到当前会话' : '已放入输入框'),
    );
  } catch (error) {
    toast(`发送失败：${error?.message || error}`);
  }
}

function renderQualDetail(q) {
  const wrap = el('div', 'detail-wrap');
  const detail = el('div', 'detail');

  const back = el('button', 'back-link', '← 返回');
  back.type = 'button';
  back.addEventListener('click', () => {
    state.qualId = '';
    render();
    els.main.scrollTop = state.qualScroll;
  });
  detail.append(back, el('h1', 'detail-title', q.name));

  const meta = el('div', 'meta');
  meta.append(metaChip(q.level || '—'));
  if (q.level_note) meta.append(metaChip(q.level_note));
  meta.append(metaChip(q.kind || '—'));
  if (q.issuer) meta.append(metaChip(q.issuer));
  const primarySource = (q.sources || [])[0];
  if (primarySource?.doc_number) meta.append(metaChip(primarySource.doc_number, true));
  meta.append(badge(q.status, qualTone(q.status)));
  detail.append(meta);

  const links = el('div', 'detail-links');
  for (const s of q.sources || []) {
    links.append(actionButton(s.label, 'link-btn', () => void openUrl(sourceHref(s))));
  }
  links.append(actionButton('依据原文 · 复制 id', 'link-btn', () => void copyText(q.id)));
  detail.append(links);

  const condBlock = el('section', 'note-block');
  const condHead = el('div', 'note-head');
  condHead.append(el('h2', 'note-title', '条件 / 依据'));
  condHead.append(el('span', 'note-sub', `${(q.conditions || []).length} 条 · 核对 ${q.updated_at || '—'}`));
  condBlock.append(condHead);
  if (!(q.conditions || []).length) {
    condBlock.append(el('div', 'note-empty', '条件未取到原文。'));
  } else {
    const list = el('ol', 'qual-cond-list');
    (q.conditions || []).forEach((c, i) => {
      const item = el('li', 'qual-cond-item');
      item.append(el('span', 'qual-cond-idx', String(i + 1).padStart(2, '0')));
      const body = el('div', 'qual-cond-body');
      body.append(el('div', 'qual-cond-text', c.text));
      const cmeta = el('div', 'qual-cond-meta');
      cmeta.append(el('span', '', c.tag || '其他'));
      const source = (q.sources || []).find((s) => s.id === c.source_id);
      if (source) {
        cmeta.append(el('span', '', '·'));
        cmeta.append(el('a', '', source.doc_number || source.label));
        cmeta.lastChild.href = sourceHref(source);
      }
      body.append(cmeta);
      item.append(body);
      list.append(item);
    });
    condBlock.append(list);
  }
  detail.append(condBlock);

  const rows = [
    ['最早可报', q.earliest?.text || '—'],
    ['有效期', q.validity?.text || '—'],
    ['取得批次', q.obtained?.text || '—'],
    ['复核', q.review?.text || '—'],
  ];
  detail.append(settingCard('窗口 / 持有信息', rows));

  if ((q.sources || []).length) {
    const srcSection = el('section', 'section');
    const srcHead = el('div', 'section-head');
    srcHead.append(el('h2', 'section-title', '依据'), el('span', 'section-note', `${q.sources.length} 项`));
    srcSection.append(srcHead);
    const list = el('ul', 'qual-src-list');
    for (const s of q.sources) {
      const item = el('li', 'qual-src-item');
      item.append(el('span', 'qual-src-id', s.id || '—'));
      const a = el('a', '', `${s.label}${s.doc_number ? ` · ${s.doc_number}` : ''} ↗`);
      a.href = sourceHref(s);
      item.append(a);
      list.append(item);
    }
    srcSection.append(list);
    detail.append(srcSection);
  }
  wrap.append(detail);

  const bar = el('div', 'action-bar');
  bar.append(
    actionButton('放入对话', 'btn ghost', () => void sendQual(q, false)),
    actionButton('让 Agent 核对', 'btn', () => void sendQual(q, true, '请核对这条资质的条件原文与依据是否仍然有效，只核对、不写建议。')),
    actionButton('复制 id', 'btn ghost', () => void copyText(q.id)),
    actionButton('条件图', 'btn', () => { state.qualMap = q.id; render(); }),
  );
  wrap.append(bar);
  return wrap;
}

function renderMain() {
  els.main.replaceChildren();
  if (state.tab === 'apply') {
    if (state.qualMap) {
      const focusId = state.qualMap === 'all' ? '' : state.qualMap;
      const view = renderQualificationMap(state.qualifications, focusId, state.qualRevision);
      view.addEventListener('click', (event) => {
        const target = event.target.closest('[data-back],[data-open-item],[data-open-xmind],[data-copy-xmind],[data-open-html],[data-open-total]');
        if (!target) return;
        if (target.dataset.back) {
          state.qualMap = '';
          state.qualId = focusId;
          render();
          return;
        }
        if (target.dataset.openItem) {
          state.qualMap = '';
          state.qualId = target.dataset.openItem;
          render();
          return;
        }
        if (target.dataset.openXmind !== undefined) {
          void openXmind();
          return;
        }
        if (target.dataset.copyXmind !== undefined) {
          void copyText(absXmindPath());
          return;
        }
        if (target.dataset.openTotal !== undefined) {
          state.qualMap = 'all';
          render();
          return;
        }
        if (target.dataset.openHtml !== undefined) {
          void openMapHtml(focusId);
        }
      });
      els.main.append(view);
      return;
    }
    if (state.qualId) {
      const q = state.qualifications.find((item) => item.id === state.qualId);
      if (q) {
        els.main.append(renderQualDetail(q));
        return;
      }
      state.qualId = '';
    }
    els.main.append(renderApply());
    return;
  }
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

async function readProjectFile(path, previewPaths) {
  try {
    const result = await host.readFile(path);
    return { content: result.content, viaHost: true };
  } catch (error) {
    const candidates = Array.isArray(previewPaths) ? previewPaths : [previewPaths];
    for (const previewPath of candidates) {
      if (!previewPath) continue;
      try {
        const response = await fetch(previewPath, { cache: 'no-store' });
        if (response.ok) return { content: await response.text(), viaHost: false };
      } catch {
        // 试下一个候选路径
      }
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
    const result = await readProjectFile(
      `${LIB_ROOT}/${doc.path}`,
      [`/${LIB_ROOT}/${doc.path}`, `../../政策库/${doc.path}`],
    );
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
    const result = await promptAgent(text, send, {
      id: doc.doc_id,
      title: doc.title,
      url: doc.source_url || `https://moushen.local/doc/${encodeURIComponent(doc.doc_id)}`,
    });
    toast(
      result.created
        ? (send ? '已新建会话并发送' : '已新建会话，内容已放入输入框')
        : (send ? '已发送到当前会话' : '已放入输入框'),
    );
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
  els.meta.textContent = `${policyCount} 条政策 / 资料 · ${reportCount} 份报告 · 资质 ${state.qualifications.length} 项 · ${state.generatedAt || '索引未生成'}`;
  els.previewBadge.hidden = !state.preview;
  els.close.hidden = state.surface !== 'dialog';
}

function render() {
  syncSearchPlaceholder();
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
  const [indexResult, annotationResult, notesResult, qualResult] = await Promise.allSettled([
    loadJson(INDEX_PATH, PREVIEW_INDEX),
    loadJson(ANNOTATIONS_PATH, PREVIEW_ANNOTATIONS),
    loadJson(NOTES_PATH, PREVIEW_NOTES),
    loadJson(QUAL_PATH, PREVIEW_QUAL),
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

  if (qualResult.status === 'fulfilled' && qualResult.value?.value?.schema === 'qualification-registry/v1') {
    const data = qualResult.value.value;
    state.qualifications = Array.isArray(data.items) ? data.items : [];
    state.qualRevision = data.revision || 0;
    state.qualUpdatedAt = data.updated_at || '';
    state.qualXmind = data.xmind || null;
    state.qualError = '';
  } else {
    state.qualifications = [];
    state.qualXmind = null;
    state.qualError = `资质数据读取失败：${
      qualResult.status === 'rejected'
        ? qualResult.reason?.message || qualResult.reason
        : `schema 不匹配（${qualResult.value?.value?.schema || '缺失'}）`}`;
  }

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
    if (state.tab === 'apply') return;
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
    if (state.qualMap) {
      const focusId = state.qualMap === 'all' ? '' : state.qualMap;
      state.qualMap = '';
      state.qualId = focusId;
      render();
      return;
    }
    if (state.qualId) {
      state.qualId = '';
      render();
      els.main.scrollTop = state.qualScroll;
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

