import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateQualData as validateQualRegistry } from '../scripts/qualification-schema.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dataPath = join(here, '..', 'data', 'notes.json');
const libraryRoot = join(here, '..', '..', '政策库');
const libraryIndexPath = join(libraryRoot, '00_索引', 'index.json');
const libraryAnnotationsPath = join(libraryRoot, '00_索引', 'annotations.json');

async function load() {
  try {
    const text = await readFile(dataPath, 'utf8');
    const parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.notes)) return { notes: [] };
    return parsed;
  } catch {
    return { notes: [] };
  }
}

async function save(data) {
  await mkdir(dirname(dataPath), { recursive: true });
  await writeFile(dataPath, JSON.stringify(data, null, 2), 'utf8');
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function findNote(notes, { id, title }) {
  if (id) {
    const byId = notes.find((note) => note.id === id);
    if (byId) return byId;
  }
  if (title) {
    const exact = notes.find((note) => note.title === title);
    if (exact) return exact;
    const partial = notes.find((note) => note.title.includes(title));
    if (partial) return partial;
  }
  return null;
}

async function loadLibrary() {
  try {
    const text = await readFile(libraryIndexPath, 'utf8');
    const parsed = JSON.parse(text);
    return Array.isArray(parsed.documents) ? parsed : { documents: [] };
  } catch {
    return { documents: [] };
  }
}

async function loadLibraryAnnotations() {
  try {
    const text = await readFile(libraryAnnotationsPath, 'utf8');
    const parsed = JSON.parse(text);
    return parsed && typeof parsed.items === 'object' && parsed.items ? parsed.items : {};
  } catch {
    return {};
  }
}

function libraryRow(doc, annotation = {}) {
  return {
    doc_id: doc.doc_id,
    title: doc.title,
    level: doc.level,
    type: doc.type,
    publish_date: doc.publish_date,
    issuer: doc.issuer,
    status: annotation.status || doc.status,
    summary: annotation.summary || doc.summary,
    path: doc.path,
  };
}

// ---- qualification registry ----
const qualPath = join(here, '..', 'data', 'qualifications.json');
const qualBackupPath = join(here, '..', 'data', 'qualifications.bak.json');
const qualChangelogPath = join(here, '..', 'data', 'qualifications.changelog.jsonl');
const QUAL_SCHEMA = 'qualification-registry/v1';
const QUAL_LEVELS = ['区级', '市级', '国家级'];
const QUAL_KINDS = ['认定', '入库', '资金', '待核'];
const QUAL_STATUSES = ['已完成', '复核中', '申报中', '筹备', '未启动', '待核实', '已失效'];
const QUAL_TAGS = ['年限', '人员', '费用', '知识产权', '收入', '规模', '材料', '程序', '其他'];
const QUAL_BANNED = ['缺', '差距', '不足', '不够', '建议', '应补', '待补', '短板', '未达标', '需补', '补足', '争取', '尽快', '下一步'];
const RE_DATE = /^\d{4}-\d{2}-\d{2}$/;
const RE_ID = /^Q-[A-Z0-9-]{2,24}$/;
const RE_SOURCE_ID = /^s[0-9]{1,2}$/;

async function loadQual() {
  try {
    const parsed = JSON.parse(await readFile(qualPath, 'utf8'));
    if (parsed?.schema !== QUAL_SCHEMA || !Array.isArray(parsed.items)) return null;
    return parsed;
  } catch {
    return null;
  }
}

// 与 scripts/check-qualifications.mjs 共用同一套规则，避免 dry_run 漏过非法数据
function validateQualData(data) {
  return validateQualRegistry(data);
}

async function appendQualChangelog(entry) {
  try {
    await mkdir(dirname(qualChangelogPath), { recursive: true });
    const { appendFile } = await import('node:fs/promises');
    await appendFile(qualChangelogPath, `${JSON.stringify(entry)}\n`, 'utf8');
  } catch {
    // audit is best-effort; do not fail a successful write
  }
}

export default {
  id: 'moushen-policy-workbench',
  async setup(ctx) {
    await ctx.tool.transform((editor) => {
      editor.namespace({
        name: 'workbench',
        description: 'Moushen policy workbench notes and shell UI data',
      });

      editor.add({
        name: 'list',
        description: 'List notes in the Moushen policy workbench. Returns id, title, group, tab and updated date.',
        input: {
          type: 'object',
          properties: {},
          additionalProperties: false,
        },
        execute: async () => {
          const data = await load();
          const rows = data.notes.map((note) => ({
            id: note.id,
            title: note.title,
            group: note.group,
            tab: note.tab,
            updated: note.updated,
          }));
          return { content: JSON.stringify(rows, null, 2) };
        },
      });

      editor.add({
        name: 'read',
        description: 'Read one workbench note by id or title. Returns title, metadata and content.',
        input: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'Note id, for example n1.' },
            title: { type: 'string', description: 'Note title, exact or partial.' },
          },
          additionalProperties: false,
        },
        execute: async (input) => {
          const data = await load();
          const note = findNote(data.notes, input || {});
          if (!note) {
            return { content: 'No note matched that id or title. Call workbench_list to see available notes.' };
          }
          return {
            content: JSON.stringify(
              {
                id: note.id,
                title: note.title,
                group: note.group,
                tab: note.tab,
                updated: note.updated,
                content: note.content,
              },
              null,
              2,
            ),
          };
        },
      });

      editor.add({
        name: 'write',
        description: 'Create or update a workbench note. If id or title matches an existing note it updates it; otherwise it creates a new note.',
        input: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'Existing note id to update. Omit to create.' },
            title: { type: 'string', description: 'Note title. Required.' },
            content: { type: 'string', description: 'Full Markdown/plain text content. Required.' },
            group: { type: 'string', description: 'Optional group, default Agent.' },
            tab: { type: 'string', enum: ['today', 'library'], description: 'Optional tab, default library.' },
          },
          required: ['title', 'content'],
          additionalProperties: false,
        },
        execute: async (input) => {
          const data = await load();
          const existing = findNote(data.notes, input || {});
          const now = today();
          if (existing) {
            existing.title = input.title;
            existing.content = input.content;
            existing.updated = now;
            if (input.group) existing.group = input.group;
            if (input.tab) existing.tab = input.tab;
            await save(data);
            return { content: `Updated ${existing.id}: ${existing.title}` };
          }
          const note = {
            id: input.id || `n-${Date.now()}`,
            title: input.title,
            group: input.group || 'Agent',
            tab: input.tab || 'library',
            updated: now,
            content: input.content,
          };
          data.notes.push(note);
          await save(data);
          return { content: `Created ${note.id}: ${note.title}` };
        },
      });

      editor.add({
        name: 'library_search',
        description: 'Search the local policy library (政策库) by keyword, level and type. Returns doc_id, title, level, type, date, issuer, status, summary and path.',
        input: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'Keyword in title, issuer, doc number, theme, business line or summary.' },
            level: { type: 'string', enum: ['国家', '部委', '上海', '区级园区', '国际', '研究', '报告'], description: 'Optional level filter.' },
            type: { type: 'string', enum: ['原文', '新闻', '解读', '数据', '申报', '竞品', '报告'], description: 'Optional type filter.' },
            limit: { type: 'integer', minimum: 1, maximum: 50, description: 'Maximum results, default 10.' },
          },
          additionalProperties: false,
        },
        execute: async (input) => {
          const data = await loadLibrary();
          const annotations = await loadLibraryAnnotations();
          const summaryOf = (doc) => annotations[doc.doc_id]?.summary || doc.summary || '';
          const query = String(input?.query || '').trim().toLowerCase();
          let docs = data.documents.filter((doc) => doc.type !== '报告');
          if (input?.level) docs = docs.filter((doc) => doc.level === input.level);
          if (input?.type) docs = docs.filter((doc) => doc.type === input.type);
          if (query) {
            docs = docs.filter((doc) => {
              const haystack = `${doc.title} ${doc.issuer} ${doc.doc_number} ${(doc.theme || []).join(' ')} ${(doc.business_line || []).join(' ')} ${summaryOf(doc)}`.toLowerCase();
              return haystack.includes(query);
            });
            const score = (doc) => {
              const title = `${doc.title}`.toLowerCase();
              const theme = `${(doc.theme || []).join(' ')}`.toLowerCase();
              const rest = `${doc.issuer || ''} ${doc.doc_number || ''} ${summaryOf(doc)}`.toLowerCase();
              return (title.includes(query) ? 5 : 0) + (theme.includes(query) ? 2 : 0) + (rest.includes(query) ? 1 : 0);
            };
            docs = docs.slice().sort((a, b) => score(b) - score(a) || String(b.publish_date).localeCompare(String(a.publish_date)));
          }
          const limit = Math.min(Math.max(Number(input?.limit) || 10, 1), 50);
          const rows = docs.slice(0, limit).map((doc) => libraryRow(doc, annotations[doc.doc_id] || {}));
          return { content: JSON.stringify({ total: docs.length, returned: rows.length, documents: rows }, null, 2) };
        },
      });

      editor.add({
        name: 'library_read',
        description: 'Read one policy library document by doc_id. Returns metadata plus the full Markdown text.',
        input: {
          type: 'object',
          properties: {
            doc_id: { type: 'string', description: 'Stable document id, for example CN-2026-c10fdb48.' },
          },
          required: ['doc_id'],
          additionalProperties: false,
        },
        execute: async (input) => {
          const data = await loadLibrary();
          const doc = data.documents.find((item) => item.doc_id === input?.doc_id);
          if (!doc) {
            return { content: 'No library document matched that doc_id. Call workbench_library_search first.' };
          }
          if (!doc.path || doc.path.includes('..')) {
            return { content: 'Document path is missing or unsafe.' };
          }
          try {
            const content = await readFile(join(libraryRoot, doc.path), 'utf8');
            const annotations = await loadLibraryAnnotations();
            const annotation = annotations[doc.doc_id] || {};
            return {
              content: JSON.stringify({
                doc_id: doc.doc_id,
                title: doc.title,
                level: doc.level,
                type: doc.type,
                publish_date: doc.publish_date,
                issuer: doc.issuer,
                doc_number: doc.doc_number,
                status: annotation.status || doc.status,
                source_url: doc.source_url,
                path: doc.path,
                summary: annotation.summary || doc.summary,
                judgment: annotation.judgment || '',
                annotation,
                content,
              }, null, 2),
            };
          } catch (error) {
            return { content: `Failed to read ${doc.path}: ${error?.message || error}` };
          }
        },
      });

      editor.add({
        name: 'qualification_list',
        description: 'List qualifications in the registry (held and target). Returns compact rows: id, name, bucket, level, status, earliest window, condition/source counts.',
        input: {
          type: 'object',
          properties: {
            bucket: { type: 'string', enum: ['held', 'target', 'all'], description: 'Default all.' },
            level: { type: 'string', enum: QUAL_LEVELS, description: 'Optional level filter.' },
            status: { type: 'string', enum: QUAL_STATUSES, description: 'Optional status filter.' },
            query: { type: 'string', description: 'Match name, id, doc number, condition text or source label.' },
            limit: { type: 'integer', minimum: 1, maximum: 200, description: 'Default 50.' },
          },
          additionalProperties: false,
        },
        execute: async (input) => {
          const data = await loadQual();
          if (!data) return { content: '资质数据缺失或 schema 不符。' };
          const query = String(input?.query || '').trim().toLowerCase();
          let items = data.items.slice();
          if (input?.bucket && input.bucket !== 'all') items = items.filter((i) => i.bucket === input.bucket);
          if (input?.level) items = items.filter((i) => i.level === input.level);
          if (input?.status) items = items.filter((i) => i.status === input.status);
          if (query) {
            items = items.filter((i) => [
              i.id, i.name, i.short_name,
              ...(i.conditions || []).map((c) => c.text),
              ...(i.sources || []).map((s) => `${s.label} ${s.doc_number || ''}`),
            ].join(' ').toLowerCase().includes(query));
          }
          const limit = Math.min(Math.max(Number(input?.limit) || 50, 1), 200);
          const rows = items.slice(0, limit).map((i) => ({
            id: i.id,
            name: i.name,
            bucket: i.bucket,
            level: i.level,
            status: i.status,
            earliest: i.earliest?.text || '—',
            conditions: (i.conditions || []).length,
            sources: (i.sources || []).length,
            updated_at: i.updated_at,
          }));
          return {
            content: JSON.stringify({
              total: items.length,
              returned: rows.length,
              revision: data.revision,
              updated_at: data.updated_at,
              items: rows,
            }, null, 2),
          };
        },
      });

      editor.add({
        name: 'qualification_read',
        description: 'Read one qualification by id or name (exact then partial). Returns the full record plus revision.',
        input: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'Qualification id, for example Q-HITECH.' },
            name: { type: 'string', description: 'Qualification name, exact or partial.' },
          },
          additionalProperties: false,
        },
        execute: async (input) => {
          const data = await loadQual();
          if (!data) return { content: '资质数据缺失或 schema 不符。' };
          const id = String(input?.id || '').trim();
          const name = String(input?.name || '').trim();
          const item = (id && data.items.find((i) => i.id === id))
            || (name && (data.items.find((i) => i.name === name) || data.items.find((i) => i.name.includes(name))));
          if (!item) return { content: '没有匹配的资质。先调用 qualification_list。' };
          return { content: JSON.stringify({ ...item, revision: data.revision }, null, 2) };
        },
      });

      editor.add({
        name: 'qualification_write',
        description: 'Create or update a qualification. Validates conditions/sources/paths/banned words, supports expected_revision optimistic concurrency and dry_run. Writes a backup and audit log.',
        input: {
          type: 'object',
          required: ['item'],
          properties: {
            item: { type: 'object', description: 'Full record, or just the fields to change (id or name required for matching).' },
            expected_revision: { type: 'integer', minimum: 1, description: 'Optimistic concurrency; mismatch rejects the write.' },
            dry_run: { type: 'boolean', description: 'Validate and return the diff without writing.' },
          },
          additionalProperties: false,
        },
        execute: async (input) => {
          const data = await loadQual();
          if (!data) return { content: '资质数据缺失或 schema 不符，拒绝写入。' };
          const patch = input?.item;
          if (!patch || typeof patch !== 'object') return { content: '写入被拒绝：\n- item 必须是对象。' };

          const idx = data.items.findIndex((i) => (patch.id && i.id === patch.id) || (patch.name && i.name === patch.name));
          const existing = idx >= 0 ? data.items[idx] : null;
          const merged = existing ? { ...existing, ...patch } : { ...patch };
          merged.updated_at = today();
          if (!merged.updated_by) merged.updated_by = 'agent';
          const nextItems = data.items.slice();
          if (existing) nextItems[idx] = merged;
          else nextItems.push(merged);
          const next = { ...data, items: nextItems };

          if (input?.expected_revision != null && Number(input.expected_revision) !== data.revision) {
            return { content: `REVISION_CONFLICT：expected_revision=${input.expected_revision}，当前 revision=${data.revision}。请重新读取后再写。` };
          }

          const errs = validateQualData(next);
          if (errs.length) return { content: `写入被拒绝：\n${errs.map((e) => `- ${e}`).join('\n')}` };

          const changed = existing
            ? Object.keys(patch).filter((k) => JSON.stringify(existing[k]) !== JSON.stringify(patch[k]))
            : Object.keys(patch);
          const action = existing ? 'updated' : 'created';
          const newRevision = data.revision + 1;

          if (input?.dry_run) {
            return { content: JSON.stringify({ ok: true, dry_run: true, action, id: merged.id, revision: newRevision, changed, warnings: [] }, null, 2) };
          }

          try {
            await writeFile(qualBackupPath, JSON.stringify(data, null, 2), 'utf8');
            const written = { ...next, revision: newRevision, updated_at: today() };
            await writeFile(qualPath, JSON.stringify(written, null, 2), 'utf8');
            const reread = await loadQual();
            const rereadErrs = reread ? validateQualData(reread) : ['写后重新读取失败'];
            if (rereadErrs.length) {
              await writeFile(qualPath, JSON.stringify(data, null, 2), 'utf8');
              return { content: `写入后校验失败，已回滚：\n${rereadErrs.map((e) => `- ${e}`).join('\n')}` };
            }
            await appendQualChangelog({ ts: new Date().toISOString(), tool: 'qualification_write', action, id: merged.id, changed, revision: newRevision });
            return { content: JSON.stringify({ ok: true, action, id: merged.id, revision: newRevision, changed, warnings: [] }, null, 2) };
          } catch (error) {
            return { content: `写入失败：${error?.message || error}` };
          }
        },
      });
    });
  },
};
