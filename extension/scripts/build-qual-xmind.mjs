// 从 qualifications.json 确定性重建 Xmind 总图：17 项、全部条件、https 依据挂 href
// 用法：npm run build:xmind（读取既有 out/qualification-map.xmind 作模板，复用其主题与版式）
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_PATH = path.join(ROOT, 'data', 'qualifications.json');
const XMIND_PATH = path.resolve(ROOT, '..', 'out', 'qualification-map.xmind');

const LINES = [
  { title: '优质中小企业线', ids: ['Q-CXX', 'Q-KJXZ', 'Q-ZJTX', 'Q-LITTLE'] },
  { title: '高企线', ids: ['Q-HITECH'] },
  { title: '科技小巨人线', ids: ['Q-GAZELLE-P', 'Q-GAZELLE'] },
  { title: '企业技术中心线', ids: ['Q-XH-TC', 'Q-SH-TC', 'Q-NAT-TC'] },
  { title: '知识产权线', ids: ['Q-IP-PILOT', 'Q-IP-DEMO'] },
  { title: '待核实与专项', ids: ['Q-XH-DUAL', 'Q-CHAMPION', 'Q-HQ', 'Q-FIRST', 'Q-STANDARD'] },
];

const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
const items = Array.isArray(data.items) ? data.items : [];

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;

const whenOf = (q) => (q.bucket === 'held' ? q.validity?.text : q.earliest?.text) || '—';

function noteText(q) {
  const docs = (q.sources || []).map((s) => s.doc_number || s.label).filter(Boolean);
  return [q.id, ...docs].join(' / ');
}

function topic(title, extra = {}) {
  return { id: newId(), title, titleUnedited: true, ...extra };
}

function conditionNode(condition, q) {
  const source = (q.sources || []).find((s) => s.id === condition.source_id);
  const extra = {};
  if (source?.url) extra.href = source.url;
  const note = [condition.tag, source?.doc_number || source?.label].filter(Boolean).join(' / ');
  if (note) {
    extra.notes = { plain: { content: note }, realHTML: { content: note } };
    extra.notesDisplay = 'block';
  }
  return topic(condition.text, extra);
}

function itemNode(q) {
  const title = [q.name, q.level, q.status, whenOf(q)].filter(Boolean).join(' · ');
  const extra = { notes: { plain: { content: noteText(q) }, realHTML: { content: noteText(q) } }, notesDisplay: 'block' };
  const primary = (q.sources || []).find((s) => s.url);
  if (primary) extra.href = primary.url;
  const conditions = (q.conditions || []).map((c) => conditionNode(c, q));
  if (conditions.length) extra.children = { attached: conditions };
  return topic(title, extra);
}

function buildTree() {
  const seen = new Set();
  const branches = [];
  for (const line of LINES) {
    const list = line.ids.map((id) => items.find((q) => q.id === id)).filter(Boolean);
    list.forEach((q) => seen.add(q.id));
    if (!list.length) continue;
    branches.push(topic(line.title, { children: { attached: list.map(itemNode) } }));
  }
  const rest = items.filter((q) => !seen.has(q.id));
  if (rest.length) branches.push(topic('其他', { children: { attached: rest.map(itemNode) } }));
  return branches;
}

if (!fs.existsSync(XMIND_PATH)) {
  console.error(`缺少 Xmind 模板：${XMIND_PATH}`);
  process.exit(1);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qual-xmind-'));
const zipCopy = path.join(tmp, 'template.zip');
const unzipDir = path.join(tmp, 'un');
fs.copyFileSync(XMIND_PATH, zipCopy);
execSync(`powershell -NoProfile -Command "Expand-Archive -LiteralPath '${zipCopy}' -DestinationPath '${unzipDir}' -Force"`, { stdio: 'pipe' });

const contentPath = path.join(unzipDir, 'content.json');
const sheets = JSON.parse(fs.readFileSync(contentPath, 'utf8'));
const sheet = sheets[0];
const root = sheet.rootTopic;
const ROOT_TITLE = '资质路线图 · 2026-11';
root.title = ROOT_TITLE;
root.titleUnedited = true;
root.children = { attached: buildTree() };

fs.writeFileSync(contentPath, JSON.stringify(sheets), 'utf8');

const outZip = path.join(tmp, 'out.zip');
execSync(`powershell -NoProfile -Command "Compress-Archive -Path '${path.join(unzipDir, '*')}' -DestinationPath '${outZip}' -Force"`, { stdio: 'pipe' });
fs.copyFileSync(outZip, XMIND_PATH);
fs.rmSync(tmp, { recursive: true, force: true });

const countNodes = (node) => 1 + ((node.children?.attached) || []).reduce((sum, child) => sum + countNodes(child), 0);
const conditionCount = items.reduce((sum, q) => sum + (q.conditions || []).length, 0);
const hrefCount = (() => {
  let n = 0;
  const walk = (node) => {
    if (node.href) n += 1;
    ((node.children?.attached) || []).forEach(walk);
  };
  walk(root);
  return n;
})();

let validation = 'skipped';
try {
  validation = execSync(`xmind validate "${XMIND_PATH}" --quiet`, { stdio: 'pipe' }).toString().trim() || 'ok';
} catch (error) {
  validation = `failed: ${error.message}`;
}

console.log(JSON.stringify({
  ok: true,
  out: XMIND_PATH,
  items: items.length,
  conditions: conditionCount,
  nodes: countNodes(root),
  hrefs: hrefCount,
  validation,
}, null, 2));

