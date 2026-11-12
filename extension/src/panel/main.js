import { connectHost } from '@openchamber/sdk';
import FALLBACK from '../../data/notes.json';

const DATA_PATH = '政府事务/2026-11-政策监测工作台/extension/data/notes.json';
const host = connectHost();

const state = {
  data: JSON.parse(JSON.stringify(FALLBACK)),
  selectedId: FALLBACK.notes[0]?.id || '',
  tab: 'today',
  search: '',
  preview: true,
  ready: false,
  loaded: false,
  surface: 'panel',
  directory: '',
  session: null,
  status: '正在连接 OpenChamber…',
};

const root = document.querySelector('#root');
root.innerHTML = `
  <div class="shell">
    <header class="top">
      <div class="brand">
        <div class="mark">▦</div>
        <div class="brand-text">
          <div class="title">工作台</div>
          <div class="sub">政策监测 · 空壳 UI</div>
        </div>
        <span class="badge" id="preview-badge" hidden>预览</span>
      </div>
      <div class="top-actions">
        <input id="search" class="search" placeholder="搜索笔记 / 政策 / 术语…" />
        <button id="refresh" class="btn ghost" title="重新读取 data/notes.json">刷新</button>
        <button id="close" class="btn ghost close" title="关闭">✕</button>
      </div>
    </header>
    <nav class="tabs" id="tabs"></nav>
    <div class="body" id="body">
      <aside class="tree" id="tree"></aside>
      <section class="editor" id="editor"></section>
    </div>
    <footer class="foot">
      <span id="status"></span>
      <span id="session"></span>
    </footer>
  </div>
  <div id="toast" class="toast" hidden></div>
`;

const els = {
  tabs: document.querySelector('#tabs'),
  tree: document.querySelector('#tree'),
  editor: document.querySelector('#editor'),
  body: document.querySelector('#body'),
  search: document.querySelector('#search'),
  refresh: document.querySelector('#refresh'),
  close: document.querySelector('#close'),
  status: document.querySelector('#status'),
  session: document.querySelector('#session'),
  previewBadge: document.querySelector('#preview-badge'),
  toast: document.querySelector('#toast'),
};

const TABS = [
  { id: 'today', label: '今日' },
  { id: 'library', label: '政策库' },
  { id: 'settings', label: '设置' },
];

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function selectedNote() {
  return state.data.notes.find((note) => note.id === state.selectedId) || null;
}

function filteredNotes() {
  const q = state.search.trim().toLowerCase();
  let notes = state.data.notes;
  if (q) {
    notes = notes.filter((note) =>
      `${note.title} ${note.group} ${note.content}`.toLowerCase().includes(q),
    );
  } else if (state.tab === 'today') {
    notes = notes.filter((note) => note.tab === 'today');
  }
  return notes;
}

function groupNotes(notes) {
  const groups = [];
  const byName = new Map();
  for (const note of notes) {
    const name = note.group || '未分组';
    if (!byName.has(name)) {
      const group = { name, notes: [] };
      byName.set(name, group);
      groups.push(group);
    }
    byName.get(name).notes.push(note);
  }
  return groups;
}

function renderTabs() {
  els.tabs.replaceChildren();
  for (const tab of TABS) {
    const button = el('button', `tab${state.tab === tab.id ? ' active' : ''}`, tab.label);
    button.type = 'button';
    button.addEventListener('click', () => {
      state.tab = tab.id;
      state.search = '';
      els.search.value = '';
      render();
    });
    els.tabs.append(button);
  }
}

function renderTree() {
  els.tree.replaceChildren();
  els.body.classList.toggle('settings-mode', state.tab === 'settings');
  if (state.tab === 'settings') return;

  const notes = filteredNotes();
  if (!notes.length) {
    els.tree.append(el('div', 'empty', state.search ? '没有匹配的笔记。' : '这个分类还没有内容。'));
    return;
  }

  if (state.search.trim()) {
    els.tree.append(el('div', 'group-title', '搜索结果'));
  }

  for (const group of groupNotes(notes)) {
    els.tree.append(el('div', 'group-title', group.name));
    for (const note of group.notes) {
      const button = el('button', `tree-item${note.id === state.selectedId ? ' active' : ''}`);
      button.type = 'button';
      const title = el('span', 't', note.title);
      const meta = el('span', 'm', `${note.updated || ''}${note.tab === 'today' ? ' · 今日' : ''}`);
      button.append(title, meta);
      button.addEventListener('click', () => {
        state.selectedId = note.id;
        renderTree();
        renderEditor();
      });
      els.tree.append(button);
    }
  }
}

function renderEditor() {
  els.editor.replaceChildren();
  if (state.tab === 'settings') {
    renderSettings();
    return;
  }

  const note = selectedNote();
  if (!note) {
    els.editor.append(el('div', 'empty', '从左边选一条内容。'));
    return;
  }

  const head = el('div', 'editor-head');
  const title = el('input', 'title-input');
  title.value = note.title;
  title.addEventListener('input', () => {
    note.title = title.value;
    renderTree();
  });
  head.append(title);

  const meta = el('div', 'meta');
  meta.append(
    el('span', '', note.group || '未分组'),
    el('span', 'dot'),
    el('span', '', note.updated || ''),
    el('span', 'dot'),
    el('span', '', note.id),
  );
  if (state.preview) meta.append(el('span', 'dot'), el('span', '', '预览数据'));

  const content = el('textarea', 'content-area');
  content.value = note.content;
  content.spellcheck = false;
  content.addEventListener('input', () => {
    note.content = content.value;
  });

  const actions = el('div', 'actions');
  const save = el('button', 'btn primary', '保存');
  save.type = 'button';
  save.addEventListener('click', () => void saveData());

  const compose = el('button', 'btn', '放入对话');
  compose.type = 'button';
  compose.title = '把当前内容放进输入框，不自动发送';
  compose.addEventListener('click', () => void sendToChat(false));

  const send = el('button', 'btn', '发送');
  send.type = 'button';
  send.title = '把当前内容发进当前会话';
  send.addEventListener('click', () => void sendToChat(true));

  const analyze = el('button', 'btn ghost', '让 Agent 分析');
  analyze.type = 'button';
  analyze.addEventListener('click', () =>
    void sendToChat(true, '请从政府事务角度分析这条内容：机会、风险、下一步动作。'),
  );

  const hint = el('span', 'hint', 'Agent 工具：workbench_list / read / write');
  actions.append(save, compose, send, analyze, el('span', 'spacer'), hint);

  els.editor.append(head, meta, content, actions);
}

function settingRow(label, value) {
  const row = el('div', 'setting-row');
  row.append(el('span', 'k', label), el('span', 'v', value));
  return row;
}

function renderSettings() {
  const notes = state.data.notes;
  const updated = notes.reduce((max, note) => (note.updated > max ? note.updated : max), '');

  const wrap = el('div', 'settings');

  const conn = el('div', 'setting-card');
  conn.append(el('h3', '', '连接状态'));
  conn.append(
    settingRow('界面', state.surface),
    settingRow('项目', state.directory || '—'),
    settingRow('会话', state.session ? state.session.title : '未打开会话'),
    settingRow('数据', state.preview ? '预览模式（未写盘）' : '已连接 OpenChamber'),
  );

  const data = el('div', 'setting-card');
  data.append(el('h3', '', '数据文件'));
  data.append(
    settingRow('路径', DATA_PATH),
    settingRow('条数', String(notes.length)),
    settingRow('最近更新', updated || '—'),
  );

  const caps = el('div', 'setting-card');
  caps.append(el('h3', '', '能力'));
  caps.append(
    settingRow('files', '读/写当前项目文件'),
    settingRow('prompt', '把内容放进/发进当前会话'),
    settingRow('plugin', 'Agent 工具：workbench_list / read / write'),
  );

  const actions = el('div', 'setting-actions');
  const reload = el('button', 'btn', '重新读取');
  reload.type = 'button';
  reload.addEventListener('click', () => void loadData());

  const save = el('button', 'btn primary', '保存当前');
  save.type = 'button';
  save.addEventListener('click', () => void saveData());

  const reset = el('button', 'btn ghost', '重置示例数据');
  reset.type = 'button';
  reset.addEventListener('click', () => {
    state.data = JSON.parse(JSON.stringify(FALLBACK));
    state.selectedId = state.data.notes[0]?.id || '';
    state.status = '已恢复示例数据（未写盘）';
    render();
    toast('已恢复示例数据；点“保存当前”才会写盘');
  });

  actions.append(reload, save, reset);
  data.append(actions);

  wrap.append(conn, data, caps);
  els.editor.append(wrap);
}

function renderStatus() {
  els.status.textContent = state.status;
  els.session.textContent = state.session ? `会话：${state.session.title}` : '未打开会话';
  els.previewBadge.hidden = !state.preview;
  els.close.hidden = state.surface !== 'dialog';
}

function render() {
  const visible = filteredNotes();
  if (visible.length && !visible.some((note) => note.id === state.selectedId)) {
    state.selectedId = visible[0].id;
  }
  renderTabs();
  renderTree();
  renderEditor();
  renderStatus();
}

let toastTimer = 0;
function toast(message) {
  els.toast.textContent = message;
  els.toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    els.toast.hidden = true;
  }, 2400);
}

async function loadData() {
  state.status = '正在读取 data/notes.json…';
  renderStatus();
  try {
    const result = await host.readFile(DATA_PATH);
    const parsed = JSON.parse(result.content);
    if (!parsed || !Array.isArray(parsed.notes)) throw new Error('notes 不是数组');
    state.data = parsed;
    state.preview = false;
    state.loaded = true;
    state.status = `已读取 ${parsed.notes.length} 条`;
  } catch (error) {
    state.data = JSON.parse(JSON.stringify(FALLBACK));
    state.preview = true;
    state.loaded = true;
    state.status = `预览模式：${error?.message || '未连接 OpenChamber'}`;
  }
  if (!state.data.notes.some((note) => note.id === state.selectedId)) {
    state.selectedId = state.data.notes[0]?.id || '';
  }
  render();
}

async function saveData() {
  if (state.preview) {
    toast('预览模式下不会写盘；装进 OpenChamber 后才会保存');
    return;
  }
  try {
    await host.writeFile(DATA_PATH, JSON.stringify(state.data, null, 2));
    const now = new Date().toISOString().slice(0, 10);
    const note = selectedNote();
    if (note) note.updated = now;
    state.status = `已保存 ${state.data.notes.length} 条 · ${now}`;
    renderTree();
    renderStatus();
    toast('已保存到 data/notes.json');
  } catch (error) {
    toast(`保存失败：${error?.message || error}`);
  }
}

async function sendToChat(send, prefix = '') {
  const note = selectedNote();
  if (!note) return;
  const body = `【工作台】${note.title}\n\n${note.content}`;
  const text = prefix ? `${prefix}\n\n${body}` : body;
  try {
    await host.prompt({ text, send });
    toast(send ? '已发送到当前会话' : '已放入输入框');
  } catch (error) {
    toast(`发送失败：${error?.message || error}`);
  }
}

els.search.addEventListener('input', () => {
  state.search = els.search.value;
  render();
});

els.refresh.addEventListener('click', () => void loadData());

els.close.addEventListener('click', () => {
  void host.close().catch(() => undefined);
});

host.onReady((ctx) => {
  const first = !state.ready;
  state.ready = true;
  state.surface = ctx.surface || 'panel';
  state.directory = ctx.directory || '';
  state.session = ctx.session || null;
  document.body.dataset.theme = ctx.theme?.mode === 'dark' ? 'dark' : 'light';
  document.body.dataset.surface = state.surface;
  renderStatus();
  // If the first read happened before the project was ready, retry once now.
  if (first && state.preview) void loadData();
});

host.onSession((session) => {
  state.session = session;
  renderStatus();
});

// Render the shell immediately with fallback data, then try the host.
render();
void loadData();
