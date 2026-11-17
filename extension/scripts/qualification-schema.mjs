export const QUAL_SCHEMA = 'qualification-registry/v1';

export const RE_DATE = /^\d{4}-\d{2}-\d{2}$/;
export const RE_ID = /^Q-[A-Z0-9-]{2,24}$/;
export const RE_SOURCE_ID = /^s[0-9]{1,2}$/;
export const LEVELS = ['区级', '市级', '国家级'];
export const KINDS = ['认定', '入库', '资金', '待核'];
export const STATUSES = ['已完成', '复核中', '申报中', '筹备', '未启动', '待核实', '已失效'];
export const TAGS = ['年限', '人员', '费用', '知识产权', '收入', '规模', '材料', '程序', '其他'];
export const BANNED = ['缺', '差距', '不足', '不够', '建议', '应补', '待补', '短板', '未达标', '需补', '补足', '争取', '尽快', '下一步'];

export const REQUIRED_KEYS = ['id', 'name', 'bucket', 'level', 'kind', 'status', 'conditions', 'sources', 'updated_at'];
export const ITEM_KEYS = new Set([
  ...REQUIRED_KEYS, 'short_name', 'level_note', 'issuer', 'authority',
  'earliest', 'obtained', 'validity', 'review', 'requires', 'notes',
  'updated_by', 'sync', 'order',
]);

// Validate a whole qualification-registry/v1 document.
// Returns errors in CODE: message form; empty array means valid.
export function validateQualData(data) {
  const errors = [];
  function fail(code, msg) { errors.push(`${code}: ${msg}`); }

  function checkWindow(value, label) {
    if (value === null) return;
    if (!value || typeof value !== 'object' || Array.isArray(value)) return fail('BAD_WINDOW', `${label} 不是对象`);
    if (typeof value.text !== 'string' || value.text.length < 1 || value.text.length > 32) {
      fail('BAD_WINDOW', `${label}.text 长度应为 1-32`);
    }
    for (const key of ['from', 'to']) {
      if (value[key] != null && !RE_DATE.test(value[key])) fail('BAD_WINDOW', `${label}.${key} 不是 YYYY-MM-DD`);
    }
    if (value.from && value.to && value.from > value.to) fail('BAD_WINDOW', `${label} from > to`);
  }
  function checkSource(source, itemId, index, sourceIds) {
    const tag = `${itemId}.sources[${index}]`;
    if (!source || typeof source !== 'object') return fail('BAD_SOURCE', `${tag} 不是对象`);
    if (!RE_SOURCE_ID.test(source.id || '')) fail('BAD_SOURCE', `${tag}.id 不符合 sN`);
    else sourceIds.add(source.id);
    if (typeof source.label !== 'string' || source.label.length < 2 || source.label.length > 60) {
      fail('BAD_SOURCE', `${tag}.label 长度应为 2-60`);
    }
    const hasUrl = typeof source.url === 'string' && source.url.length > 0;
    const hasPath = typeof source.path === 'string' && source.path.length > 0;
    if (hasUrl === hasPath) fail('BAD_SOURCE', `${tag} 必须恰好有 url 或 path 之一`);
    if (hasUrl && !/^https?:\/\//.test(source.url)) fail('BAD_SOURCE', `${tag}.url 必须是 http(s)`);
    if (hasPath) {
      const p = source.path.replaceAll('\\', '/');
      if (p.includes('..') || !(p.startsWith('项目申报/') || p.startsWith('政策库/'))) {
        fail('UNSAFE_PATH', `${tag}.path 不安全：${source.path}`);
      }
    }
    if (source.date != null && !RE_DATE.test(source.date)) fail('BAD_SOURCE', `${tag}.date 不是 YYYY-MM-DD`);
  }

  function checkCondition(condition, item, index, sourceIds) {
    const tag = `${item.id}.conditions[${index}]`;
    if (!condition || typeof condition !== 'object') return fail('BAD_CONDITION', `${tag} 不是对象`);
    if (typeof condition.text !== 'string' || condition.text.length < 2 || condition.text.length > 80) {
      fail('BAD_CONDITION', `${tag}.text 长度应为 2-80`);
    } else {
      for (const word of BANNED) {
        if (condition.text.includes(word)) {
          fail('EVALUATIVE', `${tag} 出现「${word}」。条件只写原文阈值；差距/建议写在 02-资质路线图.md 的分析段。`);
        }
      }
    }
    if (!TAGS.includes(condition.tag)) fail('BAD_CONDITION', `${tag}.tag 非法：${condition.tag}`);
    if (condition.source_id == null) {
      if (item.status !== '待核实') fail('NO_SOURCE', `${tag} 没有 source_id。补依据，或把 status 改为「待核实」。`);
    } else if (!sourceIds.has(condition.source_id)) {
      fail('NO_SOURCE', `${tag}.source_id=${condition.source_id} 在该资质 sources 中不存在。`);
    }
  }
  function checkItem(item, index) {
    const tag = `items[${index}](${item?.id || '?'})`;
    if (!item || typeof item !== 'object') return fail('BAD_ITEM', `${tag} 不是对象`);
    for (const key of REQUIRED_KEYS) {
      if (!(key in item)) fail('BAD_ITEM', `${tag} 缺字段 ${key}`);
    }
    for (const key of Object.keys(item)) {
      if (!ITEM_KEYS.has(key)) fail('BAD_ITEM', `${tag} 多余字段 ${key}（additionalProperties: false）`);
    }
    if (!RE_ID.test(item.id || '')) fail('BAD_ITEM', `${tag}.id 不符合 Q-*`);
    if (typeof item.name !== 'string' || item.name.length < 2 || item.name.length > 40) fail('BAD_ITEM', `${tag}.name 长度应为 2-40`);
    if (item.short_name != null && item.short_name.length > 12) fail('BAD_ITEM', `${tag}.short_name 超过 12`);
    if (!['held', 'target'].includes(item.bucket)) fail('BAD_ITEM', `${tag}.bucket 非法`);
    if (!LEVELS.includes(item.level)) fail('BAD_ITEM', `${tag}.level 非法`);
    if (item.level_note != null && item.level_note.length > 60) fail('BAD_ITEM', `${tag}.level_note 超过 60`);
    if (!KINDS.includes(item.kind)) fail('BAD_ITEM', `${tag}.kind 非法`);
    if (!STATUSES.includes(item.status)) fail('BAD_ITEM', `${tag}.status 非法`);
    if (item.issuer != null && item.issuer.length > 40) fail('BAD_ITEM', `${tag}.issuer 超过 40`);
    if (item.authority != null && item.authority.length > 40) fail('BAD_ITEM', `${tag}.authority 超过 40`);
    if (!RE_DATE.test(item.updated_at || '')) fail('BAD_ITEM', `${tag}.updated_at 不是 YYYY-MM-DD`);
    if (!['human', 'agent'].includes(item.updated_by)) fail('BAD_ITEM', `${tag}.updated_by 非法`);
    if (!Number.isInteger(item.order) || item.order < 0 || item.order > 999) fail('BAD_ITEM', `${tag}.order 超范围`);

    for (const key of ['earliest', 'obtained', 'validity']) checkWindow(item[key], `${tag}.${key}`);
    if (item.review != null) {
      if (typeof item.review.text !== 'string' || item.review.text.length > 32) fail('BAD_ITEM', `${tag}.review.text 超长`);
      if (item.review.due != null && !RE_DATE.test(item.review.due)) fail('BAD_ITEM', `${tag}.review.due 不是日期`);
    }
    if (item.requires != null) {
      if (!Array.isArray(item.requires) || item.requires.length > 4) fail('BAD_ITEM', `${tag}.requires 超过 4`);
    }
    if (item.notes != null && item.notes.length > 500) fail('BAD_ITEM', `${tag}.notes 超过 500`);
    if (item.sync != null) {
      if (item.sync.pending_sync != null && typeof item.sync.pending_sync !== 'boolean') fail('BAD_ITEM', `${tag}.sync.pending_sync 非布尔`);
      if (item.sync.synced_at != null && !RE_DATE.test(item.sync.synced_at)) fail('BAD_ITEM', `${tag}.sync.synced_at 不是日期`);
    }

  if (!Array.isArray(item.conditions) || item.conditions.length === 0) {
    if (item.status !== '待核实') fail('NO_CONDITION', `${tag} 条件为空，status 必须是「待核实」。`);
  }
  if (!Array.isArray(item.sources) || item.sources.length === 0) {
    if (item.status !== '待核实') fail('NO_SOURCE', `${tag} 没有任何 sources，status 必须是「待核实」。`);
  }
  if (item.bucket === 'held' && item.status !== '已失效' && !(item.validity && item.validity.text)) {
    fail('HELD_NO_VALIDITY', `${tag} 为 held，必须填 validity.text，除非 status 为「已失效」。`);
  }

  const sourceIds = new Set();
  (item.sources || []).forEach((source, i) => checkSource(source, item.id, i, sourceIds));
  (item.conditions || []).forEach((condition, i) => checkCondition(condition, item, i, sourceIds));
  }

  if (data.schema !== QUAL_SCHEMA) fail('BAD_SCHEMA', `schema=${data.schema}`);
  if (!Number.isInteger(data.revision) || data.revision < 1) fail('BAD_SCHEMA', 'revision 必须是 ≥1 的整数');
  if (!RE_DATE.test(data.updated_at || '')) fail('BAD_SCHEMA', 'updated_at 必须是 YYYY-MM-DD');
  if (!Array.isArray(data.items) || data.items.length > 200) fail('BAD_SCHEMA', 'items 必须是数组且不超过 200 项');
  if (data.xmind != null && (!data.xmind.path || !data.xmind.title)) fail('BAD_XMIND', 'xmind 缺 path 或 title');
  (data.items || []).forEach(checkItem);

  const ids = (data.items || []).map((item) => item.id);
  if (new Set(ids).size !== ids.length) fail('BAD_ITEM', '存在重复 id');

  return errors;
}
