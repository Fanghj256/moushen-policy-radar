// Tests for qualification_list / read / write. Backs up and restores qualifications.json.
import assert from 'node:assert/strict';
import { readFile, writeFile, rm } from 'node:fs/promises';
import plugin from '../plugin/index.js';

const dataPath = new URL('../data/qualifications.json', import.meta.url);
const backupPath = new URL('../data/qualifications.bak.json', import.meta.url);
const changelogPath = new URL('../data/qualifications.changelog.jsonl', import.meta.url);
const backup = await readFile(dataPath, 'utf8');

// 测试不得污染真实审计日志与备份，结束后原样还原/删除
let bakBefore = null;
let logBefore = null;
try { bakBefore = await readFile(backupPath, 'utf8'); } catch { bakBefore = null; }
try { logBefore = await readFile(changelogPath, 'utf8'); } catch { logBefore = null; }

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

const call = async (name, input) => JSON.parse((await tools.get(name).execute(input)).content);
const raw = async (name, input) => (await tools.get(name).execute(input)).content;

try {
  assert.deepEqual(
    [...tools.keys()].filter((n) => n.startsWith('qualification_')).sort(),
    ['qualification_list', 'qualification_read', 'qualification_write'],
  );
  console.log('PASS tools registered: qualification_list / read / write');

  const before = JSON.parse(backup);
  const list = await call('qualification_list', {});
  assert.equal(list.total, before.items.length);
  assert.equal(list.items.length, before.items.length);
  assert.equal(list.revision, before.revision);
  console.log(`PASS list: ${list.total} items, r${list.revision}`);

  const hitech = await call('qualification_read', { id: 'Q-HITECH' });
  assert.equal(hitech.id, 'Q-HITECH');
  assert.equal(hitech.conditions.length, 6);
  console.log('PASS read Q-HITECH: 6 conditions');

  const rejected = await raw('qualification_write', {
    item: {
      id: 'Q-HITECH',
      conditions: [{ text: '差距：知识产权不足，建议尽快补齐', tag: '其他', source_id: 's1' }],
    },
  });
  assert.ok(rejected.includes('写入被拒绝') && rejected.includes('建议'), rejected);
  console.log('PASS write rejects banned word 建议/差距/不足/尽快');

  const noSource = await raw('qualification_write', {
    item: {
      id: 'Q-HITECH',
      status: '筹备',
      conditions: [{ text: '研发人员 ≥ 10 人', tag: '人员' }],
    },
  });
  assert.ok(noSource.includes('source_id'), noSource);
  console.log('PASS write rejects condition without source_id');

  const legal = await call('qualification_write', {
    item: { id: 'Q-HITECH', notes: '测试写入（会自动还原）' },
    expected_revision: before.revision,
  });
  assert.equal(legal.ok, true);
  assert.equal(legal.action, 'updated');
  assert.equal(legal.revision, before.revision + 1);
  assert.ok(legal.changed.includes('notes'), JSON.stringify(legal.changed));
  console.log(`PASS legal write: r${legal.revision}, changed=${legal.changed.join(',')}`);

  const conflict = await raw('qualification_write', {
    item: { id: 'Q-HITECH', notes: '冲突测试' },
    expected_revision: before.revision,
  });
  assert.ok(conflict.includes('REVISION_CONFLICT'), conflict);
  console.log('PASS stale expected_revision -> REVISION_CONFLICT');

  const dry = await call('qualification_write', {
    item: { id: 'Q-HITECH', notes: 'dry run' },
    dry_run: true,
  });
  assert.equal(dry.dry_run, true);
  assert.ok(dry.changed.includes('notes'));
  console.log('PASS dry_run returns diff without revision bump');

  const extraKey = await raw('qualification_write', {
    item: { id: 'Q-HITECH', unexpected_field: 'x' },
    dry_run: true,
  });
  assert.ok(extraKey.includes('BAD_ITEM'), extraKey);
  console.log('PASS extra field rejected by shared validator');

  const badOrder = await raw('qualification_write', {
    item: { id: 'Q-HITECH', order: 1000 },
    dry_run: true,
  });
  assert.ok(badOrder.includes('BAD_ITEM'), badOrder);
  console.log('PASS order out of range rejected');

  const badLabel = await raw('qualification_write', {
    item: { id: 'Q-HITECH', sources: [{ id: 's1', label: '短', url: 'https://example.com/a' }] },
    dry_run: true,
  });
  assert.ok(badLabel.includes('BAD_SOURCE'), badLabel);
  console.log('PASS short source label rejected');

  console.log('\nALL QUALIFICATION TOOL TESTS PASSED');
} finally {
  await writeFile(dataPath, backup);
  if (bakBefore === null) await rm(backupPath, { force: true });
  else await writeFile(backupPath, bakBefore);
  if (logBefore === null) await rm(changelogPath, { force: true });
  else await writeFile(changelogPath, logBefore);
  console.log('restored data/qualifications.json, changelog and backup');
}
