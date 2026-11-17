// qualification-registry/v1 的 schema + 策略校验（与插件共用同一实现）
// Run: npm run check:qual
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateQualData } from './qualification-schema.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dataPath = join(here, '..', 'data', 'qualifications.json');

const data = JSON.parse(await readFile(dataPath, 'utf8'));
const errors = validateQualData(data);

if (errors.length) {
  console.error(`qualifications.json 校验失败（${errors.length} 项）：`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

const conditionCount = data.items.reduce((sum, item) => sum + item.conditions.length, 0);
console.log(`qualifications.json OK · ${data.items.length} 项 · ${conditionCount} 条条件 · r${data.revision} · schema/policy 全部通过`);

