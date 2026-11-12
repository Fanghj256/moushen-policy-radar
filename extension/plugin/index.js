import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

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
            level: { type: 'string', enum: ['国家', '部委', '上海', '区级园区', '研究', '报告'], description: 'Optional level filter.' },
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
    });
  },
};
