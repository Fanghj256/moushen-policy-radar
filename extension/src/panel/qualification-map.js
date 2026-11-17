// 资质关系图：面板内 HTML/SVG 视图，数据全部来自 qualifications.json
const LINES = [
  { title: '优质中小企业线', ids: ['Q-CXX', 'Q-KJXZ', 'Q-ZJTX', 'Q-LITTLE'] },
  { title: '高企线', ids: ['Q-HITECH'] },
  { title: '科技小巨人线', ids: ['Q-GAZELLE-P', 'Q-GAZELLE'] },
  { title: '企业技术中心线', ids: ['Q-XH-TC', 'Q-SH-TC', 'Q-NAT-TC'] },
  { title: '知识产权线', ids: ['Q-IP-PILOT', 'Q-IP-DEMO'] },
  { title: '待核实与专项', ids: ['Q-XH-DUAL', 'Q-CHAMPION', 'Q-HQ', 'Q-FIRST', 'Q-STANDARD'] },
];

function h(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

function statusTone(status) {
  if (status === '已完成') return 'ok';
  if (status === '复核中' || status === '申报中') return 'info';
  if (status === '筹备' || status === '待核实') return 'warn';
  return 'muted';
}

function statusBadge(status) {
  return h('span', `badge badge-${statusTone(status)}`, status);
}

function emphasize(text) {
  const frag = document.createDocumentFragment();
  const re = /(\d+(?:\.\d+)?(?:\s*[%万亿项人件分年月日])?)/g;
  let last = 0;
  let match;
  while ((match = re.exec(text))) {
    if (match.index > last) frag.append(text.slice(last, match.index));
    frag.append(h('b', 'qmap-num', match[1]));
    last = re.lastIndex;
  }
  if (last < text.length) frag.append(text.slice(last));
  return frag;
}

function whenOf(q) {
  if (q.bucket === 'held') return q.validity?.text || '—';
  return q.earliest?.text || '—';
}

function itemMeta(q) {
  return [q.level, whenOf(q)].filter(Boolean).join(' · ');
}

function condNode(condition, big = false) {
  const li = h('li', big ? 'qmap-cond qmap-cond-lg' : 'qmap-cond');
  const text = h('span', 'qmap-cond-text');
  text.append(emphasize(condition.text));
  li.append(text);
  if (condition.tag) li.append(h('span', 'qmap-tag', condition.tag));
  return li;
}

function toolbar(focused) {
  const bar = h('div', 'qmap-toolbar');
  if (!focused) {
    const xmind = h('button', 'btn small', '打开 Xmind');
    xmind.type = 'button';
    xmind.dataset.openXmind = '';
    const copy = h('button', 'btn small ghost', '复制 Xmind 路径');
    copy.type = 'button';
    copy.dataset.copyXmind = '';
    bar.append(xmind, copy);
  }
  const html = h('button', focused ? 'btn small' : 'btn small ghost', '在浏览器打开 HTML');
  html.type = 'button';
  html.dataset.openHtml = '';
  bar.append(html);
  if (focused) {
    const total = h('button', 'btn small ghost', '查看总图');
    total.type = 'button';
    total.dataset.openTotal = '';
    bar.append(total);
  }
  return bar;
}

function singleView(item) {
  const wrap = h('div', 'qmap qmap-single');
  const root = h('div', 'qmap-root');
  root.append(h('div', 'qmap-root-name', item.name));
  const meta = h('div', 'qmap-root-meta');
  meta.append(statusBadge(item.status));
  meta.append(h('span', 'qmap-root-sub', [item.level, item.kind, whenOf(item)].filter(Boolean).join(' · ')));
  root.append(meta);
  wrap.append(root);

  const conditions = item.conditions || [];
  if (!conditions.length) {
    wrap.append(h('div', 'qmap-empty', '条件未取到原文。'));
    return wrap;
  }
  const list = h('ul', 'qmap-conds qmap-conds-lg');
  for (const condition of conditions) list.append(condNode(condition, true));
  wrap.append(list);
  if ((item.sources || []).length) {
    const note = h('div', 'qmap-source');
    note.append(h('span', 'qmap-source-label', '依据'));
    note.append(h('span', '', item.sources.map((s) => s.doc_number || s.label).join(' · ')));
    wrap.append(note);
  }
  return wrap;
}

function branchView(title, items) {
  const branch = h('section', 'qmap-branch');
  const head = h('div', 'qmap-branch-head');
  head.append(h('h2', 'qmap-branch-title', title));
  head.append(h('span', 'qmap-branch-count', `${items.length} 项`));
  branch.append(head);

  const list = h('ul', 'qmap-items');
  for (const item of items) {
    const li = h('li', 'qmap-item');
    const head2 = h('div', 'qmap-item-head');
    const name = h('button', 'qmap-name', item.name);
    name.type = 'button';
    name.dataset.openItem = item.id;
    head2.append(name);
    head2.append(statusBadge(item.status));
    li.append(head2);
    li.append(h('div', 'qmap-item-meta', itemMeta(item)));

    const conditions = item.conditions || [];
    if (conditions.length) {
      const ul = h('ul', 'qmap-conds');
      for (const condition of conditions) ul.append(condNode(condition));
      li.append(ul);
    }
    list.append(li);
  }
  branch.append(list);
  return branch;
}

export function renderQualificationMap(items, focusId, revision) {
  const page = h('div', 'page qmap-page');
  const back = h('button', 'back-link', '← 返回');
  back.type = 'button';
  back.dataset.back = focusId ? 'detail' : 'list';
  page.append(back);

  const focus = focusId ? items.find((q) => q.id === focusId) : null;
  const head = h('div', 'page-head');
  head.append(h('h1', 'page-title', focus ? focus.name : '资质路线图'));
  head.append(h('span', 'page-note', focus
    ? `条件图 · ${(focus.conditions || []).length} 条条件`
    : `6 条线 · ${items.length} 项 · r${revision || '—'}`));
  page.append(head, toolbar(!!focus));

  if (focus) {
    page.append(singleView(focus));
    return page;
  }

  const map = h('div', 'qmap');
  const root = h('div', 'qmap-root');
  root.append(h('div', 'qmap-root-name', '资质路线图 · 2026-11'));
  root.append(h('div', 'qmap-root-sub', `${items.length} 项 · 6 条线`));
  map.append(root);

  const seen = new Set();
  for (const line of LINES) {
    const list = line.ids
      .map((id) => items.find((q) => q.id === id))
      .filter(Boolean);
    list.forEach((q) => seen.add(q.id));
    if (list.length) map.append(branchView(line.title, list));
  }
  const rest = items.filter((q) => !seen.has(q.id));
  if (rest.length) map.append(branchView('其他', rest));
  page.append(map);
  return page;
}

