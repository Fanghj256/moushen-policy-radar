import { readFile, writeFile } from 'node:fs/promises';
import plugin from '../plugin/index.js';

const dataPath = new URL('../data/notes.json', import.meta.url);
const backup = await readFile(dataPath, 'utf8');

try {
  const tools = new Map();
  const ctx = {
    tool: {
      transform: async (fn) => {
        fn({
          namespace: () => undefined,
          add: (tool) => tools.set(tool.name, tool),
        });
      },
    },
  };

  await plugin.setup(ctx);
  console.log('tools:', [...tools.keys()].join(', '));

  const list = await tools.get('list').execute({});
  console.log('list:', list.content);

  const read = await tools.get('read').execute({ id: 'n1' });
  console.log('read n1:', read.content.slice(0, 120));

  const write = await tools.get('write').execute({
    title: '插件测试',
    content: '这是 Agent 写入的测试内容。',
  });
  console.log('write:', write.content);

  const after = await tools.get('list').execute({});
  console.log('after:', after.content);
} finally {
  await writeFile(dataPath, backup);
  console.log('restored data/notes.json');
}
