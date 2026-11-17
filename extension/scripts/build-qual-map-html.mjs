// 从 qualifications.json 生成独立的 HTML 资质关系图（可直接双击打开，也可带 #ID 只看单项）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_PATH = path.join(ROOT, 'data', 'qualifications.json');
const OUT_PATH = path.resolve(ROOT, '..', 'out', 'qualification-map.html');

const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
const items = Array.isArray(data.items) ? data.items : [];

const LINES = [
  { title: '优质中小企业线', ids: ['Q-CXX', 'Q-KJXZ', 'Q-ZJTX', 'Q-LITTLE'] },
  { title: '高企线', ids: ['Q-HITECH'] },
  { title: '科技小巨人线', ids: ['Q-GAZELLE-P', 'Q-GAZELLE'] },
  { title: '企业技术中心线', ids: ['Q-XH-TC', 'Q-SH-TC', 'Q-NAT-TC'] },
  { title: '知识产权线', ids: ['Q-IP-PILOT', 'Q-IP-DEMO'] },
  { title: '待核实与专项', ids: ['Q-XH-DUAL', 'Q-CHAMPION', 'Q-HQ', 'Q-FIRST', 'Q-STANDARD'] },
];

const esc = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const tone = (status) => {
  if (status === '已完成') return 'ok';
  if (status === '复核中' || status === '申报中') return 'info';
  if (status === '筹备' || status === '待核实') return 'warn';
  return 'muted';
};

const whenOf = (q) => (q.bucket === 'held' ? q.validity?.text : q.earliest?.text) || '—';

const emphasize = (text) => esc(text).replace(
  /(\d+(?:\.\d+)?(?:\s*[%万亿项人件分年月日])?)/g,
  '<b class="num">$1</b>',
);

function itemHtml(q) {
  const conditions = Array.isArray(q.conditions) ? q.conditions : [];
  const conds = conditions.length
    ? `<ul class="conds">${conditions.map((c) => `
        <li><span class="cond">${emphasize(c.text)}</span><span class="tag">${esc(c.tag || '其他')}</span></li>`).join('')}
      </ul>`
    : '<p class="empty">条件未取到原文。</p>';
  const sources = (q.sources || []).map((s) => esc(s.doc_number || s.label)).join(' · ');
  return `
    <article class="item" id="${esc(q.id)}">
      <div class="item-head">
        <h3>${esc(q.name)}</h3>
        <span class="badge ${tone(q.status)}">${esc(q.status)}</span>
      </div>
      <p class="meta">${esc([q.level, q.kind, whenOf(q)].filter(Boolean).join(' · '))}</p>
      ${conds}
      ${sources ? `<p class="src">依据 ${sources}</p>` : ''}
    </article>`;
}

function branchHtml(line, list) {
  return `
    <section class="branch">
      <div class="branch-head">
        <h2>${esc(line.title)}</h2>
        <span class="count">${list.length} 项</span>
      </div>
      ${list.map(itemHtml).join('')}
    </section>`;
}

const seen = new Set();
const branches = [];
for (const line of LINES) {
  const list = line.ids.map((id) => items.find((q) => q.id === id)).filter(Boolean);
  list.forEach((q) => seen.add(q.id));
  if (list.length) branches.push(branchHtml(line, list));
}
const rest = items.filter((q) => !seen.has(q.id));
if (rest.length) branches.push(branchHtml({ title: '其他' }, rest));

const nav = items.map((q) => `<a href="#${esc(q.id)}" data-id="${esc(q.id)}">${esc(q.name)}</a>`).join('');
const built = new Date().toISOString().slice(0, 10);

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>资质路线图 · 2026-11</title>
<style>
  :root {
    --bg:#f8fafc; --panel:#ffffff; --panel-2:#f1f5f9; --text:#1e293b; --muted:#57657a;
    --border:#e2e8f0; --accent:#a94f32; --accent-soft:#fdf0ea;
    --green:#15803d; --amber:#b45309; --blue:#1d4ed8;
    --mono:"JetBrains Mono","Cascadia Code",Consolas,monospace;
    --font:"PingFang SC","Microsoft YaHei","Noto Sans SC",system-ui,sans-serif;
  }
  * { box-sizing: border-box; }
  html, body { margin:0; }
  body { background:var(--bg); color:var(--text); font-family:var(--font); font-size:14px; line-height:1.6; }
  header { position:sticky; top:0; z-index:5; display:flex; flex-wrap:wrap; gap:8px 18px;
    align-items:flex-end; justify-content:space-between; padding:16px 24px 14px;
    background:color-mix(in srgb,var(--bg) 92%,transparent); backdrop-filter:blur(6px);
    border-bottom:1px solid var(--border); }
  header h1 { margin:0; font-size:19px; letter-spacing:.2px; }
  header .sub { margin:3px 0 0; color:var(--muted); font-family:var(--mono); font-size:11px; }
  header .all { color:var(--accent); text-decoration:none; font-size:13px; border:1px solid var(--border);
    border-radius:6px; padding:4px 10px; background:var(--panel); }
  .layout { display:grid; grid-template-columns:220px minmax(0,1fr); gap:22px;
    max-width:1180px; margin:0 auto; padding:18px 24px 60px; }
  nav { position:sticky; top:88px; align-self:start; display:flex; flex-direction:column; gap:2px;
    max-height:calc(100vh - 120px); overflow:auto; padding-right:6px; }
  nav .nav-title { color:var(--muted); font-size:11px; letter-spacing:.08em; margin:0 0 6px; }
  nav a { color:var(--text); text-decoration:none; font-size:12.5px; padding:3px 8px;
    border-left:2px solid transparent; border-radius:0 4px 4px 0; }
  nav a:hover { background:var(--panel-2); color:var(--accent); }
  nav a.active { border-left-color:var(--accent); background:var(--accent-soft); color:var(--accent); }
  main { min-width:0; display:flex; flex-direction:column; gap:17px; }
  .branch { position:relative; padding-left:18px; border-left:1px solid var(--border); margin-left:6px; }
  .branch::before { content:""; position:absolute; left:-1px; top:13px; width:11px; height:1px; background:var(--border); }
  .branch-head { display:flex; align-items:baseline; gap:8px; margin:0 0 8px; }
  .branch-head h2 { margin:0; font-size:13px; font-weight:600; }
  .count { color:var(--muted); font-family:var(--mono); font-size:11px; }
  .item { margin:0 0 8px; padding:11px 14px; border:1px solid var(--border); border-radius:8px;
    background:var(--panel); }
  .item-head { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
  .item-head h3 { margin:0; font-size:13.5px; font-weight:600; }
  .meta { margin:2px 0 0; color:var(--muted); font-family:var(--mono); font-size:10.5px; }
  .badge { display:inline-flex; align-items:center; height:19px; padding:0 7px; border-radius:4px;
    border:1px solid var(--border); font-size:10.5px; white-space:nowrap; background:var(--panel-2); color:var(--muted); }
  .badge.ok { color:var(--green); border-color:color-mix(in srgb,var(--green) 30%,transparent); background:color-mix(in srgb,var(--green) 8%,var(--panel)); }
  .badge.warn { color:var(--amber); border-color:color-mix(in srgb,var(--amber) 30%,transparent); background:color-mix(in srgb,var(--amber) 8%,var(--panel)); }
  .badge.info { color:var(--blue); border-color:color-mix(in srgb,var(--blue) 28%,transparent); background:color-mix(in srgb,var(--blue) 8%,var(--panel)); }
  .conds { list-style:none; margin:7px 0 0; padding:0 0 0 13px; border-left:1px solid var(--border);
    display:flex; flex-direction:column; gap:2px; }
  .conds li { position:relative; padding-left:12px; font-size:12px; }
  .conds li::before { content:""; position:absolute; left:-13px; top:9px; width:9px; height:1px; background:var(--border); }
  .tag { margin-left:6px; padding:0 4px; border:1px solid var(--border); border-radius:3px;
    color:var(--muted); font-size:9.5px; white-space:nowrap; }
  .num { color:var(--accent); font-weight:600; font-variant-numeric:tabular-nums; }
  .src { margin:7px 0 0; padding-top:7px; border-top:1px dashed var(--border);
    color:var(--muted); font-size:10.5px; }
  .empty { margin:6px 0 0; color:var(--muted); font-size:12px; }
  [hidden] { display:none !important; }
  body.focused .branch:first-of-type { border-left-color:transparent; }
  @media (max-width:820px) {
    .layout { grid-template-columns:minmax(0,1fr); padding:14px 14px 40px; }
    nav { position:static; max-height:none; flex-direction:row; flex-wrap:wrap; gap:4px; }
    nav a { border-left:0; border:1px solid var(--border); border-radius:20px; padding:2px 9px; }
    nav a.active { border-color:var(--accent); }
    header { padding:12px 14px 10px; }
  }
  @media print {
    header { position:static; background:none; }
    nav { display:none; }
    .layout { display:block; max-width:none; padding:0; }
    .item { break-inside:avoid; }
    body { background:#fff; }
  }
</style>
</head>
<body>
<header>
  <div>
    <h1>资质路线图 · 2026-11</h1>
    <p class="sub">${items.length} 项 · 6 条线 · 只列条件原文与依据 · r${esc(data.revision)} · ${esc(data.updated_at)}</p>
  </div>
  <a class="all" href="#" id="showAll">显示全部</a>
</header>
<div class="layout">
  <nav>
    <p class="nav-title">资质索引</p>
    ${nav}
  </nav>
  <main id="map">
    ${branches.join('')}
  </main>
</div>
<script>
  (function () {
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('nav a[data-id]'));
    function apply() {
      var id = decodeURIComponent(location.hash.replace(/^#/, ''));
      var focus = id && document.getElementById(id);
      document.body.classList.toggle('focused', !!focus);
      document.querySelectorAll('.item').forEach(function (node) {
        node.hidden = !!focus && node.id !== id;
      });
      document.querySelectorAll('.branch').forEach(function (branch) {
        var visible = branch.querySelector('.item:not([hidden])');
        branch.hidden = !!focus && !visible;
      });
      navLinks.forEach(function (a) {
        a.classList.toggle('active', !!focus && a.getAttribute('data-id') === id);
      });
      if (focus) focus.scrollIntoView({ block: 'center' });
    }
    window.addEventListener('hashchange', apply);
    document.getElementById('showAll').addEventListener('click', function (event) {
      event.preventDefault();
      history.replaceState(null, '', location.pathname);
      apply();
    });
    apply();
  })();
</script>
<p style="max-width:1180px;margin:0 auto;padding:0 24px 28px;color:#57657a;font-size:10.5px;font-family:var(--mono)">
  数据源 extension/data/qualifications.json · 生成 ${built} · 打开 #资质ID 只看单项
</p>
</body>
</html>
`;

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, html, 'utf8');

const conditionCount = items.reduce((sum, q) => sum + (q.conditions || []).length, 0);
console.log(JSON.stringify({
  ok: true,
  out: OUT_PATH,
  items: items.length,
  conditions: conditionCount,
  bytes: Buffer.byteLength(html, 'utf8'),
}, null, 2));

