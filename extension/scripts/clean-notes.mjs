import { readFile, writeFile } from 'node:fs/promises';

const path = new URL('../data/notes.json', import.meta.url);
const data = JSON.parse(await readFile(path, 'utf8'));
const before = data.notes.length;
data.notes = data.notes.filter((note) => note.group !== '00 开始' && note.title !== '工作台使用说明');
await writeFile(path, JSON.stringify(data, null, 2), 'utf8');
console.log(`${before} -> ${data.notes.length} notes`);

