import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dataPath = join(here, '..', 'data', 'notes.json');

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
    });
  },
};
